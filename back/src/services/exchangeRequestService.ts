import createHttpError from "http-errors";
import { Op, type Transaction } from "sequelize";
import sequelize from "../config/dbConfig.js";
import {
  Book,
  ExchangeRequest,
  ExchangeRequestBook,
  User,
} from "../db/models/index.js";
import type {
  CreateExchangeRequestInput,
  UpdateExchangeRequestStatusInput,
} from "../utils/schemas/exchangeRequestSchema.js";
import { sendExchangeRequestEmail } from "./emailService.js";

const exchangeRequestIncludes = [
  {
    model: Book,
    as: "requestedBook",
    attributes: ["id", "name", "author", "photoUrl"],
  },
  {
    model: Book,
    as: "offeredBooks",
    attributes: ["id", "name", "author", "photoUrl"],
    through: { attributes: [] },
  },
  {
    model: User,
    as: "sender",
    attributes: ["id", "name", "email"],
  },
  {
    model: User,
    as: "recipient",
    attributes: ["id", "name", "email"],
  },
];

type RequestDirection = "sent" | "received";

// Returns a user's exchange requests with their related books and participants.
export const listExchangeRequests = async (
  userId: number,
  direction: RequestDirection,
  page: number,
  limit: number,
) => {
  const where =
    direction === "sent" ? { senderId: userId } : { recipientId: userId };

  const { count, rows } = await ExchangeRequest.findAndCountAll({
    where,
    include: exchangeRequestIncludes,
    distinct: true,
    order: [["createdAt", "DESC"]],
    limit,
    offset: (page - 1) * limit,
  });

  return {
    requests: rows,
    pagination: {
      page,
      limit,
      totalItems: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

// Loads a request under a row lock and ensures it can still be changed.
const requirePendingRequest = async (
  requestId: number,
  transaction: Transaction,
) => {
  const exchangeRequest = await ExchangeRequest.findByPk(requestId, {
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  if (!exchangeRequest) {
    throw createHttpError(404, "Запит на обмін не знайдено");
  }

  if (exchangeRequest.status !== "pending") {
    throw createHttpError(409, "Цей запит на обмін уже опрацьовано");
  }

  return exchangeRequest;
};

type ExchangeRequestNotification = {
  requestId: number;
  requestedBookName: string;
  senderName: string;
  senderEmail: string;
  recipientEmail: string;
  offeredBooks: Array<{ name: string; author: string }>;
};

// Finds the requested book and prevents users from requesting their own books.
const findRequestedBook = async (
  requestedBookId: number,
  senderId: number,
  transaction: Transaction,
) => {
  const requestedBook = await Book.findByPk(requestedBookId, { transaction });

  if (!requestedBook) {
    throw createHttpError(404, "Запитувану книгу не знайдено");
  }

  if (requestedBook.ownerId === senderId) {
    throw createHttpError(400, "Не можна надіслати запит на власну книгу");
  }

  return requestedBook;
};

// Loads the sender and the owner who will receive the exchange request.
const findRequestParticipants = async (
  senderId: number,
  recipientId: number,
  transaction: Transaction,
) => {
  const sender = await User.findByPk(senderId, { transaction });

  if (!sender) {
    throw createHttpError(401, "Автентифікованого користувача більше не існує");
  }

  const recipient = await User.findByPk(recipientId, { transaction });

  if (!recipient) {
    throw createHttpError(404, "Власника книги не знайдено");
  }

  return { sender, recipient };
};

// Ensures every book offered in the exchange belongs to the sender.
const findOwnedOfferedBooks = async (
  senderId: number,
  offeredBookIds: number[],
  transaction: Transaction,
) => {
  const offeredBooks = await Book.findAll({
    where: {
      id: { [Op.in]: offeredBookIds },
      ownerId: senderId,
    },
    transaction,
  });

  if (offeredBooks.length !== offeredBookIds.length) {
    throw createHttpError(
      400,
      "Кожна запропонована книга має належати вам",
    );
  }

  return offeredBooks;
};

// Prevents the same sender from opening duplicate pending requests for a book.
const ensureNoPendingRequest = async (
  senderId: number,
  requestedBookId: number,
  transaction: Transaction,
): Promise<void> => {
  const existingRequest = await ExchangeRequest.findOne({
    where: {
      senderId,
      requestedBookId,
      status: "pending",
    },
    transaction,
  });

  if (existingRequest) {
    throw createHttpError(
      409,
      "У вас уже є активний запит на цю книгу",
    );
  }
};

// Saves the request and its offered books atomically, then prepares email data.
const createExchangeRequestRecord = async (
  senderId: number,
  input: CreateExchangeRequestInput,
): Promise<ExchangeRequestNotification> =>
  sequelize.transaction(async (transaction) => {
    const requestedBook = await findRequestedBook(
      input.requestedBookId,
      senderId,
      transaction,
    );
    const { sender, recipient } = await findRequestParticipants(
      senderId,
      requestedBook.ownerId,
      transaction,
    );
    const offeredBooks = await findOwnedOfferedBooks(
      senderId,
      input.offeredBookIds,
      transaction,
    );

    await ensureNoPendingRequest(senderId, requestedBook.id, transaction);

    const exchangeRequest = await ExchangeRequest.create(
      {
        senderId,
        recipientId: recipient.id,
        requestedBookId: requestedBook.id,
        status: "pending",
      },
      { transaction },
    );

    await ExchangeRequestBook.bulkCreate(
      offeredBooks.map((book) => ({
        exchangeRequestId: exchangeRequest.id,
        bookId: book.id,
      })),
      { transaction },
    );

    return {
      requestId: exchangeRequest.id,
      requestedBookName: requestedBook.name,
      senderName: sender.name,
      senderEmail: sender.email,
      recipientEmail: recipient.email,
      offeredBooks: offeredBooks.map(({ name, author }) => ({ name, author })),
    };
  });

// Sends the email notification without undoing a request if delivery fails.
const sendRequestNotification = async (
  notification: ExchangeRequestNotification,
): Promise<boolean> => {
  try {
    return await sendExchangeRequestEmail(notification);
  } catch (error) {
    console.error("Не вдалося надіслати лист із запитом на обмін:", error);
    return false;
  }
};

// Creates the request, sends its notification, and returns the full API record.
export const createExchangeRequest = async (
  senderId: number,
  input: CreateExchangeRequestInput,
) => {
  const notification = await createExchangeRequestRecord(senderId, input);
  const notificationSent = await sendRequestNotification(notification);

  const request = await ExchangeRequest.findByPk(notification.requestId, {
    include: exchangeRequestIncludes,
  });

  return { request, notificationSent };
};

// Allows the recipient to respond or the sender to cancel a pending request.
export const updateExchangeRequestStatus = async (
  userId: number,
  requestId: number,
  input: UpdateExchangeRequestStatusInput,
) => {
  await sequelize.transaction(async (transaction) => {
    const exchangeRequest = await requirePendingRequest(requestId, transaction);

    const isRecipient = exchangeRequest.recipientId === userId;
    const isSender = exchangeRequest.senderId === userId;
    const mayRespond =
      isRecipient && ["accepted", "rejected"].includes(input.status);
    const mayCancel = isSender && input.status === "cancelled";

    if (!mayRespond && !mayCancel) {
      throw createHttpError(
        403,
        "Лише власник книги може прийняти або відхилити запит, а скасувати його може тільки відправник",
      );
    }

    await exchangeRequest.update({ status: input.status }, { transaction });
  });

  const exchangeRequest = await ExchangeRequest.findByPk(requestId, {
    include: exchangeRequestIncludes,
  });

  if (!exchangeRequest) {
    throw createHttpError(404, "Запит на обмін не знайдено");
  }

  return exchangeRequest;
};

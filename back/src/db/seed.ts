import bcrypt from "bcrypt";
import {
  SEED_BOOKS,
  SEED_EXCHANGE_REQUEST,
  SEED_USERS,
} from "../constants/index.js";
import sequelize from "../config/dbConfig.js";
import {
  Book,
  ExchangeRequest,
  ExchangeRequestBook,
  initializeModels,
  User,
} from "./models/index.js";

const seedPassword = process.env.SEED_PASSWORD;

if (!seedPassword) {
  throw new Error("Перед заповненням бази даних потрібно вказати SEED_PASSWORD");
}

const run = async (): Promise<void> => {
  initializeModels(sequelize);

  try {
    await sequelize.authenticate();

    await sequelize.transaction(async (transaction) => {
      const passwordHash = await bcrypt.hash(seedPassword, 12);
      const usersByEmail = new Map<string, User>();

      for (const seedUser of SEED_USERS) {
        const [user] = await User.findOrCreate({
          where: { email: seedUser.email },
          defaults: { ...seedUser, passwordHash },
          transaction,
        });

        usersByEmail.set(user.email, user);
      }

      const booksByOwnerAndName = new Map<string, Book>();

      for (const seedBook of SEED_BOOKS) {
        const owner = usersByEmail.get(seedBook.ownerEmail);

        if (!owner) {
          throw new Error(`Не знайдено власника книги для початкових даних: ${seedBook.ownerEmail}`);
        }

        const [book] = await Book.findOrCreate({
          where: {
            name: seedBook.name,
            author: seedBook.author,
            ownerId: owner.id,
          },
          defaults: {
            name: seedBook.name,
            author: seedBook.author,
            photoUrl: seedBook.photoUrl,
            ownerId: owner.id,
          },
          transaction,
        });

        if (!book.photoUrl || book.photoUrl.startsWith("/covers/")) {
          await book.update({ photoUrl: seedBook.photoUrl }, { transaction });
        }

        booksByOwnerAndName.set(`${seedBook.ownerEmail}:${seedBook.name}`, book);
      }

      await Book.update(
        { photoUrl: "/covers/default-book.svg" },
        { where: { photoUrl: null }, transaction },
      );

      const sender = usersByEmail.get(SEED_EXCHANGE_REQUEST.senderEmail);
      const recipient = usersByEmail.get(SEED_EXCHANGE_REQUEST.recipientEmail);
      const requestedBook = booksByOwnerAndName.get(
        `${SEED_EXCHANGE_REQUEST.recipientEmail}:${SEED_EXCHANGE_REQUEST.requestedBookName}`,
      );

      if (!sender || !recipient || !requestedBook) {
        throw new Error("Початковий запит на обмін посилається на відсутні записи");
      }

      const [exchangeRequest] = await ExchangeRequest.findOrCreate({
        where: {
          senderId: sender.id,
          recipientId: recipient.id,
          requestedBookId: requestedBook.id,
        },
        defaults: {
          senderId: sender.id,
          recipientId: recipient.id,
          requestedBookId: requestedBook.id,
          status: "pending",
        },
        transaction,
      });

      for (const offeredBookName of SEED_EXCHANGE_REQUEST.offeredBookNames) {
        const offeredBook = booksByOwnerAndName.get(
          `${SEED_EXCHANGE_REQUEST.senderEmail}:${offeredBookName}`,
        );

        if (!offeredBook) {
          throw new Error(`Не знайдено запропоновану книгу в початкових даних: ${offeredBookName}`);
        }

        await ExchangeRequestBook.findOrCreate({
          where: {
            exchangeRequestId: exchangeRequest.id,
            bookId: offeredBook.id,
          },
          defaults: {
            exchangeRequestId: exchangeRequest.id,
            bookId: offeredBook.id,
          },
          transaction,
        });
      }
    });

    const [userCount, bookCount, requestCount] = await Promise.all([
      User.count(),
      Book.count(),
      ExchangeRequest.count(),
    ]);

    console.info(
      `Базу заповнено: користувачів — ${userCount}, книг — ${bookCount}, запитів на обмін — ${requestCount}.`,
    );
  } finally {
    await sequelize.close();
  }
};

void run().catch((error: unknown) => {
  console.error("Не вдалося заповнити базу даних:", error);
  process.exitCode = 1;
});

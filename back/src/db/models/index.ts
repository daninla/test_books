import type { Sequelize } from "sequelize";
import { Book, initializeBookModel } from "./Book.js";
import {
  ExchangeRequest,
  initializeExchangeRequestModel,
} from "./ExchangeRequest.js";
import {
  ExchangeRequestBook,
  initializeExchangeRequestBookModel,
} from "./ExchangeRequestBook.js";
import { initializeUserModel, User } from "./User.js";

export const initializeModels = (sequelize: Sequelize): void => {
  initializeUserModel(sequelize);
  initializeBookModel(sequelize);
  initializeExchangeRequestModel(sequelize);
  initializeExchangeRequestBookModel(sequelize);

  User.hasMany(Book, {
    as: "books",
    foreignKey: "ownerId",
    onDelete: "CASCADE",
  });
  Book.belongsTo(User, { as: "owner", foreignKey: "ownerId" });

  User.hasMany(ExchangeRequest, {
    as: "sentRequests",
    foreignKey: "senderId",
    onDelete: "CASCADE",
  });
  User.hasMany(ExchangeRequest, {
    as: "receivedRequests",
    foreignKey: "recipientId",
    onDelete: "CASCADE",
  });
  ExchangeRequest.belongsTo(User, { as: "sender", foreignKey: "senderId" });
  ExchangeRequest.belongsTo(User, {
    as: "recipient",
    foreignKey: "recipientId",
  });

  Book.hasMany(ExchangeRequest, {
    as: "exchangeRequests",
    foreignKey: "requestedBookId",
    onDelete: "CASCADE",
  });
  ExchangeRequest.belongsTo(Book, {
    as: "requestedBook",
    foreignKey: "requestedBookId",
  });

  ExchangeRequest.belongsToMany(Book, {
    as: "offeredBooks",
    through: ExchangeRequestBook,
    foreignKey: "exchangeRequestId",
    otherKey: "bookId",
  });
  Book.belongsToMany(ExchangeRequest, {
    as: "offeredInRequests",
    through: ExchangeRequestBook,
    foreignKey: "bookId",
    otherKey: "exchangeRequestId",
  });
};

export { Book, ExchangeRequest, ExchangeRequestBook, User };

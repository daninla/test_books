import {
  DataTypes,
  ForeignKey,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize,
} from "sequelize";
import type { Book } from "./Book.js";
import type { ExchangeRequest } from "./ExchangeRequest.js";

export class ExchangeRequestBook extends Model<
  InferAttributes<ExchangeRequestBook>,
  InferCreationAttributes<ExchangeRequestBook>
> {
  declare exchangeRequestId: ForeignKey<ExchangeRequest["id"]>;
  declare bookId: ForeignKey<Book["id"]>;
}

export const initializeExchangeRequestBookModel = (
  sequelize: Sequelize,
): void => {
  ExchangeRequestBook.init(
    {
      exchangeRequestId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        field: "exchange_request_id",
      },
      bookId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        field: "book_id",
      },
    },
    {
      sequelize,
      modelName: "ExchangeRequestBook",
      tableName: "exchange_request_books",
      timestamps: false,
      underscored: true,
    },
  );
};

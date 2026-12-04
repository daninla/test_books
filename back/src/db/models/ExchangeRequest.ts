import {
  CreationOptional,
  DataTypes,
  ForeignKey,
  InferAttributes,
  InferCreationAttributes,
  Model,
  Sequelize,
} from "sequelize";
import type { Book } from "./Book.js";
import type { User } from "./User.js";

export type ExchangeRequestStatus =
  | "pending"
  | "accepted"
  | "rejected"
  | "cancelled";

export class ExchangeRequest extends Model<
  InferAttributes<ExchangeRequest>,
  InferCreationAttributes<ExchangeRequest>
> {
  declare id: CreationOptional<number>;
  declare senderId: ForeignKey<User["id"]>;
  declare recipientId: ForeignKey<User["id"]>;
  declare requestedBookId: ForeignKey<Book["id"]>;
  declare status: CreationOptional<ExchangeRequestStatus>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export const initializeExchangeRequestModel = (
  sequelize: Sequelize,
): void => {
  ExchangeRequest.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      senderId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "sender_id",
      },
      recipientId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "recipient_id",
      },
      requestedBookId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        field: "requested_book_id",
      },
      status: {
        type: DataTypes.STRING(20),
        allowNull: false,
        defaultValue: "pending",
        validate: {
          isIn: [["pending", "accepted", "rejected", "cancelled"]],
        },
      },
      createdAt: DataTypes.DATE,
      updatedAt: DataTypes.DATE,
    },
    {
      sequelize,
      modelName: "ExchangeRequest",
      tableName: "exchange_requests",
      underscored: true,
    },
  );
};

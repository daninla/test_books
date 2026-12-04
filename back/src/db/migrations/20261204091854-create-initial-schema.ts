import type { Migration } from "../umzug.js";
import { DataTypes } from "sequelize";

export const up: Migration = async ({ context: queryInterface }) =>
  queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.createTable(
      "users",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        name: { type: DataTypes.STRING(100), allowNull: false },
        email: { type: DataTypes.STRING(320), allowNull: false },
        password_hash: { type: DataTypes.STRING(255), allowNull: false },
        role: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "user",
        },
        avatar_url: { type: DataTypes.STRING, allowNull: true },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
      },
      { transaction },
    );

    await queryInterface.addConstraint("users", {
      fields: ["email"],
      type: "unique",
      name: "users_email_unique",
      transaction,
    });
    await queryInterface.addConstraint("users", {
      fields: ["role"],
      type: "check",
      where: { role: ["user", "admin"] },
      name: "users_role_check",
      transaction,
    });

    await queryInterface.createTable(
      "books",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        name: { type: DataTypes.STRING(255), allowNull: false },
        author: { type: DataTypes.STRING(255), allowNull: false },
        photo_url: { type: DataTypes.STRING, allowNull: true },
        owner_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
      },
      { transaction },
    );

    await queryInterface.addIndex("books", ["name"], {
      name: "books_name_idx",
      transaction,
    });
    await queryInterface.addIndex("books", ["author"], {
      name: "books_author_idx",
      transaction,
    });

    await queryInterface.createTable(
      "exchange_requests",
      {
        id: {
          type: DataTypes.INTEGER,
          autoIncrement: true,
          primaryKey: true,
          allowNull: false,
        },
        sender_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        recipient_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "users", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        requested_book_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          references: { model: "books", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        status: {
          type: DataTypes.STRING(20),
          allowNull: false,
          defaultValue: "pending",
        },
        created_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        updated_at: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
      },
      { transaction },
    );

    await queryInterface.sequelize.query(
      'ALTER TABLE "exchange_requests" ADD CONSTRAINT "exchange_requests_distinct_participants" CHECK ("sender_id" <> "recipient_id")',
      { transaction },
    );
    await queryInterface.addConstraint("exchange_requests", {
      fields: ["status"],
      type: "check",
      where: {
        status: ["pending", "accepted", "rejected", "cancelled"],
      },
      name: "exchange_requests_status_check",
      transaction,
    });
    await queryInterface.addIndex("exchange_requests", ["recipient_id", "status"], {
      name: "exchange_requests_recipient_status_idx",
      transaction,
    });

    await queryInterface.createTable(
      "exchange_request_books",
      {
        exchange_request_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
          references: { model: "exchange_requests", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
        book_id: {
          type: DataTypes.INTEGER,
          allowNull: false,
          primaryKey: true,
          references: { model: "books", key: "id" },
          onUpdate: "CASCADE",
          onDelete: "CASCADE",
        },
      },
      { transaction },
    );
  });

export const down: Migration = async ({ context: queryInterface }) =>
  queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.dropTable("exchange_request_books", { transaction });
    await queryInterface.dropTable("exchange_requests", { transaction });
    await queryInterface.dropTable("books", { transaction });
    await queryInterface.dropTable("users", { transaction });
  });

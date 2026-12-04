import type { Migration } from "../umzug.js";
import { DataTypes } from "sequelize";

export const up: Migration = async ({ context: queryInterface }) =>
  queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.addColumn(
      "users",
      "password_reset_token_hash",
      { type: DataTypes.STRING(64), allowNull: true },
      { transaction },
    );
    await queryInterface.addColumn(
      "users",
      "password_reset_expires_at",
      { type: DataTypes.DATE, allowNull: true },
      { transaction },
    );
    await queryInterface.addIndex("users", ["password_reset_token_hash"], {
      name: "users_password_reset_token_hash_idx",
      unique: true,
      transaction,
    });
  });

export const down: Migration = async ({ context: queryInterface }) =>
  queryInterface.sequelize.transaction(async (transaction) => {
    await queryInterface.removeIndex("users", "users_password_reset_token_hash_idx", { transaction });
    await queryInterface.removeColumn("users", "password_reset_expires_at", { transaction });
    await queryInterface.removeColumn("users", "password_reset_token_hash", { transaction });
  });

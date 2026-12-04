import "dotenv/config";
import { Sequelize } from "sequelize";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Потрібно вказати змінну DATABASE_URL");
}

const sequelize = new Sequelize(databaseUrl, {
  dialect: "postgres",
  logging: false,
});

export default sequelize;

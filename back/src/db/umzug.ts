import { fileURLToPath } from "node:url";
import { SequelizeStorage, Umzug } from "umzug";
import sequelize from "../config/dbConfig.js";

const migrationsDirectory = fileURLToPath(
  new URL("./migrations/", import.meta.url),
);

export const umzug = new Umzug({
  migrations: {
    glob: ["*.ts", { cwd: migrationsDirectory }],
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
  logger: console,
});

export type Migration = typeof umzug._types.migration;

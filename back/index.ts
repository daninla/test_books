import "dotenv/config";
import http from "http";
import app from "./src/app.js";
import sequelize from "./src/config/dbConfig.js";
import { initializeModels } from "./src/db/models/index.js";

const port = Number(process.env.PORT ?? 5000);

const startServer = async (): Promise<void> => {
  try {
    initializeModels(sequelize);
    await sequelize.authenticate();
    console.info("Database connection established.");
    http.createServer(app).listen(port, () => {
      console.info(`API server is listening on port ${port}.`);
    });
  } catch (error) {
    console.error("Unable to connect to the database:", error);
  }
};

void startServer();

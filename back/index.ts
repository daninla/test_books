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
    console.info("З’єднання з базою даних встановлено.");
    http.createServer(app).listen(port, () => {
      console.info(`API-сервер запущено на порту ${port}.`);
    });
  } catch (error) {
    console.error("Не вдалося підключитися до бази даних:", error);
  }
};

void startServer();

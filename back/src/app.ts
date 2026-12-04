import express from "express";
import cors from "cors";
import { resolve } from "node:path";
import errorHandler, { notFoundHandler } from "./middleware/errorHandler.js";
import apiRouter from "./routes/index.js";

const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:3000" }));
app.use("/uploads", express.static(resolve(process.cwd(), "uploads")));
app.use("/covers", express.static(resolve(process.cwd(), "assets", "covers")));
app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});
app.use("/api", apiRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

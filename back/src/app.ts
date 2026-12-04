import express from "express";
import cors from "cors";
import errorHandler, { notFoundHandler } from "./middleware/errorHandler.js";
import apiRouter from "./routes/index.js";

const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:3000" }));
app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});
app.use("/api", apiRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

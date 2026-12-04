import express from "express";
import errorHandler, { notFoundHandler } from "./middleware/errorHandler.js";

const app = express();

app.use(express.json());

app.get("/health", (_request, response) => {
  response.status(200).json({ status: "ok" });
});

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

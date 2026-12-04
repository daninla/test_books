import { Router } from "express";
import {
  adminDeleteBook,
  getBook,
  listBooks,
} from "../controller/bookController.js";
import authMiddleware, { authorizeRoles } from "../middleware/authMiddleware.js";
import { paginationMiddleware } from "../middleware/paginationMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  bookIdParamsSchema,
  bookSearchQuerySchema,
} from "../utils/schemas/bookSchema.js";

const bookRouter = Router();

bookRouter.get(
  "/",
  paginationMiddleware,
  validate(bookSearchQuerySchema, "query"),
  listBooks,
);
bookRouter.get("/:id", validate(bookIdParamsSchema, "params"), getBook);
bookRouter.delete(
  "/:id",
  authMiddleware,
  authorizeRoles("admin"),
  validate(bookIdParamsSchema, "params"),
  adminDeleteBook,
);

export default bookRouter;

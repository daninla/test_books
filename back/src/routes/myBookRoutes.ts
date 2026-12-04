import { Router } from "express";
import {
  createMyBook,
  deleteMyBook,
  listMyBooks,
} from "../controller/bookController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { paginationMiddleware } from "../middleware/paginationMiddleware.js";
import { uploadBookPhoto } from "../middleware/uploadBookPhoto.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  bookIdParamsSchema,
  createBookSchema,
} from "../utils/schemas/bookSchema.js";

const myBookRouter = Router();

myBookRouter.use(authMiddleware);
myBookRouter.get("/", paginationMiddleware, listMyBooks);
myBookRouter.post(
  "/",
  uploadBookPhoto,
  validate(createBookSchema),
  createMyBook,
);
myBookRouter.delete("/:id", validate(bookIdParamsSchema, "params"), deleteMyBook);

export default myBookRouter;

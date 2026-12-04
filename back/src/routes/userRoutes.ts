import { Router } from "express";
import {
  createUser,
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from "../controller/userController.js";
import authMiddleware, {
  authorizeRoles,
} from "../middleware/authMiddleware.js";
import { paginationMiddleware } from "../middleware/paginationMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import {
  createUserSchema,
  updateUserSchema,
  userIdParamsSchema,
} from "../utils/schemas/userSchema.js";

const userRouter = Router();

userRouter.use(authMiddleware, authorizeRoles("admin"));

userRouter.get("/", paginationMiddleware, listUsers);
userRouter.post("/", validate(createUserSchema), createUser);
userRouter.get("/:id", validate(userIdParamsSchema, "params"), getUser);
userRouter.patch(
  "/:id",
  validate(userIdParamsSchema, "params"),
  validate(updateUserSchema),
  updateUser,
);
userRouter.delete("/:id", validate(userIdParamsSchema, "params"), deleteUser);

export default userRouter;

import { Router } from "express";
import { login, register } from "../controller/authController.js";
import { validate } from "../middleware/validateMiddleware.js";
import { loginSchema, registerSchema } from "../utils/schemas/authSchema.js";

const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);

export default authRouter;

import { Router } from "express";
import { forgotPassword, login, register, resetPassword } from "../controller/authController.js";
import { validate } from "../middleware/validateMiddleware.js";
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from "../utils/schemas/authSchema.js";

const authRouter = Router();

authRouter.post("/register", validate(registerSchema), register);
authRouter.post("/login", validate(loginSchema), login);
authRouter.post("/forgot-password", validate(forgotPasswordSchema), forgotPassword);
authRouter.post("/reset-password", validate(resetPasswordSchema), resetPassword);

export default authRouter;

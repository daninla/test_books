import { Router } from "express";
import { getProfile, updateProfile } from "../controller/profileController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { validate } from "../middleware/validateMiddleware.js";
import { updateProfileSchema } from "../utils/schemas/profileSchema.js";

const profileRouter = Router();
profileRouter.use(authMiddleware);
profileRouter.get("/", getProfile);
profileRouter.patch("/", validate(updateProfileSchema), updateProfile);

export default profileRouter;

import { Router } from "express";
import authRouter from "./authRoutes.js";
import bookRouter from "./bookRoutes.js";
import exchangeRequestRouter from "./exchangeRequestRoutes.js";
import myBookRouter from "./myBookRoutes.js";
import userRouter from "./userRoutes.js";
import profileRouter from "./profileRoutes.js";

const apiRouter = Router();

apiRouter.use(authRouter);
apiRouter.use("/books", bookRouter);
apiRouter.use("/me/books", myBookRouter);
apiRouter.use("/exchange-requests", exchangeRequestRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/profile", profileRouter);

export default apiRouter;

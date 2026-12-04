import type { AuthenticatedUser } from "./auth.js";
import type { Pagination } from "../utils/schemas/paginationSchema.js";

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      pagination?: Pagination;
    }
  }
}

export {};

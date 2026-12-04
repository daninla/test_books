import type { UserRole } from "../db/models/User.js";

export interface AuthenticatedUser {
  id: number;
  role: UserRole;
}

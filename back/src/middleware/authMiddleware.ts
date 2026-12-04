import type { RequestHandler } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { USER_ROLES } from "../constants/roles.js";
import { AppError } from "../utils/errors/AppError.js";

interface AccessTokenPayload extends JwtPayload {
  role?: string;
}

const authMiddleware: RequestHandler = (request, _response, next) => {
  const authorization = request.get("authorization");
  const tokenMatch = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!tokenMatch) {
    return next(new AppError("Authentication required", 401));
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return next(new AppError("Authentication is not configured", 500));
  }

  try {
    const decoded = jwt.verify(tokenMatch[1], secret);

    if (typeof decoded !== "object" || decoded === null) {
      return next(new AppError("Invalid access token", 401));
    }

    const payload = decoded as AccessTokenPayload;
    const subject = payload.sub;
    const userId =
      typeof subject === "string" && /^\d+$/.test(subject)
        ? Number(subject)
        : Number.NaN;

    if (
      !Number.isSafeInteger(userId) ||
      userId < 1 ||
      typeof payload.exp !== "number" ||
      payload.exp * 1000 <= Date.now() ||
      !USER_ROLES.includes(payload.role as (typeof USER_ROLES)[number])
    ) {
      return next(new AppError("Invalid access token", 401));
    }

    request.user = {
      id: userId,
      role: payload.role as (typeof USER_ROLES)[number],
    };

    return next();
  } catch {
    return next(new AppError("Invalid or expired token", 401));
  }
};

export const authorizeRoles = (
  ...allowedRoles: Array<(typeof USER_ROLES)[number]>
): RequestHandler =>
  (request, _response, next) => {
    if (!request.user) {
      return next(new AppError("Authentication required", 401));
    }

    if (!allowedRoles.includes(request.user.role)) {
      return next(
        new AppError("You do not have permission to access this resource", 403),
      );
    }

    return next();
  };

export default authMiddleware;

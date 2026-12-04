import type { RequestHandler } from "express";
import createHttpError from "http-errors";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { USER_ROLES } from "../constants/roles.js";

interface AccessTokenPayload extends JwtPayload {
  role?: string;
}

const authMiddleware: RequestHandler = (request, _response, next) => {
  const authorization = request.get("authorization");
  const tokenMatch = authorization?.match(/^Bearer\s+(\S+)$/i);

  if (!tokenMatch) {
    return next(createHttpError(401, "Authentication required"));
  }

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return next(createHttpError(500, "Authentication is not configured"));
  }

  try {
    const decoded = jwt.verify(tokenMatch[1], secret);

    if (typeof decoded !== "object" || decoded === null) {
      return next(createHttpError(401, "Invalid access token"));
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
      return next(createHttpError(401, "Invalid access token"));
    }

    request.user = {
      id: userId,
      role: payload.role as (typeof USER_ROLES)[number],
    };

    return next();
  } catch {
    return next(createHttpError(401, "Invalid or expired token"));
  }
};

export const authorizeRoles = (
  ...allowedRoles: Array<(typeof USER_ROLES)[number]>
): RequestHandler =>
  (request, _response, next) => {
    if (!request.user) {
      return next(createHttpError(401, "Authentication required"));
    }

    if (!allowedRoles.includes(request.user.role)) {
      return next(
        createHttpError(403, "You do not have permission to access this resource"),
      );
    }

    return next();
  };

export default authMiddleware;

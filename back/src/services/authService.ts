import bcrypt from "bcrypt";
import createHttpError from "http-errors";
import jwt from "jsonwebtoken";
import { ACCESS_TOKEN_TTL, BCRYPT_SALT_ROUNDS } from "../constants/security.js";
import { User } from "../db/models/User.js";
import type { LoginInput, RegisterInput } from "../utils/schemas/authSchema.js";
import { toPublicUser } from "../utils/serializers/userSerializer.js";

const getJwtSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw createHttpError(500, "Автентифікацію не налаштовано");
  }

  return secret;
};

const createSession = (user: User, secret: string) => ({
  accessToken: jwt.sign({ role: user.role }, secret, {
    subject: String(user.id),
    expiresIn: ACCESS_TOKEN_TTL,
  }),
  user: toPublicUser(user),
});
////////////////////////////////////////////////////////
export const register = async (input: RegisterInput) => {
  const secret = getJwtSecret();
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_SALT_ROUNDS);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: "user",
    avatarUrl: null,
  });

  return createSession(user, secret);
};

export const login = async (input: LoginInput) => {
  const secret = getJwtSecret();
  const user = await User.findOne({ where: { email: input.email } });
  const passwordMatches = user
    ? await bcrypt.compare(input.password, user.passwordHash)
    : false;

  if (!user || !passwordMatches) {
    throw createHttpError(401, "Неправильна електронна адреса або пароль");
  }

  return createSession(user, secret);
};

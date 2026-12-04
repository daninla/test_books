import bcrypt from "bcrypt";
import { createHash, randomBytes } from "node:crypto";
import createHttpError from "http-errors";
import jwt from "jsonwebtoken";
import { Op } from "sequelize";
import { ACCESS_TOKEN_TTL, BCRYPT_SALT_ROUNDS } from "../constants/security.js";
import sequelize from "../config/dbConfig.js";
import { User } from "../db/models/User.js";
import type { ForgotPasswordInput, LoginInput, RegisterInput, ResetPasswordInput } from "../utils/schemas/authSchema.js";
import { toPublicUser } from "../utils/serializers/userSerializer.js";
import { sendPasswordResetEmail } from "./emailService.js";

const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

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

export const requestPasswordReset = async ({ email }: ForgotPasswordInput): Promise<void> => {
  const user = await User.findOne({ where: { email } });
  if (!user) return;

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  await user.update({
    passwordResetTokenHash: tokenHash,
    passwordResetExpiresAt: new Date(Date.now() + PASSWORD_RESET_TTL_MS),
  });

  const frontendUrl = (process.env.FRONTEND_URL ?? "http://localhost:3000").replace(/\/$/, "");
  try {
    await sendPasswordResetEmail({
      recipientEmail: user.email,
      recipientName: user.name,
      resetUrl: `${frontendUrl}/reset-password?token=${token}`,
    });
  } catch (error) {
    console.error("Не вдалося надіслати лист для відновлення пароля:", error);
  }
};

export const resetPassword = async ({ token, password }: ResetPasswordInput): Promise<void> => {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);

  await sequelize.transaction(async (transaction) => {
    const user = await User.findOne({
      where: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { [Op.gt]: new Date() },
      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });

    if (!user) {
      throw createHttpError(400, "Токен недійсний або термін його дії минув");
    }

    await user.update({
      passwordHash,
      passwordResetTokenHash: null,
      passwordResetExpiresAt: null,
    }, { transaction });
  });
};

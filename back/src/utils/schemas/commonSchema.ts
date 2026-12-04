import { z } from "zod";

export const emailSchema = z.string().trim().email().toLowerCase();

const isValidBcryptPasswordLength = (password: string): boolean =>
  Buffer.byteLength(password, "utf8") <= 72;

export const passwordSchema = z
  .string()
  .min(8)
  .max(72)
  .refine(isValidBcryptPasswordLength, {
    message: "Password must not exceed 72 UTF-8 bytes",
  });

export const loginPasswordSchema = z
  .string()
  .min(1)
  .max(72)
  .refine(isValidBcryptPasswordLength, {
    message: "Password must not exceed 72 UTF-8 bytes",
  });

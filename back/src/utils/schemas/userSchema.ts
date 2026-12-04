import { USER_ROLES } from "../../constants/roles.js";
import { z } from "zod";
import { emailSchema, passwordSchema } from "./commonSchema.js";

const roleSchema = z.enum(USER_ROLES);

export const userIdParamsSchema = z
  .object({
    id: z
      .string()
      .regex(/^[1-9]\d*$/, "User ID must be a positive integer")
      .refine((id) => Number.isSafeInteger(Number(id)), "User ID is too large"),
  })
  .strict();

export const createUserSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    email: emailSchema,
    password: passwordSchema,
    role: roleSchema.default("user"),
    avatarUrl: z.string().url().nullable().optional(),
  })
  .strict();

export const updateUserSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    email: emailSchema.optional(),
    password: passwordSchema.optional(),
    role: roleSchema.optional(),
    avatarUrl: z.string().url().nullable().optional(),
  })
  .strict()
  .refine((values) => Object.keys(values).length > 0, {
    message: "At least one field must be provided",
  });

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;

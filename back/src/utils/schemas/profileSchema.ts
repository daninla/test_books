import { z } from "zod";
import { emailSchema } from "./commonSchema.js";

export const updateProfileSchema = z
  .object({
    name: z.string().trim().min(1).max(100).optional(),
    email: emailSchema.optional(),
    avatarUrl: z.string().url().nullable().optional(),
  })
  .strict()
  .refine((values) => Object.keys(values).length > 0, {
    message: "Потрібно вказати хоча б одне поле",
  });

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

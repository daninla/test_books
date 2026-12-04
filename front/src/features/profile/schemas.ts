import { z } from "zod";

export const profileUserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["user", "admin"]),
  avatarUrl: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const profileSchema = z.object({
  user: profileUserSchema,
  bookCount: z.number().int().nonnegative(),
});

export const profileFormSchema = z.object({
  name: z.string().trim().min(1, "Вкажіть ім’я.").max(100, "Максимум 100 символів."),
  email: z.string().trim().email("Вкажіть коректну електронну адресу.").toLowerCase(),
  avatarUrl: z.union([z.literal(""), z.string().url("Введіть коректне посилання на аватар.")]),
});

export type Profile = z.infer<typeof profileSchema>;
export type UpdateProfileInput = { name: string; email: string; avatarUrl: string | null };
export type ProfileFormInput = z.infer<typeof profileFormSchema>;

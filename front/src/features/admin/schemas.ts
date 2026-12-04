import { z } from "zod";

export const adminUserSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(["user", "admin"]),
  avatarUrl: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const paginatedAdminUsersSchema = z.object({
  users: z.array(adminUserSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    totalItems: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
});

const userFieldsSchema = z.object({
  name: z.string().trim().min(1, "Вкажіть ім’я користувача.").max(100, "Максимум 100 символів."),
  email: z.string().trim().email("Вкажіть коректну електронну адресу.").toLowerCase(),
  role: z.enum(["user", "admin"]),
});

export const createAdminUserSchema = userFieldsSchema.extend({
  password: z.string().min(8, "Пароль має містити щонайменше 8 символів.").max(72),
});

export const updateAdminUserSchema = userFieldsSchema.partial().extend({
  password: z.union([z.literal(""), z.string().min(8, "Пароль має містити щонайменше 8 символів.").max(72)]).optional(),
}).refine((values) => Object.values(values).some((value) => value !== undefined && value !== ""), {
  message: "Змініть хоча б одне поле.",
});

export type AdminUser = z.infer<typeof adminUserSchema>;
export type CreateAdminUserInput = z.infer<typeof createAdminUserSchema>;
export type UpdateAdminUserInput = z.infer<typeof updateAdminUserSchema>;

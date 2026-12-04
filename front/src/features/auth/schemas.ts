import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Пароль має містити щонайменше 8 символів")
  .max(72, "Пароль не має перевищувати 72 символи")
  .refine((value) => new TextEncoder().encode(value).length <= 72, {
    message: "Пароль задовгий для обробки сервером",
  });

export const loginSchema = z
  .object({
    email: z.string().trim().email("Введіть коректну електронну адресу").toLowerCase(),
    password: z
      .string()
      .min(1, "Введіть пароль")
      .max(72, "Пароль не має перевищувати 72 символи")
      .refine((value) => new TextEncoder().encode(value).length <= 72, {
        message: "Пароль задовгий для обробки сервером",
      }),
  })
  .strict();

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Введіть ім’я")
      .max(100, "Ім’я не має перевищувати 100 символів"),
    email: z.string().trim().email("Введіть коректну електронну адресу").toLowerCase(),
    password: passwordSchema,
  })
  .strict();

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

import { z } from "zod";

z.config({
  customError: (issue) => {
    if (issue.code === "invalid_type") {
      return {
        message:
          issue.input === undefined
            ? "Це поле обов’язкове"
            : "Значення має неправильний тип",
      };
    }

    if (issue.code === "invalid_format" && issue.format === "email") {
      return { message: "Введіть коректну електронну адресу" };
    }

    if (issue.code === "too_small") {
      return { message: "Значення менше за допустиме" };
    }

    if (issue.code === "too_big") {
      return { message: "Значення перевищує допустиму межу" };
    }

    if (issue.code === "unrecognized_keys") {
      return { message: "Запит містить непідтримувані поля" };
    }

    return { message: "Перевірте введені дані" };
  },
});

export const emailSchema = z.string().trim().email().toLowerCase();

const isValidBcryptPasswordLength = (password: string): boolean =>
  Buffer.byteLength(password, "utf8") <= 72;

export const passwordSchema = z
  .string()
  .min(8)
  .max(72)
  .refine(isValidBcryptPasswordLength, {
    message: "Пароль не має перевищувати 72 байти в кодуванні UTF-8",
  });

export const loginPasswordSchema = z
  .string()
  .min(1)
  .max(72)
  .refine(isValidBcryptPasswordLength, {
    message: "Пароль не має перевищувати 72 байти в кодуванні UTF-8",
  });

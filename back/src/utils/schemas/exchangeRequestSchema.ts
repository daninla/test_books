import { z } from "zod";

const positiveIdSchema = z
  .number()
  .int()
  .positive()
  .refine(Number.isSafeInteger, "ID завеликий");

export const createExchangeRequestSchema = z
  .object({
    requestedBookId: positiveIdSchema,
    offeredBookIds: z
      .array(positiveIdSchema)
      .min(1, "Оберіть хоча б одну книгу для обміну")
      .max(20, "Для обміну можна запропонувати не більше 20 книг")
      .refine((ids) => new Set(ids).size === ids.length, {
        message: "ID запропонованих книг мають бути унікальними",
      }),
  })
  .strict();

export const exchangeRequestIdParamsSchema = z
  .object({
    id: z
      .string()
      .regex(/^[1-9]\d*$/, "ID запиту має бути додатним цілим числом")
      .refine((id) => Number.isSafeInteger(Number(id)), "ID запиту завеликий"),
  })
  .strict();

export const updateExchangeRequestStatusSchema = z
  .object({
    status: z.enum(["accepted", "rejected", "cancelled"]),
  })
  .strict();

export type CreateExchangeRequestInput = z.infer<
  typeof createExchangeRequestSchema
>;
export type UpdateExchangeRequestStatusInput = z.infer<
  typeof updateExchangeRequestStatusSchema
>;

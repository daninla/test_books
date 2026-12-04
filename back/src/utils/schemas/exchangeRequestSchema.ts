import { z } from "zod";

const positiveIdSchema = z
  .number()
  .int()
  .positive()
  .refine(Number.isSafeInteger, "ID is too large");

export const createExchangeRequestSchema = z
  .object({
    requestedBookId: positiveIdSchema,
    offeredBookIds: z
      .array(positiveIdSchema)
      .min(1, "Select at least one book to offer")
      .max(20, "You can offer no more than 20 books")
      .refine((ids) => new Set(ids).size === ids.length, {
        message: "Offered book IDs must be unique",
      }),
  })
  .strict();

export const exchangeRequestIdParamsSchema = z
  .object({
    id: z
      .string()
      .regex(/^[1-9]\d*$/, "Request ID must be a positive integer")
      .refine((id) => Number.isSafeInteger(Number(id)), "Request ID is too large"),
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

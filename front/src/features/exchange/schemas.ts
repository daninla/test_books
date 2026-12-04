import { z } from "zod";

const requestBookSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  author: z.string(),
  photoUrl: z.string().nullable(),
});

const participantSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  email: z.string().email(),
});

export const exchangeRequestSchema = z.object({
  id: z.number().int().positive(),
  senderId: z.number().int().positive(),
  recipientId: z.number().int().positive(),
  requestedBookId: z.number().int().positive(),
  status: z.enum(["pending", "accepted", "rejected", "cancelled"]),
  createdAt: z.string(),
  updatedAt: z.string(),
  requestedBook: requestBookSchema,
  offeredBooks: z.array(requestBookSchema),
  sender: participantSchema,
  recipient: participantSchema,
});

export const paginatedExchangeRequestsSchema = z.object({
  requests: z.array(exchangeRequestSchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    totalItems: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
});

export const createdExchangeRequestSchema = z.object({
  request: exchangeRequestSchema,
  notificationSent: z.boolean(),
});

export type ExchangeRequest = z.infer<typeof exchangeRequestSchema>;
export type ExchangeRequestStatus = ExchangeRequest["status"];

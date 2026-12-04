import { z } from "zod";

export const MAX_PAGE_NUMBER = 10000;
export const MAX_PAGE_SIZE = 100;

const positiveIntegerQuery = (defaultValue: number, maxValue: number) =>
  z.preprocess(
    (value) => (value === undefined ? String(defaultValue) : value),
    z
      .string()
      .regex(/^\d+$/, "Очікується додатне ціле число")
      .transform(Number)
      .refine(Number.isSafeInteger, "Число завелике")
      .refine((value) => value >= 1, "Значення має бути не меншим за 1")
      .refine((value) => value <= maxValue, `Значення не має перевищувати ${maxValue}`),
  );

export const paginationSchema = z
  .object({
    page: positiveIntegerQuery(1, MAX_PAGE_NUMBER),
    limit: positiveIntegerQuery(20, MAX_PAGE_SIZE),
  })
  .passthrough();

export type Pagination = Pick<
  z.infer<typeof paginationSchema>,
  "page" | "limit"
>;

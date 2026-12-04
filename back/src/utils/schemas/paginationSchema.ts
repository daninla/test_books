import { z } from "zod";

export const MAX_PAGE_NUMBER = 10000;
export const MAX_PAGE_SIZE = 100;

const positiveIntegerQuery = (defaultValue: number, maxValue: number) =>
  z.preprocess(
    (value) => (value === undefined ? String(defaultValue) : value),
    z
      .string()
      .regex(/^\d+$/, "Expected a positive whole number")
      .transform(Number)
      .refine(Number.isSafeInteger, "Number is too large")
      .refine((value) => value >= 1, "Number must be at least 1")
      .refine((value) => value <= maxValue, `Number must not exceed ${maxValue}`),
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

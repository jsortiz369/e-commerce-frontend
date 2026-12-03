import z from 'zod';

import type { TranslationsResponse, TranslationTable } from '../../interfaces';

export const translationDatatableSchema: z.ZodType<TranslationTable> = z
  .object({
    id: z.string(),
    value: z.string(),
    translationKey: z.string(),
    language: z
      .object({
        name: z.string(),
        image: z.string().default(''),
      })
      .strict(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
  })
  .strict();

export const translationsResponseSchema: z.ZodType<TranslationsResponse> = z
  .object({
    items: z.array(translationDatatableSchema),
    limit: z.number(),
    page: z.number(),
    total: z.number(),
    totalPages: z.number(),
  })
  .strict();

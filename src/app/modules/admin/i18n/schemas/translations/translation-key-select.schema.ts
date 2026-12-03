import z from 'zod';

import type { TranslationKeySelectOption, TranslationKeySelectResponse } from '../../interfaces';

export const translationKeySelectOptionSchema: z.ZodType<TranslationKeySelectOption> = z
  .object({
    id: z.string(),
    key: z.string(),
  })
  .strict();

export const translationKeySelectResponseSchema: z.ZodType<TranslationKeySelectResponse> = z
  .object({
    items: z.array(translationKeySelectOptionSchema),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
    hasNextPage: z.boolean(),
    hasPreviousPage: z.boolean(),
  })
  .strict();

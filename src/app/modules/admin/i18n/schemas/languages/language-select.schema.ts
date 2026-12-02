import z from 'zod';

import type { LanguageSelectOption, LanguageSelectResponse } from '../../interfaces';

export const languageSelectOptionSchema: z.ZodType<LanguageSelectOption> = z
  .object({
    id: z.uuidv7(),
    name: z.string(),
    code: z.string().optional(),
    image: z.string().optional(),
  })
  .strict();

export const languageSelectResponseSchema: z.ZodType<LanguageSelectResponse> = z
  .object({
    items: z.array(languageSelectOptionSchema),
    total: z.number(),
    page: z.number(),
    limit: z.number(),
    totalPages: z.number(),
    hasNextPage: z.boolean(),
    hasPreviousPage: z.boolean(),
  })
  .strict();

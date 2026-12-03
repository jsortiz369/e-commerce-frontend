import z from 'zod';

import type { TranslationByIdResponse } from '../../interfaces';
import { translationKeySelectOptionSchema } from './translation-key-select.schema';

const translationLanguageRefSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    code: z.string(),
    image: z.string().default(''),
  })
  .strict();

export const translationByIdResponseSchema: z.ZodType<TranslationByIdResponse> = z
  .object({
    id: z.string(),
    value: z.string(),
    translationKey: translationKeySelectOptionSchema,
    language: translationLanguageRefSchema,
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
  })
  .strict();

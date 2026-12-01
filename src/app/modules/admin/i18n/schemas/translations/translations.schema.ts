import z from 'zod';

import type {
  TranslationByIdResponse,
  TranslationKeySelectOption,
  TranslationKeySelectResponse,
  TranslationsResponse,
  TranslationTable,
} from '../../interfaces';

const translationLanguageRefSchema = z
  .object({
    id: z.string().optional(),
    name: z.string(),
    code: z.string().optional(),
    image: z.string().default(''),
  })
  .strict();

export const translationDatatableSchema: z.ZodType<TranslationTable> = z
  .object({
    id: z.string(),
    value: z.string(),
    translationKey: z.string(),
    language: translationLanguageRefSchema,
    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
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

export const translationByIdResponseSchema: z.ZodType<TranslationByIdResponse> = z
  .object({
    id: z.string(),
    value: z.string(),
    translationKey: z.string().optional(),
    translationKeyId: z.string().optional(),
    languageId: z.string().optional(),
    language: translationLanguageRefSchema.optional(),
    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
  })
  .strict();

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

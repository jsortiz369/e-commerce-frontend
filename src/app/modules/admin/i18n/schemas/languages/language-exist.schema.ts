import z from 'zod';

import type { LanguageExistResponse } from '../../interfaces/language.interface';

export const languageExistResponseSchema: z.ZodType<LanguageExistResponse> = z
  .object({
    available: z.boolean(),
  })
  .strict();

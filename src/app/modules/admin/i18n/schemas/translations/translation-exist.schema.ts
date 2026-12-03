import z from 'zod';

import type { TranslationExistResponse } from '../../interfaces';

export const translationExistResponseSchema: z.ZodType<TranslationExistResponse> = z
  .object({
    available: z.boolean(),
  })
  .strict();

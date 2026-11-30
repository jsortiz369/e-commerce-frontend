import z from 'zod';

import type { LanguageByIdResponse } from '../../interfaces/language.interface';

export const languageByIdResponseSchema: z.ZodType<LanguageByIdResponse> = z
  .object({
    id: z.uuidv7(),
    name: z.string(),
    code: z.string(),
    direction: z.enum(['LTR', 'RTL']),
    image: z.string(),
    isActive: z.boolean(),
    isVisible: z.boolean(),
    isDefault: z.boolean().optional(),
    createdAt: z.coerce.date().optional(),
    updatedAt: z.coerce.date().optional(),
  })
  .strict();

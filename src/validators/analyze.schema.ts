import { z } from 'zod';

export const AnalyzeRequestSchema = z.object({
  text: z
    .string()
    .min(50, 'text must be at least 50 characters')
    .max(10_000, 'text must be 10,000 characters or fewer'),
});

export const AnalyzeResponseSchema = z.object({
  summary: z.string().min(1),
  actionItems: z.array(z.string().min(1)).length(3),
});

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type AnalyzeResponse = z.infer<typeof AnalyzeResponseSchema>;

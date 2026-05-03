import {
  AnalyzeResponseSchema,
  type AnalyzeResponse,
} from '../validators/analyze.schema.js';
import { getClient, MODEL } from './groq-client.js';

const SYSTEM_PROMPT = `Analyze the text I give you and return a JSON object with two fields:

- "summary": a 1-3 sentence summary (plain string)
- "actionItems": an array of 3 short action items. Start each one with a verb. Keep them self-contained.

A few things:
- Just the JSON, nothing else. No markdown fences, no preamble.
- Stick to what's in the text. Don't make stuff up.
- If there aren't 3 obvious action items, infer reasonable next steps based on what's there.`;

export class AnalyzerError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'AnalyzerError';
  }
}

export async function analyzeText(text: string): Promise<AnalyzeResponse> {
  let completion;
  try {
    completion = await getClient().chat.completions.create({
      model: MODEL,
      temperature: 0.2,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: text },
      ],
    });
  } catch (err) {
    throw new AnalyzerError('Groq request failed', { cause: err });
  }

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new AnalyzerError('Empty completion from Groq');
  }

  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch (err) {
    throw new AnalyzerError('Could not parse Groq output as JSON', {
      cause: err,
    });
  }

  const result = AnalyzeResponseSchema.safeParse(raw);
  if (!result.success) {
    throw new AnalyzerError('Response did not match schema');
  }

  return result.data;
}

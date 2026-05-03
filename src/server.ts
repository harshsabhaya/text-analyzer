import 'dotenv/config';
import express from 'express';
import type { ErrorRequestHandler } from 'express';
import { z } from 'zod';
import analyzeRouter from './routes/analyze.routes.js';
import { AnalyzerError } from './services/analyze.service.js';

const EnvSchema = z.object({
  GROQ_API_KEY: z.string().min(1, 'GROQ_API_KEY is required'),
  PORT: z.coerce.number().int().positive().default(3000),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Invalid environment configuration');
  for (const issue of parsed.error.issues) {
    console.error(`--- ${issue.message}`);
  }
  process.exit(1);
}
const env = parsed.data;

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'ok' });
});

app.use(analyzeRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
  if (err instanceof AnalyzerError) {
    console.error('[AnalyzerError]', err.message, err.cause ?? '');
    res.status(502).json({ error: 'Failed to analyze text' });
    return;
  }
  console.error('[Error]', err);
  res.status(500).json({ error: 'Internal server error' });
};
app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`Server listening on http://localhost:${env.PORT}`);
});

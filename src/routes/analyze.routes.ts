import { Router } from 'express';
import { AnalyzeRequestSchema } from '../validators/analyze.schema.js';
import { analyzeText } from '../services/analyze.service.js';

const router = Router();

router.post('/analyze', async (req, res) => {
  const parsed = AnalyzeRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid request body',
      details: parsed.error.issues.map((i) => ({
        message: i.message,
      })),
    });
    return;
  }

  const result = await analyzeText(parsed.data.text);
  res.json(result);
});

export default router;

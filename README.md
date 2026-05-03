# Text Analyzer

Small Express + TypeScript service that takes a block of text, runs it through Groq, and returns a summary plus three action items as structured JSON.

## Endpoint

- `POST /analyze` accepts `{ "text": string }` and returns `{ "summary": string, "actionItems": string[] }`

## Run it

1. `npm install`
2. Copy `.env.example` to `.env` and fill in `GROQ_API_KEY`
3. `npm run dev`

## What I built

- `src/server.ts`: Express bootstrap, env validation, error middleware
- `src/validators/analyze.schema.ts`: Zod schemas for the request and response (TS types are inferred from them)
- `src/services/groq-client.ts`: lazy Groq client singleton + model constant
- `src/services/analyze.service.ts`: `analyzeText()` (prompt + Groq call + schema validation), throws `AnalyzerError` on failure
- `src/routes/analyze.routes.ts`: `POST /analyze` handler

The Zod schema is the contract. TS types are inferred from it, so runtime validation and static types stay in sync. Anything that throws bubbles up to the error middleware, which returns 502 for `AnalyzerError` and 500 otherwise.

## Prompt

Single system prompt; the user message is just the input text.

```
Analyze the text I give you and return a JSON object with two fields:

- "summary": a 1-3 sentence summary (plain string)
- "actionItems": an array of 3 short action items. Start each one with a verb. Keep them self-contained.

A few things:
- Just the JSON, nothing else. No markdown fences, no preamble.
- Stick to what's in the text. Don't make stuff up.
- If there aren't 3 obvious action items, infer reasonable next steps based on what's there.
```

I'm using Groq's JSON mode (`response_format: { type: "json_object" }`), which guarantees the output parses but not that the shape matches my schema, so I still run the result through `AnalyzeResponseSchema` after `JSON.parse`. Model is `llama-3.3-70b-versatile` and temperature is `0.2` for consistency.

## What didn't work at first

- First prompt didn't say "no markdown" and the model kept wrapping JSON in code fences. Added that rule, fixed.
- Tested with input `"ok"` and the model fabricated meta-action items like "Provide text for analysis" and "Wait for further instructions". Added a minimum length of 50 characters to the Zod schema so trivial input gets a clean 400 instead of a hallucinated response.
- Spent some time deciding whether schema mismatches should be 400 or 502. Went with 502 since the client didn't send a bad request, Groq did.

## What I'd improve

- Add retry when Groq's response isn't valid JSON or doesn't match the schema (like fewer than 3 action items).
- Tests, especially a service-level one that mocks the Groq client so the full flow runs offline without making real API calls.
- Per-IP rate limiting so one client can't hammer the endpoint.

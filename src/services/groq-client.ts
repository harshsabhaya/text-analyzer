import Groq from 'groq-sdk';

let client: Groq | null = null;

export const MODEL = 'llama-3.3-70b-versatile';

export function getClient(): Groq {
  if (!client) {
    client = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return client;
}

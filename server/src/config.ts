import path from 'path';
import dotenv from 'dotenv';

// Load the server .env whether the process is started from the repo root
// or from the server/ directory. dotenv never overrides vars already set,
// so loading both candidate paths is safe.
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), 'server/.env') });

export const config = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  geminiApiKey: process.env.GEMINI_API_KEY ?? '',
  geminiModel: process.env.GEMINI_MODEL ?? 'gemini-flash-latest',
  maxUploadBytes: Number(process.env.MAX_UPLOAD_BYTES ?? 5 * 1024 * 1024),
};

export function isGeminiConfigured(): boolean {
  return config.geminiApiKey.trim().length > 0;
}

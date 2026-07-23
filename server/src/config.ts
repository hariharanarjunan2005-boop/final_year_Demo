import path from 'path';
import dotenv from 'dotenv';

// Load server/.env regardless of the process working directory.
dotenv.config({ path: path.resolve(__dirname, '../.env') });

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

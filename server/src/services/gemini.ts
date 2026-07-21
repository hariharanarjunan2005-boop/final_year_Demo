import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from '../config';
import { buildAnalysisPrompt } from '../lib/prompt';
import { parseAnalysisResponse } from '../lib/analysis';
import { AnalysisResult } from '../types';

let client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!config.geminiApiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  if (!client) {
    client = new GoogleGenerativeAI(config.geminiApiKey);
  }
  return client;
}

/**
 * Analyze a resume with Gemini and return a validated, normalized result.
 * @param resumeText Sanitized resume text.
 * @param jobDescription Optional target job description.
 */
export async function analyzeResume(
  resumeText: string,
  jobDescription?: string,
): Promise<AnalysisResult> {
  const model = getClient().getGenerativeModel({
    model: config.geminiModel,
    generationConfig: {
      temperature: 0.4,
      responseMimeType: 'application/json',
    },
  });

  const prompt = buildAnalysisPrompt(resumeText, jobDescription);
  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return parseAnalysisResponse(text);
}

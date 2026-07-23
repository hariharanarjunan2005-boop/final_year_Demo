import { z } from 'zod';

/**
 * Zod schema describing the structured analysis returned by the model.
 * Used both to validate/normalize model output and to derive the TS type.
 */
export const sectionFeedbackSchema = z.object({
  name: z.string(),
  score: z.number(),
  feedback: z.string(),
});

export const analysisSchema = z.object({
  overallScore: z.number(),
  atsScore: z.number(),
  jobMatchScore: z.number().nullable().optional(),
  summary: z.string(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  missingKeywords: z.array(z.string()),
  suggestions: z.array(z.string()),
  sections: z.array(sectionFeedbackSchema),
});

export type SectionFeedback = z.infer<typeof sectionFeedbackSchema>;
export type AnalysisResult = z.infer<typeof analysisSchema>;

export interface AnalyzeRequestBody {
  resumeText?: string;
  jobDescription?: string;
}

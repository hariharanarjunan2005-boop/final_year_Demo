export interface SectionFeedback {
  name: string;
  score: number;
  feedback: string;
}

export interface AnalysisResult {
  overallScore: number;
  atsScore: number;
  jobMatchScore: number | null;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  missingKeywords: string[];
  suggestions: string[];
  sections: SectionFeedback[];
}

export interface AnalyzeInput {
  file?: File | null;
  resumeText?: string;
  jobDescription?: string;
}

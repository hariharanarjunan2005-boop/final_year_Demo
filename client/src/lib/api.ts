import { AnalysisResult, AnalyzeInput } from './types';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const data = await res.json();
    if (data && typeof data.error === 'string') return data.error;
  } catch {
    /* ignore */
  }
  return `Request failed with status ${res.status}.`;
}

export async function fetchConfig(): Promise<{ geminiConfigured: boolean; model: string }> {
  const res = await fetch('/api/config');
  if (!res.ok) throw new ApiError(await parseError(res), res.status);
  return res.json();
}

export async function analyzeResume(input: AnalyzeInput): Promise<AnalysisResult> {
  const form = new FormData();
  if (input.file) form.append('resume', input.file);
  if (input.resumeText) form.append('resumeText', input.resumeText);
  if (input.jobDescription) form.append('jobDescription', input.jobDescription);

  const res = await fetch('/api/analyze', { method: 'POST', body: form });
  if (!res.ok) throw new ApiError(await parseError(res), res.status);

  const data = await res.json();
  return data.analysis as AnalysisResult;
}

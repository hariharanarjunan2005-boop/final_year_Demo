import { analysisSchema, AnalysisResult } from '../types';

/** Clamp a numeric score into the inclusive 0-100 range and round it. */
export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/** Trim, drop empties and de-duplicate a list of strings (case-insensitive). */
export function cleanStringList(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const value = (raw ?? '').trim();
    if (!value) continue;
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

/**
 * Extract a JSON object from raw model output. Models sometimes wrap JSON in
 * ```json fences or add stray prose, so we locate the outermost braces.
 */
export function extractJson(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : raw;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end < start) {
    throw new Error('No JSON object found in model response.');
  }
  return candidate.slice(start, end + 1).trim();
}

/** Apply score clamping and list hygiene to a validated analysis object. */
export function normalizeAnalysis(result: AnalysisResult): AnalysisResult {
  return {
    overallScore: clampScore(result.overallScore),
    atsScore: clampScore(result.atsScore),
    jobMatchScore:
      result.jobMatchScore === null || result.jobMatchScore === undefined
        ? null
        : clampScore(result.jobMatchScore),
    summary: result.summary.trim(),
    strengths: cleanStringList(result.strengths),
    weaknesses: cleanStringList(result.weaknesses),
    missingKeywords: cleanStringList(result.missingKeywords),
    suggestions: cleanStringList(result.suggestions),
    sections: result.sections
      .filter((s) => s && s.name && s.name.trim())
      .map((s) => ({
        name: s.name.trim(),
        score: clampScore(s.score),
        feedback: (s.feedback ?? '').trim(),
      })),
  };
}

/**
 * Parse, validate (via zod) and normalize raw text returned by the model into
 * a safe {@link AnalysisResult}. Throws on malformed or schema-invalid output.
 */
export function parseAnalysisResponse(raw: string): AnalysisResult {
  const json = extractJson(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new Error('Model returned invalid JSON.');
  }
  const validated = analysisSchema.parse(parsed);
  return normalizeAnalysis(validated);
}

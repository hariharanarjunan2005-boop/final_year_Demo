/**
 * Build the instruction prompt sent to Gemini. The model is asked to return
 * a strict JSON object matching {@link AnalysisResult}. Keeping this pure makes
 * it easy to unit test and to iterate on prompt quality.
 */
export function buildAnalysisPrompt(resumeText: string, jobDescription?: string): string {
  const hasJob = Boolean(jobDescription && jobDescription.trim().length > 0);

  const jobBlock = hasJob
    ? `\nThe candidate is targeting the following job. Judge alignment against it and set "jobMatchScore" (0-100).\n<job_description>\n${jobDescription}\n</job_description>\n`
    : '\nNo target job description was provided, so set "jobMatchScore" to null.\n';

  return `You are a senior technical recruiter and professional resume reviewer with 15 years of experience across ATS screening and hiring.

Analyze the resume below and respond with a single, minified JSON object ONLY — no markdown, no code fences, no commentary.

Scoring rules:
- All scores are integers from 0 to 100.
- "overallScore": holistic quality of the resume.
- "atsScore": how well it would pass automated Applicant Tracking Systems (formatting, keywords, parseable structure).
- "jobMatchScore": alignment with the target job, or null if none is provided.
- Be specific, honest and constructive. Avoid generic filler.
${jobBlock}
Return JSON with EXACTLY this shape:
{
  "overallScore": number,
  "atsScore": number,
  "jobMatchScore": number | null,
  "summary": string,                 // 2-3 sentence executive summary
  "strengths": string[],             // 3-6 concrete strengths
  "weaknesses": string[],            // 3-6 concrete weaknesses
  "missingKeywords": string[],       // important skills/keywords that are absent
  "suggestions": string[],           // 4-8 prioritized, actionable improvements
  "sections": [                      // per-section breakdown
    { "name": string, "score": number, "feedback": string }
  ]
}

<resume>
${resumeText}
</resume>`;
}

export const MIN_RESUME_LENGTH = 50;
export const MAX_RESUME_LENGTH = 30000;
export const MAX_JOB_DESCRIPTION_LENGTH = 10000;

/**
 * Normalize free-form text extracted from an upload or textarea:
 * strip control characters, normalize line endings and collapse
 * excessive blank lines / trailing whitespace.
 */
export function sanitizeText(input: string): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/\r\n?/g, '\n')
    // remove control chars except newline and tab
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Truncate text to a maximum length without cutting words mid-way when possible. */
export function truncateText(input: string, maxLength: number): string {
  if (input.length <= maxLength) return input;
  const slice = input.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(' ');
  return (lastSpace > maxLength * 0.8 ? slice.slice(0, lastSpace) : slice).trim();
}

export interface ValidationResult {
  ok: boolean;
  value: string;
  error?: string;
}

/** Validate and normalize a resume body received from the client. */
export function validateResumeText(raw: string | undefined | null): ValidationResult {
  const cleaned = sanitizeText(raw ?? '');
  if (cleaned.length === 0) {
    return { ok: false, value: '', error: 'Resume text is required.' };
  }
  if (cleaned.length < MIN_RESUME_LENGTH) {
    return {
      ok: false,
      value: cleaned,
      error: `Resume is too short to analyze (minimum ${MIN_RESUME_LENGTH} characters).`,
    };
  }
  return { ok: true, value: truncateText(cleaned, MAX_RESUME_LENGTH) };
}

/** Validate and normalize an optional job description. */
export function normalizeJobDescription(raw: string | undefined | null): string {
  const cleaned = sanitizeText(raw ?? '');
  return truncateText(cleaned, MAX_JOB_DESCRIPTION_LENGTH);
}

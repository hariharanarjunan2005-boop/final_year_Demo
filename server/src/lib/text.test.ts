import { describe, it, expect } from 'vitest';
import {
  MIN_RESUME_LENGTH,
  MAX_RESUME_LENGTH,
  sanitizeText,
  truncateText,
  validateResumeText,
  normalizeJobDescription,
} from './text';

describe('sanitizeText', () => {
  it('normalizes CRLF and CR line endings to LF', () => {
    expect(sanitizeText('a\r\nb\rc')).toBe('a\nb\nc');
  });

  it('strips control characters but keeps newlines and tabs', () => {
    expect(sanitizeText('a\u0000b\u0007c\td')).toBe('abc\td');
  });

  it('collapses 3+ blank lines into a single blank line', () => {
    expect(sanitizeText('a\n\n\n\nb')).toBe('a\n\nb');
  });

  it('trims trailing whitespace per line and overall', () => {
    expect(sanitizeText('  a   \n b  \n  ')).toBe('a\n b');
  });

  it('returns empty string for non-string input', () => {
    // @ts-expect-error testing runtime guard
    expect(sanitizeText(undefined)).toBe('');
  });
});

describe('truncateText', () => {
  it('returns the input unchanged when under the limit', () => {
    expect(truncateText('hello', 100)).toBe('hello');
  });

  it('cuts on a word boundary when a late space exists', () => {
    const text = 'a'.repeat(90) + ' ' + 'b'.repeat(20);
    const out = truncateText(text, 100);
    expect(out).toBe('a'.repeat(90));
  });

  it('hard-cuts when no suitable late space exists', () => {
    const text = 'a'.repeat(120);
    expect(truncateText(text, 100)).toHaveLength(100);
  });
});

describe('validateResumeText', () => {
  it('rejects empty input', () => {
    const res = validateResumeText('   ');
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/required/i);
  });

  it('rejects input shorter than the minimum length', () => {
    const res = validateResumeText('too short');
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/too short/i);
  });

  it('accepts and returns cleaned input at/above the minimum', () => {
    const input = 'x'.repeat(MIN_RESUME_LENGTH + 10);
    const res = validateResumeText(input);
    expect(res.ok).toBe(true);
    expect(res.value.length).toBe(MIN_RESUME_LENGTH + 10);
  });

  it('truncates very long resumes to the maximum length', () => {
    const input = 'x'.repeat(MAX_RESUME_LENGTH + 5000);
    const res = validateResumeText(input);
    expect(res.ok).toBe(true);
    expect(res.value.length).toBeLessThanOrEqual(MAX_RESUME_LENGTH);
  });

  it('handles null/undefined without throwing', () => {
    expect(validateResumeText(null).ok).toBe(false);
    expect(validateResumeText(undefined).ok).toBe(false);
  });
});

describe('normalizeJobDescription', () => {
  it('returns empty string for missing input', () => {
    expect(normalizeJobDescription(undefined)).toBe('');
    expect(normalizeJobDescription(null)).toBe('');
  });

  it('sanitizes provided text', () => {
    expect(normalizeJobDescription('Backend\r\nEngineer  ')).toBe('Backend\nEngineer');
  });
});

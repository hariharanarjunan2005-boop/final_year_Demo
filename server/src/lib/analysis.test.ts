import { describe, it, expect } from 'vitest';
import {
  clampScore,
  cleanStringList,
  extractJson,
  normalizeAnalysis,
  parseAnalysisResponse,
} from './analysis';
import { AnalysisResult } from '../types';

describe('clampScore', () => {
  it('clamps below 0 and above 100', () => {
    expect(clampScore(-10)).toBe(0);
    expect(clampScore(150)).toBe(100);
  });

  it('rounds fractional values', () => {
    expect(clampScore(72.6)).toBe(73);
  });

  it('returns 0 for non-finite values', () => {
    expect(clampScore(NaN)).toBe(0);
    expect(clampScore(Infinity)).toBe(0);
    expect(clampScore(-Infinity)).toBe(0);
  });
});

describe('cleanStringList', () => {
  it('trims, drops empties and de-duplicates case-insensitively', () => {
    expect(cleanStringList([' React ', 'react', '', 'Node', 'node '])).toEqual([
      'React',
      'Node',
    ]);
  });
});

describe('extractJson', () => {
  it('extracts JSON from a ```json fenced block', () => {
    const raw = 'Here you go:\n```json\n{"a":1}\n```\nthanks';
    expect(extractJson(raw)).toBe('{"a":1}');
  });

  it('extracts the outermost object from surrounding prose', () => {
    expect(extractJson('noise {"a":{"b":2}} more')).toBe('{"a":{"b":2}}');
  });

  it('throws when no object is present', () => {
    expect(() => extractJson('no json here')).toThrow(/No JSON object/i);
  });
});

const baseAnalysis: AnalysisResult = {
  overallScore: 80,
  atsScore: 70,
  jobMatchScore: 60,
  summary: '  Great resume.  ',
  strengths: ['Clear', 'clear', ' Impact '],
  weaknesses: ['Too long'],
  missingKeywords: ['Docker'],
  suggestions: ['Add metrics'],
  sections: [
    { name: ' Experience ', score: 120, feedback: ' solid ' },
    { name: '', score: 50, feedback: 'ignored' },
  ],
};

describe('normalizeAnalysis', () => {
  it('clamps scores, trims summary, dedupes lists and drops nameless sections', () => {
    const out = normalizeAnalysis(baseAnalysis);
    expect(out.summary).toBe('Great resume.');
    expect(out.strengths).toEqual(['Clear', 'Impact']);
    expect(out.sections).toHaveLength(1);
    expect(out.sections[0]).toEqual({ name: 'Experience', score: 100, feedback: 'solid' });
  });

  it('preserves null jobMatchScore', () => {
    const out = normalizeAnalysis({ ...baseAnalysis, jobMatchScore: null });
    expect(out.jobMatchScore).toBeNull();
  });
});

describe('parseAnalysisResponse', () => {
  const valid = JSON.stringify(baseAnalysis);

  it('parses, validates and normalizes valid model output', () => {
    const out = parseAnalysisResponse('```json\n' + valid + '\n```');
    expect(out.overallScore).toBe(80);
    expect(out.sections[0].score).toBe(100);
  });

  it('throws on invalid JSON', () => {
    expect(() => parseAnalysisResponse('{ not json }')).toThrow(/invalid JSON/i);
  });

  it('throws when required fields are missing (schema validation)', () => {
    expect(() => parseAnalysisResponse('{"overallScore": 50}')).toThrow();
  });
});

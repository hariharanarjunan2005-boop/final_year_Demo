import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { ResumeStore, resolveDatabasePath } from './storage';
import { AnalysisResult } from './types';

const analysis: AnalysisResult = {
  overallScore: 77,
  atsScore: 70,
  jobMatchScore: 65,
  summary: 'Solid resume.',
  strengths: ['Clear structure'],
  weaknesses: ['No metrics'],
  missingKeywords: ['Docker'],
  suggestions: ['Add metrics'],
  sections: [{ name: 'Experience', score: 75, feedback: 'Good' }],
};

describe('ResumeStore', () => {
  let store: ResumeStore;

  beforeEach(() => {
    store = new ResumeStore(':memory:');
  });

  afterEach(() => {
    store.close();
  });

  function save(overrides: Partial<Parameters<ResumeStore['save']>[0]> = {}) {
    return store.save({
      filename: 'resume.pdf',
      mimeType: 'application/pdf',
      fileData: Buffer.from('%PDF-1.4 fake'),
      resumeText: 'Some resume text',
      jobDescription: 'Backend role',
      analysis,
      ...overrides,
    });
  }

  it('saves a resume and returns a summary with scores', () => {
    const saved = save();
    expect(saved.id).toMatch(/[0-9a-f-]{36}/);
    expect(saved.filename).toBe('resume.pdf');
    expect(saved.overallScore).toBe(77);
    expect(saved.atsScore).toBe(70);
    expect(saved.jobMatchScore).toBe(65);
    expect(saved.hasFile).toBe(true);
    expect(saved.createdAt).toBeTruthy();
  });

  it('lists saved resumes without file blobs', () => {
    save();
    save({ filename: 'second.txt', mimeType: 'text/plain', fileData: null });
    const list = store.list();
    expect(list).toHaveLength(2);
    const second = list.find((r) => r.filename === 'second.txt');
    expect(second?.hasFile).toBe(false);
  });

  it('gets a full record including analysis and text', () => {
    const saved = save();
    const record = store.get(saved.id);
    expect(record?.resumeText).toBe('Some resume text');
    expect(record?.jobDescription).toBe('Backend role');
    expect(record?.analysis).toEqual(analysis);
  });

  it('returns null for a missing id', () => {
    expect(store.get('nope')).toBeNull();
    expect(store.getFile('nope')).toBeNull();
  });

  it('retrieves the original uploaded file bytes', () => {
    const saved = save();
    const file = store.getFile(saved.id);
    expect(file?.mimeType).toBe('application/pdf');
    expect(file?.data.toString()).toBe('%PDF-1.4 fake');
  });

  it('returns null file for pasted-text records', () => {
    const saved = save({ fileData: null });
    expect(store.getFile(saved.id)).toBeNull();
  });

  it('deletes records', () => {
    const saved = save();
    expect(store.delete(saved.id)).toBe(true);
    expect(store.get(saved.id)).toBeNull();
    expect(store.delete(saved.id)).toBe(false);
  });

  it('stores null jobMatchScore', () => {
    const saved = save({ analysis: { ...analysis, jobMatchScore: null } });
    expect(saved.jobMatchScore).toBeNull();
  });
});

describe('resolveDatabasePath', () => {
  it('prefers DATABASE_PATH env var (set to :memory: in tests)', () => {
    expect(resolveDatabasePath()).toBe(':memory:');
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import { createApp } from './app';
import { AnalysisResult } from './types';

const sample: AnalysisResult = {
  overallScore: 82,
  atsScore: 75,
  jobMatchScore: null,
  summary: 'Strong resume.',
  strengths: ['Impact-driven bullet points'],
  weaknesses: ['Missing metrics in one role'],
  missingKeywords: ['Kubernetes'],
  suggestions: ['Quantify achievements'],
  sections: [{ name: 'Experience', score: 80, feedback: 'Good' }],
};

vi.mock('./services/gemini', () => ({
  analyzeResume: vi.fn(async () => sample),
}));

import { analyzeResume } from './services/gemini';

const app = createApp();

describe('GET /api/health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('GET /api/config', () => {
  it('reports the analyzer as configured in tests', async () => {
    const res = await request(app).get('/api/config');
    expect(res.status).toBe(200);
    expect(res.body.geminiConfigured).toBe(true);
  });
});

describe('POST /api/analyze', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects a resume that is too short', async () => {
    const res = await request(app).post('/api/analyze').send({ resumeText: 'short' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/too short/i);
    expect(analyzeResume).not.toHaveBeenCalled();
  });

  it('rejects unsupported file uploads', async () => {
    const res = await request(app)
      .post('/api/analyze')
      .attach('resume', Buffer.from('%PNG'), {
        filename: 'photo.png',
        contentType: 'image/png',
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/unsupported/i);
  });

  it('analyzes a valid text resume and returns the analysis', async () => {
    const resumeText = 'Senior Software Engineer with 8 years building scalable web services. '.repeat(3);
    const res = await request(app)
      .post('/api/analyze')
      .send({ resumeText, jobDescription: 'Backend role' });
    expect(res.status).toBe(200);
    expect(res.body.analysis.overallScore).toBe(82);
    expect(analyzeResume).toHaveBeenCalledOnce();
  });
});

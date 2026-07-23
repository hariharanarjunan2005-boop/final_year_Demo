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

  it('analyzes a valid text resume, returns the analysis and stores it', async () => {
    const resumeText = 'Senior Software Engineer with 8 years building scalable web services. '.repeat(3);
    const res = await request(app)
      .post('/api/analyze')
      .send({ resumeText, jobDescription: 'Backend role' });
    expect(res.status).toBe(200);
    expect(res.body.analysis.overallScore).toBe(82);
    expect(res.body.resume.id).toBeTruthy();
    expect(res.body.resume.hasFile).toBe(false);
    expect(analyzeResume).toHaveBeenCalledOnce();
  });
});

describe('resume history endpoints', () => {
  it('stores an uploaded file and serves list, detail, file and delete', async () => {
    const resumeText = 'Experienced engineer who has delivered many successful projects over the years.';
    const analyzed = await request(app)
      .post('/api/analyze')
      .field('jobDescription', '')
      .attach('resume', Buffer.from(resumeText), {
        filename: 'cv.txt',
        contentType: 'text/plain',
      });
    expect(analyzed.status).toBe(200);
    const id = analyzed.body.resume.id as string;
    expect(analyzed.body.resume.hasFile).toBe(true);

    const list = await request(app).get('/api/resumes');
    expect(list.status).toBe(200);
    expect(list.body.resumes.some((r: { id: string }) => r.id === id)).toBe(true);

    const detail = await request(app).get(`/api/resumes/${id}`);
    expect(detail.status).toBe(200);
    expect(detail.body.resume.analysis.overallScore).toBe(82);
    expect(detail.body.resume.resumeText).toContain('Experienced engineer');

    const file = await request(app).get(`/api/resumes/${id}/file`);
    expect(file.status).toBe(200);
    expect(file.headers['content-disposition']).toContain('cv.txt');

    const del = await request(app).delete(`/api/resumes/${id}`);
    expect(del.status).toBe(204);
    expect((await request(app).get(`/api/resumes/${id}`)).status).toBe(404);
  });

  it('404s for unknown ids', async () => {
    expect((await request(app).get('/api/resumes/unknown')).status).toBe(404);
    expect((await request(app).get('/api/resumes/unknown/file')).status).toBe(404);
    expect((await request(app).delete('/api/resumes/unknown')).status).toBe(404);
  });
});

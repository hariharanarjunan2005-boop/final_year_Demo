import { describe, it, expect } from 'vitest';
import { buildAnalysisPrompt } from './prompt';

describe('buildAnalysisPrompt', () => {
  it('embeds the resume text inside <resume> tags', () => {
    const prompt = buildAnalysisPrompt('MY RESUME BODY');
    expect(prompt).toContain('<resume>\nMY RESUME BODY\n</resume>');
  });

  it('asks for null jobMatchScore when no job description is given', () => {
    const prompt = buildAnalysisPrompt('resume');
    expect(prompt).toMatch(/set "jobMatchScore" to null/i);
    expect(prompt).not.toContain('<job_description>');
  });

  it('includes the job description block when provided', () => {
    const prompt = buildAnalysisPrompt('resume', 'Senior Backend Engineer');
    expect(prompt).toContain('<job_description>\nSenior Backend Engineer\n</job_description>');
  });

  it('treats whitespace-only job descriptions as absent', () => {
    const prompt = buildAnalysisPrompt('resume', '   ');
    expect(prompt).not.toContain('<job_description>');
  });
});

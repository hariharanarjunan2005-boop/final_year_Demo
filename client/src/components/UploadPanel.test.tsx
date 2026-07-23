import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import UploadPanel from './UploadPanel';

describe('UploadPanel', () => {
  it('shows a validation error when analyzing without a file', async () => {
    const onAnalyze = vi.fn();
    render(<UploadPanel onAnalyze={onAnalyze} loading={false} />);

    await userEvent.click(screen.getByRole('button', { name: /analyze my resume/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/choose a resume file/i);
    expect(onAnalyze).not.toHaveBeenCalled();
  });

  it('validates minimum length in paste-text mode', async () => {
    const onAnalyze = vi.fn();
    render(<UploadPanel onAnalyze={onAnalyze} loading={false} />);

    await userEvent.click(screen.getByRole('button', { name: /paste text/i }));
    await userEvent.type(screen.getByPlaceholderText(/paste your full resume/i), 'too short');
    await userEvent.click(screen.getByRole('button', { name: /analyze my resume/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/at least a few sentences/i);
    expect(onAnalyze).not.toHaveBeenCalled();
  });

  it('submits pasted resume text with the job description', async () => {
    const onAnalyze = vi.fn();
    render(<UploadPanel onAnalyze={onAnalyze} loading={false} />);

    await userEvent.click(screen.getByRole('button', { name: /paste text/i }));
    const resume = 'Senior Software Engineer with a decade of experience shipping products.';
    await userEvent.type(screen.getByPlaceholderText(/paste your full resume/i), resume);
    await userEvent.type(
      screen.getByPlaceholderText(/paste a job description/i),
      'Backend Engineer',
    );
    await userEvent.click(screen.getByRole('button', { name: /analyze my resume/i }));

    expect(onAnalyze).toHaveBeenCalledWith({
      resumeText: resume,
      jobDescription: 'Backend Engineer',
    });
  });

  it('disables the analyze button when loading', () => {
    render(<UploadPanel onAnalyze={vi.fn()} loading />);
    expect(screen.getByRole('button', { name: /analyzing/i })).toBeDisabled();
  });
});

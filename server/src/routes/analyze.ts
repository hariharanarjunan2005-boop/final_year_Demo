import { Router, Request, Response } from 'express';
import multer from 'multer';
import { config, isGeminiConfigured } from '../config';
import { extractText, isSupportedMimeType } from '../lib/pdf';
import { normalizeJobDescription, validateResumeText } from '../lib/text';
import { analyzeResume } from '../services/gemini';
import { getStore } from '../storage';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxUploadBytes, files: 1 },
});

export const analyzeRouter = Router();

analyzeRouter.get('/config', (_req: Request, res: Response) => {
  res.json({ geminiConfigured: isGeminiConfigured(), model: config.geminiModel });
});

analyzeRouter.post(
  '/analyze',
  upload.single('resume'),
  async (req: Request, res: Response) => {
    try {
      if (!isGeminiConfigured()) {
        return res.status(503).json({
          error: 'The analyzer is not configured yet. Set GEMINI_API_KEY on the server.',
        });
      }

      let resumeText = typeof req.body?.resumeText === 'string' ? req.body.resumeText : '';

      if (req.file) {
        if (!isSupportedMimeType(req.file.mimetype)) {
          return res
            .status(400)
            .json({ error: 'Unsupported file type. Upload a PDF or plain-text resume.' });
        }
        resumeText = await extractText(req.file.buffer, req.file.mimetype);
      }

      const validation = validateResumeText(resumeText);
      if (!validation.ok) {
        return res.status(400).json({ error: validation.error });
      }

      const jobDescription = normalizeJobDescription(req.body?.jobDescription);
      const analysis = await analyzeResume(validation.value, jobDescription);

      const saved = getStore().save({
        filename: req.file?.originalname ?? 'pasted-resume.txt',
        mimeType: req.file?.mimetype ?? 'text/plain',
        fileData: req.file?.buffer ?? null,
        resumeText: validation.value,
        jobDescription: jobDescription || null,
        analysis,
      });

      return res.json({ analysis, resume: saved });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error.';
      // eslint-disable-next-line no-console
      console.error('[analyze] failed:', message);
      return res
        .status(502)
        .json({ error: 'Failed to analyze the resume. Please try again.' });
    }
  },
);

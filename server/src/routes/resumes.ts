import { Router, Request, Response } from 'express';
import { getStore } from '../storage';

export const resumesRouter = Router();

resumesRouter.get('/resumes', (_req: Request, res: Response) => {
  res.json({ resumes: getStore().list() });
});

resumesRouter.get('/resumes/:id', (req: Request, res: Response) => {
  const record = getStore().get(req.params.id);
  if (!record) return res.status(404).json({ error: 'Resume not found.' });
  return res.json({ resume: record });
});

resumesRouter.get('/resumes/:id/file', (req: Request, res: Response) => {
  const file = getStore().getFile(req.params.id);
  if (!file) return res.status(404).json({ error: 'No stored file for this resume.' });
  res.setHeader('Content-Type', file.mimeType);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="${file.filename.replace(/"/g, '')}"`,
  );
  return res.send(file.data);
});

resumesRouter.delete('/resumes/:id', (req: Request, res: Response) => {
  const deleted = getStore().delete(req.params.id);
  if (!deleted) return res.status(404).json({ error: 'Resume not found.' });
  return res.status(204).end();
});

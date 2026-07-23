import path from 'path';
import fs from 'fs';
import express, { Application, NextFunction, Request, Response } from 'express';
import cors from 'cors';
import multer from 'multer';
import { analyzeRouter } from './routes/analyze';
import { resumesRouter } from './routes/resumes';

export function createApp(): Application {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok' });
  });

  app.use('/api', analyzeRouter);
  app.use('/api', resumesRouter);

  // Serve the built client in production (single-host deploy). Resolve the
  // dist folder from either the repo root or the server/ working directory.
  const clientDist = [
    path.resolve(process.cwd(), 'client/dist'),
    path.resolve(process.cwd(), '../client/dist'),
  ].find((p) => fs.existsSync(p));
  if (clientDist) {
    app.use(express.static(clientDist));
    app.get(/^(?!\/api).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }

  // Centralized error handler (e.g. multer file-size limit).
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof multer.MulterError) {
      const message =
        err.code === 'LIMIT_FILE_SIZE' ? 'File is too large.' : 'File upload error.';
      return res.status(400).json({ error: message });
    }
    const message = err instanceof Error ? err.message : 'Internal server error.';
    // eslint-disable-next-line no-console
    console.error('[error]', message);
    return res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

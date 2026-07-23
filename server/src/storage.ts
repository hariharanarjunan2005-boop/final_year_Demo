import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import Database from 'better-sqlite3';
import { AnalysisResult } from './types';

export interface SaveResumeInput {
  filename: string;
  mimeType: string;
  fileData: Buffer | null;
  resumeText: string;
  jobDescription: string | null;
  analysis: AnalysisResult;
}

export interface ResumeSummary {
  id: string;
  filename: string;
  mimeType: string;
  overallScore: number;
  atsScore: number;
  jobMatchScore: number | null;
  hasFile: boolean;
  createdAt: string;
}

export interface ResumeRecord extends ResumeSummary {
  resumeText: string;
  jobDescription: string | null;
  analysis: AnalysisResult;
}

interface ResumeRow {
  id: string;
  filename: string;
  mime_type: string;
  overall_score: number;
  ats_score: number;
  job_match_score: number | null;
  has_file: number;
  created_at: string;
  resume_text?: string;
  job_description?: string | null;
  analysis_json?: string;
}

/** Resolve the SQLite file path whether the process runs from the repo root or server/. */
export function resolveDatabasePath(): string {
  if (process.env.DATABASE_PATH) return process.env.DATABASE_PATH;
  const cwd = process.cwd();
  const base = path.basename(cwd) === 'server' ? cwd : path.join(cwd, 'server');
  return path.join(base, 'data', 'resumes.db');
}

function toSummary(row: ResumeRow): ResumeSummary {
  return {
    id: row.id,
    filename: row.filename,
    mimeType: row.mime_type,
    overallScore: row.overall_score,
    atsScore: row.ats_score,
    jobMatchScore: row.job_match_score,
    hasFile: row.has_file === 1,
    createdAt: row.created_at,
  };
}

/**
 * SQLite-backed store for uploaded resumes and their analyses.
 * Pass ':memory:' for an ephemeral database (used in tests).
 */
export class ResumeStore {
  private db: Database.Database;

  constructor(dbPath: string) {
    if (dbPath !== ':memory:') {
      fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }
    this.db = new Database(dbPath);
    this.db.pragma('journal_mode = WAL');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS resumes (
        id TEXT PRIMARY KEY,
        filename TEXT NOT NULL,
        mime_type TEXT NOT NULL,
        file_data BLOB,
        resume_text TEXT NOT NULL,
        job_description TEXT,
        analysis_json TEXT NOT NULL,
        overall_score INTEGER NOT NULL,
        ats_score INTEGER NOT NULL,
        job_match_score INTEGER,
        created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
      )
    `);
  }

  save(input: SaveResumeInput): ResumeSummary {
    const id = crypto.randomUUID();
    this.db
      .prepare(
        `INSERT INTO resumes
           (id, filename, mime_type, file_data, resume_text, job_description,
            analysis_json, overall_score, ats_score, job_match_score)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        input.filename,
        input.mimeType,
        input.fileData,
        input.resumeText,
        input.jobDescription,
        JSON.stringify(input.analysis),
        input.analysis.overallScore,
        input.analysis.atsScore,
        input.analysis.jobMatchScore ?? null,
      );
    const row = this.db
      .prepare(
        `SELECT id, filename, mime_type, overall_score, ats_score, job_match_score,
                (file_data IS NOT NULL) AS has_file, created_at
         FROM resumes WHERE id = ?`,
      )
      .get(id) as ResumeRow;
    return toSummary(row);
  }

  list(): ResumeSummary[] {
    const rows = this.db
      .prepare(
        `SELECT id, filename, mime_type, overall_score, ats_score, job_match_score,
                (file_data IS NOT NULL) AS has_file, created_at
         FROM resumes ORDER BY created_at DESC`,
      )
      .all() as ResumeRow[];
    return rows.map(toSummary);
  }

  get(id: string): ResumeRecord | null {
    const row = this.db
      .prepare(
        `SELECT id, filename, mime_type, resume_text, job_description, analysis_json,
                overall_score, ats_score, job_match_score,
                (file_data IS NOT NULL) AS has_file, created_at
         FROM resumes WHERE id = ?`,
      )
      .get(id) as ResumeRow | undefined;
    if (!row) return null;
    return {
      ...toSummary(row),
      resumeText: row.resume_text ?? '',
      jobDescription: row.job_description ?? null,
      analysis: JSON.parse(row.analysis_json ?? '{}') as AnalysisResult,
    };
  }

  getFile(id: string): { filename: string; mimeType: string; data: Buffer } | null {
    const row = this.db
      .prepare('SELECT filename, mime_type, file_data FROM resumes WHERE id = ?')
      .get(id) as { filename: string; mime_type: string; file_data: Buffer | null } | undefined;
    if (!row || !row.file_data) return null;
    return { filename: row.filename, mimeType: row.mime_type, data: row.file_data };
  }

  delete(id: string): boolean {
    return this.db.prepare('DELETE FROM resumes WHERE id = ?').run(id).changes > 0;
  }

  close(): void {
    this.db.close();
  }
}

let store: ResumeStore | null = null;

/** Singleton store used by the HTTP routes. */
export function getStore(): ResumeStore {
  if (!store) {
    store = new ResumeStore(resolveDatabasePath());
  }
  return store;
}

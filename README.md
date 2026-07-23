# ResumeIQ — AI Resume Analyzer

An end-to-end, production-ready AI resume analyzer. Upload a PDF/TXT resume (or paste
text), optionally add a target job description, and get an instant, professional review:
an overall score, ATS-friendliness score, optional job-match score, strengths, weaknesses,
missing keywords, a per-section breakdown, and prioritized, actionable improvements.

Powered by **Google Gemini**, with a **React + TypeScript (Vite + Tailwind)** frontend and
a small **Express + TypeScript** backend that keeps your API key on the server.

## Architecture

```
final_year_Demo/
├── client/          # React + Vite + TypeScript + Tailwind UI
│   └── src/
│       ├── components/   # Header, UploadPanel, AnalysisResults, ScoreRing, ...
│       └── lib/          # api client, score helpers, types
├── server/          # Express + TypeScript API
│   └── src/
│       ├── lib/          # text sanitizing, prompt building, response parsing, PDF extraction
│       ├── routes/       # /api/analyze, /api/config
│       └── services/     # Gemini integration
└── package.json     # npm workspaces + orchestration scripts
```

The browser never sees your Gemini key — the React app calls the Express API, which calls
Gemini server-side. In production the API also serves the built React app, so the whole
thing deploys as a single Node service.

## Prerequisites

- Node.js 18+
- A Google Gemini API key — get one free at https://aistudio.google.com/app/apikey

## Setup

```bash
# 1. Install all workspace dependencies
npm install

# 2. Configure the server
cp server/.env.example server/.env
# then edit server/.env and set GEMINI_API_KEY=your_key_here
```

## Development

```bash
npm run dev
```

- Frontend: http://localhost:5173 (Vite dev server, proxies `/api` → `:5000`)
- Backend:  http://localhost:5000

## Production build & run

```bash
npm run build     # builds the client, then compiles the server
npm start         # serves API + built client on PORT (default 5000)
```

Open http://localhost:5000.

## Quality checks

```bash
npm run typecheck   # tsc across client + server
npm run lint        # eslint across client + server
npm test            # vitest unit/integration tests (client + server)
```

## Environment variables (`server/.env`)

| Variable          | Default            | Description                                  |
| ----------------- | ------------------ | -------------------------------------------- |
| `GEMINI_API_KEY`  | _(required)_       | Google Gemini API key.                       |
| `GEMINI_MODEL`    | `gemini-flash-latest` | Model used for analysis.                     |
| `PORT`            | `5000`             | Server port.                                 |
| `MAX_UPLOAD_BYTES`| `5242880` (5 MB)   | Max resume upload size.                      |
| `DATABASE_PATH`   | `server/data/resumes.db` | SQLite database file location.         |

## Deployment

The repo includes a `Dockerfile` that builds the client and server and runs a single
Node service. Any host that runs a Node app (Render, Railway, Fly.io, a VM, etc.) works —
set `GEMINI_API_KEY` in the host's environment and expose `PORT`.

```bash
docker build -t resumeiq .
docker run -p 5000:5000 -e GEMINI_API_KEY=your_key resumeiq
```

## Storage

Every analyzed resume is stored in an embedded **SQLite** database
(`server/data/resumes.db`, auto-created on first run — no external service or signup
needed). Each record keeps the original uploaded file bytes, the extracted text, the job
description, and the full analysis JSON. The UI shows a "Previous analyses" panel where
you can re-open, download, or delete past resumes.

API endpoints:

```
POST   /api/analyze            # analyze + store
GET    /api/resumes            # list stored analyses
GET    /api/resumes/:id        # full record (text + analysis)
GET    /api/resumes/:id/file   # download the original upload
DELETE /api/resumes/:id        # remove a record
```

When deploying with Docker, mount a volume at `/app/server/data` to persist the database
across container restarts.

## Notes

- Supported uploads: `application/pdf` and `text/plain` (up to 5 MB).

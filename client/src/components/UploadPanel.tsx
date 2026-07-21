import { useRef, useState } from 'react';
import { FileText, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { AnalyzeInput } from '../lib/types';

interface UploadPanelProps {
  onAnalyze: (input: AnalyzeInput) => void;
  loading: boolean;
  disabled?: boolean;
}

type Mode = 'file' | 'text';

const ACCEPTED = ['application/pdf', 'text/plain'];
const MAX_BYTES = 5 * 1024 * 1024;

export default function UploadPanel({ onAnalyze, loading, disabled }: UploadPanelProps) {
  const [mode, setMode] = useState<Mode>('file');
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  function selectFile(f: File | undefined | null) {
    setLocalError(null);
    if (!f) return;
    if (!ACCEPTED.includes(f.type)) {
      setLocalError('Please upload a PDF or plain-text (.txt) resume.');
      return;
    }
    if (f.size > MAX_BYTES) {
      setLocalError('File is too large (max 5 MB).');
      return;
    }
    setFile(f);
  }

  function handleSubmit() {
    setLocalError(null);
    if (mode === 'file') {
      if (!file) {
        setLocalError('Choose a resume file to analyze.');
        return;
      }
      onAnalyze({ file, jobDescription });
    } else {
      if (resumeText.trim().length < 50) {
        setLocalError('Paste at least a few sentences of your resume (50+ characters).');
        return;
      }
      onAnalyze({ resumeText, jobDescription });
    }
  }

  const canSubmit = !loading && !disabled;

  return (
    <div className="glass animate-fade-up rounded-3xl p-6 shadow-glow sm:p-8">
      <div className="mb-6 inline-flex rounded-xl bg-white/5 p-1 text-sm">
        <button
          type="button"
          onClick={() => setMode('file')}
          className={`rounded-lg px-4 py-1.5 font-medium transition ${
            mode === 'file' ? 'bg-brand-600 text-white' : 'text-slate-300 hover:text-white'
          }`}
        >
          Upload file
        </button>
        <button
          type="button"
          onClick={() => setMode('text')}
          className={`rounded-lg px-4 py-1.5 font-medium transition ${
            mode === 'text' ? 'bg-brand-600 text-white' : 'text-slate-300 hover:text-white'
          }`}
        >
          Paste text
        </button>
      </div>

      {mode === 'file' ? (
        <div>
          <label
            htmlFor="resume-file"
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              selectFile(e.dataTransfer.files?.[0]);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition ${
              dragging
                ? 'border-brand-400 bg-brand-500/10'
                : 'border-white/15 hover:border-brand-400/60 hover:bg-white/5'
            }`}
          >
            <input
              id="resume-file"
              ref={inputRef}
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              className="sr-only"
              onChange={(e) => selectFile(e.target.files?.[0])}
            />
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/15 text-brand-300">
              <Upload className="h-6 w-6" />
            </div>
            <p className="mt-4 text-sm font-medium text-white">
              Drag &amp; drop your resume, or <span className="text-brand-300">browse</span>
            </p>
            <p className="mt-1 text-xs text-slate-400">PDF or TXT · up to 5 MB</p>
          </label>

          {file && (
            <div className="mt-4 flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-brand-300" />
                <div className="leading-tight">
                  <p className="max-w-[220px] truncate text-sm text-white">{file.name}</p>
                  <p className="text-xs text-slate-400">{(file.size / 1024).toFixed(0)} KB</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Remove file"
                onClick={() => {
                  setFile(null);
                  if (inputRef.current) inputRef.current.value = '';
                }}
                className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <textarea
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Paste your full resume text here…"
          rows={10}
          className="w-full resize-y rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-500/30"
        />
      )}

      <div className="mt-5">
        <label className="mb-2 block text-xs font-medium uppercase tracking-wide text-slate-400">
          Target job description <span className="text-slate-500">(optional)</span>
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste a job description to get tailored match scoring…"
          rows={3}
          className="w-full resize-y rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-brand-400/60 focus:ring-2 focus:ring-brand-500/30"
        />
      </div>

      {localError && (
        <p role="alert" className="mt-4 text-sm text-rose-300">
          {localError}
        </p>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-500 to-brand-600 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:from-brand-400 hover:to-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Analyzing…
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" /> Analyze my resume
          </>
        )}
      </button>
    </div>
  );
}

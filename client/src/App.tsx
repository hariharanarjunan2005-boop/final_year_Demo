import { useEffect, useState } from 'react';
import { AlertCircle, FileSearch, Gauge, ShieldCheck } from 'lucide-react';
import Header from './components/Header';
import UploadPanel from './components/UploadPanel';
import AnalysisResults from './components/AnalysisResults';
import LoadingState from './components/LoadingState';
import HistoryPanel from './components/HistoryPanel';
import { analyzeResume, deleteResume, fetchConfig, fetchResume, fetchResumes } from './lib/api';
import { AnalysisResult, AnalyzeInput, ResumeSummary } from './lib/types';

const features = [
  { icon: Gauge, title: 'ATS scoring', desc: 'See how automated screeners rank your resume.' },
  { icon: FileSearch, title: 'Keyword gaps', desc: 'Surface skills recruiters expect but you omit.' },
  { icon: ShieldCheck, title: 'Actionable fixes', desc: 'Prioritized edits from a senior recruiter.' },
];

export default function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [configState, setConfigState] = useState<'loading' | 'ready' | 'no_key' | 'no_backend'>(
    'loading',
  );
  const [history, setHistory] = useState<ResumeSummary[]>([]);

  function refreshHistory() {
    fetchResumes()
      .then(setHistory)
      .catch(() => setHistory([]));
  }

  useEffect(() => {
    fetchConfig()
      .then((c) => setConfigState(c.geminiConfigured ? 'ready' : 'no_key'))
      .catch(() => setConfigState('no_backend'));
    refreshHistory();
  }, []);

  async function handleViewHistory(id: string) {
    try {
      const record = await fetchResume(id);
      setError(null);
      setResult(record.analysis);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('Could not load that analysis.');
    }
  }

  async function handleDeleteHistory(id: string) {
    try {
      await deleteResume(id);
    } finally {
      refreshHistory();
    }
  }

  async function handleAnalyze(input: AnalyzeInput) {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const analysis = await analyzeResume(input);
      setResult(analysis);
      refreshHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-app min-h-full">
      <Header />

      <main className="mx-auto max-w-6xl px-6 pb-24">
        <section className="mx-auto max-w-3xl pt-10 text-center sm:pt-16">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
            Instant, private resume feedback
          </span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
            Make your resume <span className="text-gradient">impossible to ignore</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-300">
            Upload your resume and get an AI-powered review with ATS scoring, keyword gaps and
            concrete improvements — in seconds.
          </p>
        </section>

        {configState === 'no_key' && (
          <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm text-amber-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              The server is running but <code className="font-mono">GEMINI_API_KEY</code> is not
              set. Add it to <code className="font-mono">server/.env</code> and restart to enable
              analysis. Get a free key at{' '}
              <a
                className="underline"
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
              >
                Google AI Studio
              </a>
              .
            </p>
          </div>
        )}

        {configState === 'no_backend' && (
          <div className="mx-auto mt-8 flex max-w-3xl items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              Can&apos;t reach the API server. Start both apps with{' '}
              <code className="font-mono">npm run dev</code> from the project root (the backend
              runs on port 5000), then refresh this page.
            </p>
          </div>
        )}

        <div className="mt-10">
          {loading ? (
            <LoadingState />
          ) : result ? (
            <AnalysisResults result={result} onReset={() => setResult(null)} />
          ) : (
            <div className="mx-auto max-w-2xl">
              <UploadPanel
                onAnalyze={handleAnalyze}
                loading={loading}
                disabled={configState === 'no_key' || configState === 'no_backend'}
              />
              {error && (
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-400/30 bg-rose-400/10 p-4 text-sm text-rose-200">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {features.map((f) => (
                  <div key={f.title} className="glass rounded-2xl p-5">
                    <f.icon className="h-6 w-6 text-brand-300" />
                    <p className="mt-3 text-sm font-semibold text-white">{f.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">{f.desc}</p>
                  </div>
                ))}
              </div>

              <HistoryPanel
                items={history}
                onView={handleViewHistory}
                onDelete={handleDeleteHistory}
              />
            </div>
          )}
        </div>
      </main>

      <footer className="border-t border-white/5 py-6">
        <p className="text-center text-xs text-slate-500">
          ResumeIQ · Built with React &amp; Google Gemini. Analyses are saved to your local
          database so you can revisit them anytime.
        </p>
      </footer>
    </div>
  );
}

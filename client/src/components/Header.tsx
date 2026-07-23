import { Sparkles } from 'lucide-react';

export default function Header() {
  return (
    <header className="w-full">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 shadow-glow">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-wide text-white">ResumeIQ</p>
            <p className="text-xs text-slate-400">AI Resume Analyzer</p>
          </div>
        </div>
        <a
          href="https://ai.google.dev/"
          target="_blank"
          rel="noreferrer"
          className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 transition hover:bg-white/10 sm:flex"
        >
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Powered by Google Gemini
        </a>
      </div>
    </header>
  );
}

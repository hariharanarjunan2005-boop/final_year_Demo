import { Loader2 } from 'lucide-react';

export default function LoadingState() {
  return (
    <div className="glass animate-fade-up rounded-3xl p-10 text-center shadow-glow">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/15 text-brand-300">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
      <h3 className="mt-5 text-lg font-semibold text-white">Analyzing your resume…</h3>
      <p className="mt-1 text-sm text-slate-400">
        Gemini is reviewing structure, keywords and ATS compatibility.
      </p>
      <div className="mx-auto mt-6 max-w-md space-y-3">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="relative h-3 overflow-hidden rounded-full bg-white/8"
          >
            <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/15 to-transparent" />
          </div>
        ))}
      </div>
    </div>
  );
}

import { motion } from 'framer-motion';
import {
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Tags,
  RotateCcw,
  ClipboardList,
} from 'lucide-react';
import { AnalysisResult } from '../lib/types';
import ScoreRing from './ScoreRing';
import ScoreBar from './ScoreBar';

interface AnalysisResultsProps {
  result: AnalysisResult;
  onReset: () => void;
}

const listItem = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0 },
};

export default function AnalysisResults({ result, onReset }: AnalysisResultsProps) {
  return (
    <div className="animate-fade-up space-y-6">
      <section className="glass rounded-3xl p-6 shadow-glow sm:p-8">
        <div className="flex flex-col items-center justify-between gap-8 lg:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-8">
            <ScoreRing score={result.overallScore} label="Overall" />
            <ScoreRing score={result.atsScore} label="ATS friendliness" size={104} stroke={9} />
            {result.jobMatchScore !== null && (
              <ScoreRing
                score={result.jobMatchScore}
                label="Job match"
                size={104}
                stroke={9}
              />
            )}
          </div>
          <div className="max-w-md text-center lg:text-left">
            <h2 className="text-lg font-semibold text-white">Executive summary</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{result.summary}</p>
            <button
              type="button"
              onClick={onReset}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
            >
              <RotateCcw className="h-4 w-4" /> Analyze another
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Strengths" icon={<CheckCircle2 className="h-5 w-5 text-emerald-400" />}>
          <BulletList items={result.strengths} tone="emerald" />
        </Card>
        <Card title="Weaknesses" icon={<AlertTriangle className="h-5 w-5 text-amber-400" />}>
          <BulletList items={result.weaknesses} tone="amber" />
        </Card>
      </div>

      {result.sections.length > 0 && (
        <Card title="Section breakdown" icon={<ClipboardList className="h-5 w-5 text-brand-300" />}>
          <div className="grid gap-5 sm:grid-cols-2">
            {result.sections.map((s) => (
              <ScoreBar key={s.name} label={s.name} score={s.score} feedback={s.feedback} />
            ))}
          </div>
        </Card>
      )}

      {result.missingKeywords.length > 0 && (
        <Card title="Missing keywords" icon={<Tags className="h-5 w-5 text-sky-400" />}>
          <div className="flex flex-wrap gap-2">
            {result.missingKeywords.map((kw) => (
              <span
                key={kw}
                className="rounded-full border border-sky-400/30 bg-sky-400/10 px-3 py-1 text-xs font-medium text-sky-200"
              >
                {kw}
              </span>
            ))}
          </div>
        </Card>
      )}

      <Card title="Recommended improvements" icon={<Lightbulb className="h-5 w-5 text-yellow-300" />}>
        <motion.ol
          className="space-y-3"
          initial="hidden"
          animate="show"
          transition={{ staggerChildren: 0.05 }}
        >
          {result.suggestions.map((s, i) => (
            <motion.li key={s} variants={listItem} className="flex gap-3">
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-500/20 text-xs font-semibold text-brand-200">
                {i + 1}
              </span>
              <span className="text-sm leading-relaxed text-slate-200">{s}</span>
            </motion.li>
          ))}
        </motion.ol>
      </Card>
    </div>
  );
}

function Card({
  title,
  icon,
  children,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="glass rounded-3xl p-6">
      <div className="mb-4 flex items-center gap-2">
        {icon}
        <h3 className="text-base font-semibold text-white">{title}</h3>
      </div>
      {children}
    </section>
  );
}

function BulletList({ items, tone }: { items: string[]; tone: 'emerald' | 'amber' }) {
  const dot = tone === 'emerald' ? 'bg-emerald-400' : 'bg-amber-400';
  if (items.length === 0) {
    return <p className="text-sm text-slate-400">Nothing notable here.</p>;
  }
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
          <span className="text-sm leading-relaxed text-slate-200">{item}</span>
        </li>
      ))}
    </ul>
  );
}

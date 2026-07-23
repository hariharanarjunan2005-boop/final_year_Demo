import { motion } from 'framer-motion';
import { clampPercent, scoreColor } from '../lib/score';

interface ScoreBarProps {
  label: string;
  score: number;
  feedback?: string;
}

export default function ScoreBar({ label, score, feedback }: ScoreBarProps) {
  const pct = clampPercent(score);
  const color = scoreColor(pct);
  return (
    <div>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-200">{label}</span>
        <span className="text-sm font-semibold" style={{ color }}>
          {Math.round(pct)}
        </span>
      </div>
      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/8">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
        />
      </div>
      {feedback && <p className="mt-2 text-xs leading-relaxed text-slate-400">{feedback}</p>}
    </div>
  );
}

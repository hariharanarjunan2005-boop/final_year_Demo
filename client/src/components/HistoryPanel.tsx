import { Download, Eye, FileText, History, Trash2 } from 'lucide-react';
import { ResumeSummary } from '../lib/types';
import { resumeFileUrl } from '../lib/api';
import { scoreColor } from '../lib/score';

interface HistoryPanelProps {
  items: ResumeSummary[];
  onView: (id: string) => void;
  onDelete: (id: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function HistoryPanel({ items, onView, onDelete }: HistoryPanelProps) {
  if (items.length === 0) return null;

  return (
    <section className="glass animate-fade-up mt-10 rounded-3xl p-6">
      <div className="mb-4 flex items-center gap-2">
        <History className="h-5 w-5 text-brand-300" />
        <h3 className="text-base font-semibold text-white">Previous analyses</h3>
        <span className="ml-1 rounded-full bg-white/10 px-2 py-0.5 text-xs text-slate-300">
          {items.length}
        </span>
      </div>

      <ul className="divide-y divide-white/5">
        {items.map((item) => (
          <li key={item.id} className="flex flex-wrap items-center gap-3 py-3">
            <FileText className="h-5 w-5 shrink-0 text-slate-400" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-white">{item.filename}</p>
              <p className="text-xs text-slate-400">{formatDate(item.createdAt)}</p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span
                className="rounded-full px-2 py-1 font-semibold"
                style={{
                  color: scoreColor(item.overallScore),
                  backgroundColor: 'rgba(255,255,255,0.06)',
                }}
              >
                Overall {item.overallScore}
              </span>
              <span
                className="hidden rounded-full px-2 py-1 font-semibold sm:inline"
                style={{
                  color: scoreColor(item.atsScore),
                  backgroundColor: 'rgba(255,255,255,0.06)',
                }}
              >
                ATS {item.atsScore}
              </span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                title="View analysis"
                aria-label={`View analysis of ${item.filename}`}
                onClick={() => onView(item.id)}
                className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <Eye className="h-4 w-4" />
              </button>
              {item.hasFile && (
                <a
                  href={resumeFileUrl(item.id)}
                  title="Download original file"
                  aria-label={`Download ${item.filename}`}
                  className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  <Download className="h-4 w-4" />
                </a>
              )}
              <button
                type="button"
                title="Delete"
                aria-label={`Delete ${item.filename}`}
                onClick={() => onDelete(item.id)}
                className="rounded-lg p-2 text-slate-300 transition hover:bg-rose-500/20 hover:text-rose-300"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

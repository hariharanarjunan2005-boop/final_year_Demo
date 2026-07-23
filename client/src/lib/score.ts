export type ScoreTone = 'excellent' | 'good' | 'fair' | 'poor';

/** Map a 0-100 score to a qualitative tone bucket. */
export function scoreTone(score: number): ScoreTone {
  const s = Math.max(0, Math.min(100, score));
  if (s >= 85) return 'excellent';
  if (s >= 70) return 'good';
  if (s >= 50) return 'fair';
  return 'poor';
}

/** Human-friendly label for a score. */
export function scoreLabel(score: number): string {
  switch (scoreTone(score)) {
    case 'excellent':
      return 'Excellent';
    case 'good':
      return 'Good';
    case 'fair':
      return 'Needs work';
    default:
      return 'At risk';
  }
}

/** Tailwind text/stroke color token for a score tone. */
export function scoreColor(score: number): string {
  switch (scoreTone(score)) {
    case 'excellent':
      return '#34d399';
    case 'good':
      return '#818cf8';
    case 'fair':
      return '#fbbf24';
    default:
      return '#f87171';
  }
}

/** Clamp a value into 0-100 for safe rendering of progress arcs/bars. */
export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

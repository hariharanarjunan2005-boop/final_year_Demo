import { describe, it, expect } from 'vitest';
import { scoreTone, scoreLabel, scoreColor, clampPercent } from './score';

describe('scoreTone', () => {
  it('buckets scores by threshold', () => {
    expect(scoreTone(95)).toBe('excellent');
    expect(scoreTone(85)).toBe('excellent');
    expect(scoreTone(70)).toBe('good');
    expect(scoreTone(50)).toBe('fair');
    expect(scoreTone(10)).toBe('poor');
  });

  it('clamps out-of-range input', () => {
    expect(scoreTone(1000)).toBe('excellent');
    expect(scoreTone(-50)).toBe('poor');
  });
});

describe('scoreLabel', () => {
  it('returns a human label per tone', () => {
    expect(scoreLabel(90)).toBe('Excellent');
    expect(scoreLabel(72)).toBe('Good');
    expect(scoreLabel(55)).toBe('Needs work');
    expect(scoreLabel(20)).toBe('At risk');
  });
});

describe('scoreColor', () => {
  it('maps each tone to a distinct color', () => {
    const colors = new Set([
      scoreColor(90),
      scoreColor(72),
      scoreColor(55),
      scoreColor(20),
    ]);
    expect(colors.size).toBe(4);
  });
});

describe('clampPercent', () => {
  it('clamps and guards non-finite values', () => {
    expect(clampPercent(120)).toBe(100);
    expect(clampPercent(-5)).toBe(0);
    expect(clampPercent(42)).toBe(42);
    expect(clampPercent(NaN)).toBe(0);
  });
});

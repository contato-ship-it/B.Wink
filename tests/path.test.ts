import { describe, it, expect } from 'vitest';
import { GamePath } from '@/systems/PathSystem';

describe('GamePath', () => {
  it('computes total length from waypoints', () => {
    const p = new GamePath([
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 100 },
    ]);
    expect(p.totalLength).toBe(200);
  });

  it('interpolates start, middle, and end', () => {
    const p = new GamePath([
      { x: 0, y: 0 },
      { x: 100, y: 0 },
    ]);
    expect(p.getPointAt(0).x).toBe(0);
    expect(p.getPointAt(0.5).x).toBe(50);
    expect(p.getPointAt(1).x).toBe(100);
  });

  it('throws on too few waypoints', () => {
    expect(() => new GamePath([{ x: 0, y: 0 }])).toThrow();
  });
});

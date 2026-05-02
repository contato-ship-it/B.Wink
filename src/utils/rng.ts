// Mulberry32 — RNG seedável determinístico, suficiente pra gameplay.
export function createRng(seed: number) {
  let s = seed >>> 0;
  return {
    next(): number {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    int(min: number, maxExclusive: number): number {
      return Math.floor(this.next() * (maxExclusive - min)) + min;
    },
    pick<T>(arr: readonly T[]): T {
      return arr[this.int(0, arr.length)];
    },
    chance(p: number): boolean {
      return this.next() < p;
    },
  };
}

export type Rng = ReturnType<typeof createRng>;

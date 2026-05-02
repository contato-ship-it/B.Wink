export interface SpawnEvent {
  delay: number; // seconds from wave start
  monsterId: string;
  count: number;
  spacing: number; // seconds between each in this group
}

export interface WaveDef {
  spawns: SpawnEvent[];
}

export interface WaveSet {
  id: string;
  name: string;
  waves: WaveDef[];
}

export const WAVE_SETS: Record<string, WaveSet> = {
  day1_tutorial: {
    id: 'day1_tutorial',
    name: 'Dia 1 — Muralha do Vilarejo',
    waves: [
      {
        spawns: [{ delay: 1, monsterId: 'goblin', count: 8, spacing: 1.0 }],
      },
    ],
  },
  day2_recruit: {
    id: 'day2_recruit',
    name: 'Dia 2 — Primeiro Recruta',
    waves: [
      { spawns: [{ delay: 1, monsterId: 'goblin', count: 10, spacing: 0.8 }] },
      {
        spawns: [
          { delay: 1, monsterId: 'goblin', count: 6, spacing: 0.6 },
          { delay: 6, monsterId: 'orc', count: 2, spacing: 2.0 },
        ],
      },
    ],
  },
  day5_boss: {
    id: 'day5_boss',
    name: 'Dia 5 — Boss Beholder',
    waves: [
      { spawns: [{ delay: 1, monsterId: 'orc', count: 6, spacing: 0.8 }] },
      {
        spawns: [
          { delay: 1, monsterId: 'goblin', count: 12, spacing: 0.4 },
          { delay: 8, monsterId: 'beholder', count: 1, spacing: 0 },
        ],
      },
    ],
  },
};

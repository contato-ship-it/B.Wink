import { create } from 'zustand';

export type RunPhase = 'prep' | 'defending' | 'victory' | 'defeat';

export interface RunState {
  phase: RunPhase;
  hqHp: number;
  hqMaxHp: number;
  waveIndex: number;
  totalWaves: number;
  monstersAlive: number;
  startWave: () => void;
  damageHQ: (amount: number) => void;
  setHQ: (hp: number, max: number) => void;
  setWaveProgress: (waveIndex: number, totalWaves: number, monstersAlive: number) => void;
  completeDefense: () => void;
  fail: () => void;
  reset: () => void;
}

const INITIAL = {
  phase: 'prep' as RunPhase,
  hqHp: 100,
  hqMaxHp: 100,
  waveIndex: 0,
  totalWaves: 0,
  monstersAlive: 0,
};

export const useRunStore = create<RunState>((set) => ({
  ...INITIAL,
  startWave: () => set({ phase: 'defending' }),
  damageHQ: (amount) =>
    set((s) => {
      const hp = Math.max(0, s.hqHp - amount);
      return { hqHp: hp, phase: hp <= 0 ? 'defeat' : s.phase };
    }),
  setHQ: (hp, max) => set({ hqHp: hp, hqMaxHp: max }),
  setWaveProgress: (waveIndex, totalWaves, monstersAlive) =>
    set({ waveIndex, totalWaves, monstersAlive }),
  completeDefense: () => set({ phase: 'victory' }),
  fail: () => set({ phase: 'defeat' }),
  reset: () => set({ ...INITIAL }),
}));

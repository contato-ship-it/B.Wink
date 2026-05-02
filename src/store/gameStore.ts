import { create } from 'zustand';

export interface GameState {
  day: number;
  fame: number;
  gold: number;
  mana: number;
  materials: number;
  victory: boolean;
  setDay: (day: number) => void;
  addResource: (kind: 'gold' | 'mana' | 'materials' | 'fame', amount: number) => void;
  spendResource: (kind: 'gold' | 'mana' | 'materials', amount: number) => boolean;
  reset: () => void;
}

const INITIAL = {
  day: 1,
  fame: 0,
  gold: 100,
  mana: 30,
  materials: 5,
  victory: false,
};

export const useGameStore = create<GameState>((set, get) => ({
  ...INITIAL,
  setDay: (day) => set({ day }),
  addResource: (kind, amount) =>
    set((s) => ({ [kind]: Math.max(0, s[kind] + amount) }) as Partial<GameState>),
  spendResource: (kind, amount) => {
    const current = get()[kind];
    if (current < amount) return false;
    set({ [kind]: current - amount } as Partial<GameState>);
    return true;
  },
  reset: () => set({ ...INITIAL }),
}));

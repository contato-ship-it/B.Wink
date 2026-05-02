import { create } from 'zustand';

export interface PlacedTower {
  id: string;
  defId: string;
  tileX: number;
  tileY: number;
  level: number;
}

export interface KingdomState {
  towers: PlacedTower[];
  selectedTowerDefId: string | null;
  selectTowerToBuild: (defId: string | null) => void;
  placeTower: (tower: PlacedTower) => void;
  upgradeTower: (id: string) => void;
  removeTower: (id: string) => void;
  reset: () => void;
}

export const useKingdomStore = create<KingdomState>((set) => ({
  towers: [],
  selectedTowerDefId: null,
  selectTowerToBuild: (defId) => set({ selectedTowerDefId: defId }),
  placeTower: (tower) => set((s) => ({ towers: [...s.towers, tower] })),
  upgradeTower: (id) =>
    set((s) => ({
      towers: s.towers.map((t) => (t.id === id ? { ...t, level: t.level + 1 } : t)),
    })),
  removeTower: (id) => set((s) => ({ towers: s.towers.filter((t) => t.id !== id) })),
  reset: () => set({ towers: [], selectedTowerDefId: null }),
}));

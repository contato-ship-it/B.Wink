export interface TowerDef {
  id: string;
  name: string;
  cost: number;
  damage: number;
  range: number;
  fireRate: number; // shots per second
  projectileSpeed: number;
  color: number;
  description: string;
}

export const TOWERS: Record<string, TowerDef> = {
  archer: {
    id: 'archer',
    name: 'Torre dos Arqueiros',
    cost: 50,
    damage: 12,
    range: 180,
    fireRate: 1.5,
    projectileSpeed: 540,
    color: 0xa8d27a,
    description: 'Tiros rápidos contra alvos simples.',
  },
  mage: {
    id: 'mage',
    name: 'Torre Arcana',
    cost: 90,
    damage: 28,
    range: 150,
    fireRate: 0.7,
    projectileSpeed: 360,
    color: 0x8a6cff,
    description: 'Dano alto, recarga lenta.',
  },
  cannon: {
    id: 'cannon',
    name: 'Bombarda',
    cost: 120,
    damage: 45,
    range: 130,
    fireRate: 0.4,
    projectileSpeed: 280,
    color: 0xc97a3c,
    description: 'Esmaga grupos com explosões.',
  },
};

export const TOWER_LIST: TowerDef[] = Object.values(TOWERS);

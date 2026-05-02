export interface MonsterDef {
  id: string;
  name: string;
  hp: number;
  speed: number; // pixels/second
  reward: number; // gold on kill
  damage: number; // dano ao HQ
  color: number;
  size: number;
}

export const MONSTERS: Record<string, MonsterDef> = {
  goblin: {
    id: 'goblin',
    name: 'Goblin Servo',
    hp: 30,
    speed: 80,
    reward: 6,
    damage: 5,
    color: 0x6ab04a,
    size: 16,
  },
  orc: {
    id: 'orc',
    name: 'Orc Brutamonte',
    hp: 90,
    speed: 60,
    reward: 14,
    damage: 12,
    color: 0xb53737,
    size: 22,
  },
  beholder: {
    id: 'beholder',
    name: 'Beholder Fragmentado',
    hp: 800,
    speed: 40,
    reward: 200,
    damage: 40,
    color: 0xd96cff,
    size: 36,
  },
};

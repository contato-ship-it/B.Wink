export const TILE_SIZE = 32;

export const SCENE_KEYS = {
  Boot: 'Boot',
  Preload: 'Preload',
  MainMenu: 'MainMenu',
  Kingdom: 'Kingdom',
  Defense: 'Defense',
  Dungeon: 'Dungeon',
  HUD: 'HUD',
  Narrative: 'Narrative',
  GameOver: 'GameOver',
  Victory: 'Victory',
} as const;

export type SceneKey = (typeof SCENE_KEYS)[keyof typeof SCENE_KEYS];

export const DEPTHS = {
  ground: 0,
  decor: 10,
  shadow: 20,
  pathPreview: 30,
  buildings: 40,
  monsters: 50,
  heroes: 55,
  towers: 60,
  projectiles: 70,
  effects: 80,
  ui: 100,
} as const;

export const EVENTS = {
  WaveSpawn: 'wave:spawn',
  WaveStart: 'wave:start',
  WaveComplete: 'wave:complete',
  WaveAllClear: 'wave:allClear',
  HQDamaged: 'hq:damaged',
  HQDestroyed: 'hq:destroyed',
  MonsterKilled: 'monster:killed',
  ResourceChanged: 'resource:changed',
  TowerPlaced: 'tower:placed',
  DayStart: 'day:start',
  DayComplete: 'day:complete',
} as const;

export const COLORS = {
  ink: 0x0b0d12,
  gold: 0xf5c84a,
  goldDark: 0xe0a82e,
  blood: 0xc0392b,
  steel: 0x6b7280,
} as const;

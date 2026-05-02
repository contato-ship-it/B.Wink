import Phaser from 'phaser';
import { SCENE_KEYS, EVENTS, TILE_SIZE, DEPTHS, COLORS } from '@/config/constants';
import { BASE_WIDTH, BASE_HEIGHT } from '@/config/gameConfig';
import { PathSystem, GamePath, Waypoint } from '@/systems/PathSystem';
import { TargetingSystem } from '@/systems/TargetingSystem';
import { WaveManager } from '@/systems/WaveManager';
import { Tower } from '@/entities/Tower';
import { eventBus } from '@/systems/EventSystem';
import { useGameStore } from '@/store/gameStore';
import { useRunStore } from '@/store/runStore';
import { useKingdomStore } from '@/store/kingdomStore';
import { TOWERS, TowerDef } from '@/data/towers';
import { WAVE_SETS } from '@/data/waves';

interface DefenseSceneInit {
  mapKey: string;
  waveSetId: string;
}

const GRID_W = 24;
const GRID_H = 16;
const ORIGIN_X = (BASE_WIDTH - GRID_W * TILE_SIZE) / 2;
const ORIGIN_Y = (BASE_HEIGHT - GRID_H * TILE_SIZE) / 2 - 30;

export class DefenseScene extends Phaser.Scene {
  private targeting!: TargetingSystem;
  private waves!: WaveManager;
  private monsterGroup!: Phaser.GameObjects.Group;
  private towerGroup!: Phaser.GameObjects.Group;
  projectileGroup!: Phaser.GameObjects.Group;
  private path!: GamePath;
  private buildableTiles = new Set<string>();
  private buildPreview?: Phaser.GameObjects.Container;
  private hqDamageHandler?: (p: { amount: number }) => void;
  private monsterKilledHandler?: (p: { def: { reward: number } }) => void;
  private waveAllClearHandler?: () => void;

  constructor() {
    super(SCENE_KEYS.Defense);
  }

  create(data: DefenseSceneInit) {
    this.cameras.main.setBackgroundColor('#0b0d12');

    useRunStore.getState().reset();
    useRunStore.getState().setHQ(100, 100);
    useRunStore.getState().startWave();
    useKingdomStore.getState().selectTowerToBuild(null);

    this.monsterGroup = this.add.group({ runChildUpdate: true });
    this.towerGroup = this.add.group({ runChildUpdate: true });
    this.projectileGroup = this.add.group({ runChildUpdate: true });

    this.drawGrid();
    this.path = this.makeDemoPath(data.mapKey);
    this.path.draw(this, 0x55432d, DEPTHS.ground + 1);
    this.markPathTilesUnbuildable();
    this.drawHQ();

    this.targeting = new TargetingSystem();
    this.waves = new WaveManager(this, this.path, data.waveSetId, this.targeting, this.monsterGroup);

    this.scene.launch(SCENE_KEYS.HUD, {
      mode: 'defense',
      title: WAVE_SETS[data.waveSetId]?.name ?? 'Defesa',
    });

    this.bindEvents();
    this.bindInput();

    this.waves.start();
  }

  private bindEvents() {
    this.hqDamageHandler = ({ amount }: { amount: number }) => {
      useRunStore.getState().damageHQ(amount);
      this.cameras.main.shake(150, 0.004);
      if (useRunStore.getState().hqHp <= 0) this.handleDefeat();
    };
    this.monsterKilledHandler = ({ def }: { def: { reward: number } }) => {
      useGameStore.getState().addResource('gold', def.reward);
    };
    this.waveAllClearHandler = () => this.handleVictory();

    eventBus.on(EVENTS.HQDamaged, this.hqDamageHandler);
    eventBus.on(EVENTS.MonsterKilled, this.monsterKilledHandler);
    eventBus.on(EVENTS.WaveAllClear, this.waveAllClearHandler);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.hqDamageHandler) eventBus.off(EVENTS.HQDamaged, this.hqDamageHandler);
      if (this.monsterKilledHandler) eventBus.off(EVENTS.MonsterKilled, this.monsterKilledHandler);
      if (this.waveAllClearHandler) eventBus.off(EVENTS.WaveAllClear, this.waveAllClearHandler);
    });
  }

  private bindInput() {
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      const tile = this.tileFromPointer(p);
      if (!tile) {
        this.buildPreview?.setVisible(false);
        return;
      }
      const defId = useKingdomStore.getState().selectedTowerDefId;
      if (!defId) {
        this.buildPreview?.setVisible(false);
        return;
      }
      const def = TOWERS[defId];
      if (!def) return;
      const ok = this.canBuild(tile.tx, tile.ty);
      this.showBuildPreview(tile.wx, tile.wy, def, ok);
    });

    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      const defId = useKingdomStore.getState().selectedTowerDefId;
      if (!defId) return;
      const tile = this.tileFromPointer(p);
      if (!tile) return;
      const def = TOWERS[defId];
      if (!def) return;
      if (!this.canBuild(tile.tx, tile.ty)) return;
      const game = useGameStore.getState();
      if (game.gold < def.cost) return;
      if (!game.spendResource('gold', def.cost)) return;
      this.placeTower(def, tile.tx, tile.ty);
    });
  }

  private placeTower(def: TowerDef, tx: number, ty: number) {
    const wx = ORIGIN_X + tx * TILE_SIZE + TILE_SIZE / 2;
    const wy = ORIGIN_Y + ty * TILE_SIZE + TILE_SIZE / 2;
    const tower = new Tower(this, wx, wy, def, this.targeting, this.projectileGroup);
    this.towerGroup.add(tower);
    this.buildableTiles.delete(`${tx},${ty}`);
    useKingdomStore.getState().placeTower({
      id: `t${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      defId: def.id,
      tileX: tx,
      tileY: ty,
      level: 1,
    });
    eventBus.emit(EVENTS.TowerPlaced, { def });
  }

  private tileFromPointer(p: Phaser.Input.Pointer) {
    const x = p.worldX - ORIGIN_X;
    const y = p.worldY - ORIGIN_Y;
    if (x < 0 || y < 0) return null;
    const tx = Math.floor(x / TILE_SIZE);
    const ty = Math.floor(y / TILE_SIZE);
    if (tx < 0 || ty < 0 || tx >= GRID_W || ty >= GRID_H) return null;
    return {
      tx,
      ty,
      wx: ORIGIN_X + tx * TILE_SIZE + TILE_SIZE / 2,
      wy: ORIGIN_Y + ty * TILE_SIZE + TILE_SIZE / 2,
    };
  }

  private canBuild(tx: number, ty: number) {
    return this.buildableTiles.has(`${tx},${ty}`);
  }

  private showBuildPreview(x: number, y: number, def: TowerDef, ok: boolean) {
    if (!this.buildPreview) {
      this.buildPreview = this.add.container(0, 0).setDepth(DEPTHS.pathPreview);
      const ring = this.add.circle(0, 0, def.range, def.color, 0.1);
      ring.setStrokeStyle(2, def.color, 0.7);
      const ghost = this.add.image(0, 0, `px-tower-${def.id}`).setAlpha(0.7);
      this.buildPreview.add(ring);
      this.buildPreview.add(ghost);
    }
    this.buildPreview.setVisible(true).setPosition(x, y);
    const items = this.buildPreview.list as Phaser.GameObjects.GameObject[];
    const ring = items[0] as Phaser.GameObjects.Arc;
    const ghost = items[1] as Phaser.GameObjects.Image;
    ring.setRadius(def.range);
    ring.setStrokeStyle(2, ok ? def.color : COLORS.blood, 0.8);
    ring.setFillStyle(ok ? def.color : COLORS.blood, 0.12);
    ghost.setAlpha(ok ? 0.85 : 0.35);
  }

  private drawGrid() {
    for (let ty = 0; ty < GRID_H; ty++) {
      for (let tx = 0; tx < GRID_W; tx++) {
        const x = ORIGIN_X + tx * TILE_SIZE + TILE_SIZE / 2;
        const y = ORIGIN_Y + ty * TILE_SIZE + TILE_SIZE / 2;
        this.add.image(x, y, 'px-tile-grass').setDepth(DEPTHS.ground);
        this.buildableTiles.add(`${tx},${ty}`);
      }
    }
  }

  private markPathTilesUnbuildable() {
    const samples = 200;
    for (let i = 0; i <= samples; i++) {
      const p = this.path.getPointAt(i / samples);
      const tx = Math.floor((p.x - ORIGIN_X) / TILE_SIZE);
      const ty = Math.floor((p.y - ORIGIN_Y) / TILE_SIZE);
      this.buildableTiles.delete(`${tx},${ty}`);
    }
  }

  private drawHQ() {
    const last = this.path.points[this.path.points.length - 1];
    const hq = this.add.image(last.x + 30, last.y, 'px-hq').setDepth(DEPTHS.buildings);
    this.add
      .text(hq.x, hq.y - 44, 'HQ', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#f5c84a',
      })
      .setOrigin(0.5);
  }

  private makeDemoPath(_mapKey: string): GamePath {
    const tile = (tx: number, ty: number): Waypoint => ({
      x: ORIGIN_X + tx * TILE_SIZE + TILE_SIZE / 2,
      y: ORIGIN_Y + ty * TILE_SIZE + TILE_SIZE / 2,
    });
    return PathSystem.fromWaypoints([
      tile(0, 2),
      tile(6, 2),
      tile(6, 8),
      tile(14, 8),
      tile(14, 4),
      tile(20, 4),
      tile(20, 12),
      tile(GRID_W - 2, 12),
    ]);
  }

  update(_time: number, deltaMs: number) {
    if (useRunStore.getState().phase === 'defeat') return;
    this.waves.update(deltaMs);
  }

  private handleVictory() {
    useGameStore.getState().addResource('fame', 5);
    this.scene.stop(SCENE_KEYS.HUD);
    this.scene.start(SCENE_KEYS.Victory, {
      day: useGameStore.getState().day,
    });
  }

  private handleDefeat() {
    this.scene.stop(SCENE_KEYS.HUD);
    this.scene.start(SCENE_KEYS.GameOver, {});
  }
}

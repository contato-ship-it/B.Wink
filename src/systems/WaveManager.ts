import Phaser from 'phaser';
import { GamePath } from '@/systems/PathSystem';
import { Monster } from '@/entities/Monster';
import { MONSTERS } from '@/data/monsters';
import { WAVE_SETS, WaveSet } from '@/data/waves';
import { TargetingSystem } from '@/systems/TargetingSystem';
import { eventBus } from '@/systems/EventSystem';
import { EVENTS } from '@/config/constants';
import { useRunStore } from '@/store/runStore';

type WaveState = 'idle' | 'spawning' | 'waitingClear' | 'breakBetweenWaves' | 'allClear';

const BREAK_BETWEEN_WAVES = 4; // segundos

export class WaveManager {
  private scene: Phaser.Scene;
  private path: GamePath;
  private waveSet: WaveSet;
  private targeting: TargetingSystem;
  private monsterGroup: Phaser.GameObjects.Group;
  private state: WaveState = 'idle';
  private waveIndex = 0;
  private timeInState = 0;
  private spawnQueue: Array<{ at: number; monsterId: string }> = [];
  private elapsedInWave = 0;

  constructor(
    scene: Phaser.Scene,
    path: GamePath,
    waveSetId: string,
    targeting: TargetingSystem,
    monsterGroup: Phaser.GameObjects.Group,
  ) {
    this.scene = scene;
    this.path = path;
    const set = WAVE_SETS[waveSetId];
    if (!set) throw new Error(`Wave set "${waveSetId}" not found`);
    this.waveSet = set;
    this.targeting = targeting;
    this.monsterGroup = monsterGroup;
  }

  start() {
    this.waveIndex = 0;
    this.beginWave();
  }

  get isComplete() {
    return this.state === 'allClear';
  }

  get aliveCount(): number {
    return this.targeting.aliveCount;
  }

  private beginWave() {
    const wave = this.waveSet.waves[this.waveIndex];
    this.spawnQueue = [];
    for (const group of wave.spawns) {
      for (let i = 0; i < group.count; i++) {
        this.spawnQueue.push({
          at: group.delay + i * group.spacing,
          monsterId: group.monsterId,
        });
      }
    }
    this.spawnQueue.sort((a, b) => a.at - b.at);
    this.elapsedInWave = 0;
    this.state = 'spawning';
    eventBus.emit(EVENTS.WaveStart, { waveIndex: this.waveIndex });
    this.publishProgress();
  }

  update(deltaMs: number) {
    const dt = deltaMs / 1000;
    this.timeInState += dt;
    this.elapsedInWave += dt;

    if (this.state === 'spawning') {
      while (this.spawnQueue.length > 0 && this.spawnQueue[0].at <= this.elapsedInWave) {
        const ev = this.spawnQueue.shift()!;
        this.spawn(ev.monsterId);
      }
      if (this.spawnQueue.length === 0) {
        this.state = 'waitingClear';
        this.timeInState = 0;
      }
    }

    if (this.state === 'waitingClear' && this.targeting.aliveCount === 0) {
      eventBus.emit(EVENTS.WaveComplete, { waveIndex: this.waveIndex });
      const next = this.waveIndex + 1;
      if (next >= this.waveSet.waves.length) {
        this.state = 'allClear';
        eventBus.emit(EVENTS.WaveAllClear, {});
      } else {
        this.waveIndex = next;
        this.state = 'breakBetweenWaves';
        this.timeInState = 0;
      }
    }

    if (this.state === 'breakBetweenWaves' && this.timeInState >= BREAK_BETWEEN_WAVES) {
      this.beginWave();
    }

    this.publishProgress();
  }

  private spawn(monsterId: string) {
    const def = MONSTERS[monsterId];
    if (!def) return;
    const m = new Monster(this.scene, def, this.path);
    this.monsterGroup.add(m);
    this.targeting.register(m);
    eventBus.emit(EVENTS.WaveSpawn, { def });
  }

  private publishProgress() {
    useRunStore
      .getState()
      .setWaveProgress(
        this.waveIndex,
        this.waveSet.waves.length,
        this.targeting.aliveCount,
      );
  }
}

import Phaser from 'phaser';
import { GamePath } from '@/systems/PathSystem';
import { MonsterDef } from '@/data/monsters';
import { DEPTHS, EVENTS } from '@/config/constants';
import { eventBus } from '@/systems/EventSystem';

export class Monster extends Phaser.GameObjects.Container {
  readonly def: MonsterDef;
  hp: number;
  maxHp: number;
  alive = true;
  pathT = 0;
  private path: GamePath;
  private pos = new Phaser.Math.Vector2();
  private sprite: Phaser.GameObjects.Image;
  private hpBar: Phaser.GameObjects.Rectangle;
  private hpBarBg: Phaser.GameObjects.Rectangle;

  constructor(scene: Phaser.Scene, def: MonsterDef, path: GamePath) {
    super(scene, 0, 0);
    this.def = def;
    this.path = path;
    this.hp = def.hp;
    this.maxHp = def.hp;

    const textureKey = `px-monster-${def.id}`;
    const tex = scene.textures.exists(textureKey) ? textureKey : 'px-monster-goblin';
    this.sprite = scene.add.image(0, 0, tex);
    this.add(this.sprite);

    const barW = Math.max(20, def.size * 2);
    this.hpBarBg = scene.add.rectangle(0, -def.size - 6, barW, 4, 0x000000, 0.6);
    this.hpBar = scene.add.rectangle(-barW / 2, -def.size - 6, barW, 3, 0xff5252).setOrigin(0, 0.5);
    this.add(this.hpBarBg);
    this.add(this.hpBar);

    this.setDepth(DEPTHS.monsters);
    scene.add.existing(this);

    const start = path.getPointAt(0);
    this.setPosition(start.x, start.y);
  }

  update(_time: number, deltaMs: number) {
    if (!this.alive) return;
    const dt = deltaMs / 1000;
    const advance = (this.def.speed * dt) / this.path.totalLength;
    this.pathT += advance;
    if (this.pathT >= 1) {
      this.reachGoal();
      return;
    }
    this.path.getPointAt(this.pathT, this.pos);
    this.setPosition(this.pos.x, this.pos.y);
  }

  damage(amount: number) {
    if (!this.alive) return;
    this.hp = Math.max(0, this.hp - amount);
    const ratio = this.hp / this.maxHp;
    this.hpBar.width = Math.max(0, this.hpBarBg.width * ratio);
    if (this.hp <= 0) this.kill();
    else this.flash();
  }

  private flash() {
    this.scene.tweens.add({
      targets: this.sprite,
      alpha: 0.4,
      duration: 60,
      yoyo: true,
    });
  }

  private kill() {
    this.alive = false;
    eventBus.emit(EVENTS.MonsterKilled, { def: this.def, x: this.x, y: this.y });
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scale: 0.5,
      duration: 180,
      onComplete: () => this.destroy(),
    });
  }

  private reachGoal() {
    if (!this.alive) return;
    this.alive = false;
    eventBus.emit(EVENTS.HQDamaged, { amount: this.def.damage, source: this.def });
    this.destroy();
  }
}

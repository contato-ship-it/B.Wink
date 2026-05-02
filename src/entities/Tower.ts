import Phaser from 'phaser';
import { TowerDef } from '@/data/towers';
import { TargetingSystem } from '@/systems/TargetingSystem';
import { Projectile } from '@/entities/Projectile';
import { DEPTHS } from '@/config/constants';

export class Tower extends Phaser.GameObjects.Container {
  readonly def: TowerDef;
  level = 1;
  private cooldown = 0;
  private targeting: TargetingSystem;
  private projectileGroup: Phaser.GameObjects.Group;
  private rangeRing?: Phaser.GameObjects.Arc;
  private sprite: Phaser.GameObjects.Image;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    def: TowerDef,
    targeting: TargetingSystem,
    projectileGroup: Phaser.GameObjects.Group,
  ) {
    super(scene, x, y);
    this.def = def;
    this.targeting = targeting;
    this.projectileGroup = projectileGroup;

    const baseTex = scene.textures.exists(`px-tower-${def.id}`)
      ? `px-tower-${def.id}`
      : 'px-tower-archer';
    const base = scene.add.image(0, 4, 'px-tile-build').setScale(0.7).setAlpha(0.6);
    this.sprite = scene.add.image(0, -2, baseTex);
    this.add(base);
    this.add(this.sprite);

    this.setDepth(DEPTHS.towers);
    this.setSize(32, 32);
    this.setInteractive(new Phaser.Geom.Rectangle(-16, -16, 32, 32), Phaser.Geom.Rectangle.Contains);
    this.on('pointerover', () => this.showRange(true));
    this.on('pointerout', () => this.showRange(false));

    scene.add.existing(this);
  }

  get effectiveDamage() {
    return this.def.damage * (1 + 0.4 * (this.level - 1));
  }

  get effectiveRange() {
    return this.def.range * (1 + 0.08 * (this.level - 1));
  }

  update(_time: number, deltaMs: number) {
    const dt = deltaMs / 1000;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.cooldown > 0) return;

    const target = this.targeting.pick(this.x, this.y, this.effectiveRange, 'first');
    if (!target) return;
    this.fire(target);
    this.cooldown = 1 / this.def.fireRate;
  }

  private fire(target: import('@/entities/Monster').Monster) {
    const p = new Projectile(
      this.scene,
      this.x,
      this.y - 2,
      target,
      this.def.projectileSpeed,
      this.effectiveDamage,
      this.def.color,
    );
    this.projectileGroup.add(p);
    this.scene.tweens.add({
      targets: this.sprite,
      scale: 0.85,
      yoyo: true,
      duration: 80,
    });
  }

  private showRange(show: boolean) {
    if (show) {
      this.rangeRing?.destroy();
      this.rangeRing = this.scene.add
        .circle(this.x, this.y, this.effectiveRange, this.def.color, 0.12)
        .setStrokeStyle(2, this.def.color, 0.6)
        .setDepth(DEPTHS.pathPreview);
    } else {
      this.rangeRing?.destroy();
      this.rangeRing = undefined;
    }
  }
}

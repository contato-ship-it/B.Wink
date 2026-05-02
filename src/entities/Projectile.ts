import Phaser from 'phaser';
import { Monster } from '@/entities/Monster';
import { DEPTHS } from '@/config/constants';

export class Projectile extends Phaser.GameObjects.Image {
  alive = true;
  private speed: number;
  private damage: number;
  private target: Monster;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    target: Monster,
    speed: number,
    damage: number,
    color: number,
  ) {
    super(scene, x, y, 'px-projectile');
    this.speed = speed;
    this.damage = damage;
    this.target = target;
    this.setTint(color);
    this.setDepth(DEPTHS.projectiles);
    scene.add.existing(this);
  }

  update(_time: number, deltaMs: number) {
    if (!this.alive) return;
    if (!this.target || !this.target.active || !this.target.alive) {
      this.destroy();
      this.alive = false;
      return;
    }
    const dt = deltaMs / 1000;
    const dx = this.target.x - this.x;
    const dy = this.target.y - this.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const step = this.speed * dt;
    if (dist <= step + 4) {
      this.target.damage(this.damage);
      this.destroy();
      this.alive = false;
      return;
    }
    this.x += (dx / dist) * step;
    this.y += (dy / dist) * step;
  }
}

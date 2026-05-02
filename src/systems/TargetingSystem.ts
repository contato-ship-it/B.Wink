import { Monster } from '@/entities/Monster';
import { distanceSq } from '@/utils/math';

export type TargetStrategy = 'first' | 'closest' | 'strongest';

export class TargetingSystem {
  private monsters = new Set<Monster>();

  register(m: Monster) {
    this.monsters.add(m);
    m.once(Phaser.GameObjects.Events.DESTROY, () => this.monsters.delete(m));
  }

  unregister(m: Monster) {
    this.monsters.delete(m);
  }

  get all(): readonly Monster[] {
    return Array.from(this.monsters);
  }

  get aliveCount(): number {
    let c = 0;
    for (const m of this.monsters) if (m.alive) c++;
    return c;
  }

  pick(
    fromX: number,
    fromY: number,
    range: number,
    strategy: TargetStrategy = 'first',
  ): Monster | null {
    const rangeSq = range * range;
    let best: Monster | null = null;
    let bestMetric = strategy === 'closest' ? Infinity : -Infinity;
    for (const m of this.monsters) {
      if (!m.alive) continue;
      const dSq = distanceSq(fromX, fromY, m.x, m.y);
      if (dSq > rangeSq) continue;
      switch (strategy) {
        case 'first': {
          const metric = m.pathT;
          if (metric > bestMetric) {
            best = m;
            bestMetric = metric;
          }
          break;
        }
        case 'closest': {
          if (dSq < bestMetric) {
            best = m;
            bestMetric = dSq;
          }
          break;
        }
        case 'strongest': {
          if (m.hp > bestMetric) {
            best = m;
            bestMetric = m.hp;
          }
          break;
        }
      }
    }
    return best;
  }
}

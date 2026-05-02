import type Phaser from 'phaser';
import { clamp } from '@/utils/math';

export interface Waypoint {
  x: number;
  y: number;
}

export class GamePath {
  readonly points: Waypoint[];
  readonly totalLength: number;
  private readonly segLengths: number[];

  constructor(points: Waypoint[]) {
    if (points.length < 2) throw new Error('Path needs at least 2 waypoints');
    this.points = points;
    this.segLengths = [];
    let total = 0;
    for (let i = 0; i < points.length - 1; i++) {
      const dx = points[i + 1].x - points[i].x;
      const dy = points[i + 1].y - points[i].y;
      const len = Math.sqrt(dx * dx + dy * dy);
      this.segLengths.push(len);
      total += len;
    }
    this.totalLength = total;
  }

  getPointAt(t: number, out: Waypoint = { x: 0, y: 0 }): Waypoint {
    const target = clamp(t, 0, 1) * this.totalLength;
    let acc = 0;
    for (let i = 0; i < this.segLengths.length; i++) {
      const segLen = this.segLengths[i];
      if (acc + segLen >= target || i === this.segLengths.length - 1) {
        const local = segLen === 0 ? 0 : (target - acc) / segLen;
        const a = this.points[i];
        const b = this.points[i + 1];
        out.x = a.x + (b.x - a.x) * local;
        out.y = a.y + (b.y - a.y) * local;
        return out;
      }
      acc += segLen;
    }
    out.x = this.points[this.points.length - 1].x;
    out.y = this.points[this.points.length - 1].y;
    return out;
  }

  draw(scene: Phaser.Scene, color = 0x55432d, depth = 0) {
    const g = scene.add.graphics({ x: 0, y: 0 }).setDepth(depth);
    g.lineStyle(28, color, 0.85);
    g.beginPath();
    g.moveTo(this.points[0].x, this.points[0].y);
    for (let i = 1; i < this.points.length; i++) {
      g.lineTo(this.points[i].x, this.points[i].y);
    }
    g.strokePath();
    return g;
  }
}

export const PathSystem = {
  fromWaypoints(points: Waypoint[]) {
    return new GamePath(points);
  },
  fromTiledObject(map: Phaser.Tilemaps.Tilemap, objectName: string): GamePath {
    const obj = map.findObject('Path', (o) => o.name === objectName);
    if (!obj || !('polyline' in obj) || !obj.polyline) {
      throw new Error(`Path object "${objectName}" not found in tilemap`);
    }
    const ox = obj.x ?? 0;
    const oy = obj.y ?? 0;
    const points = obj.polyline.map((p) => ({ x: ox + p.x, y: oy + p.y }));
    return new GamePath(points);
  },
};

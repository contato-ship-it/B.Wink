import Phaser from 'phaser';
import { SCENE_KEYS, COLORS } from '@/config/constants';
import { BASE_WIDTH, BASE_HEIGHT } from '@/config/gameConfig';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.Preload);
  }

  preload() {
    const cx = BASE_WIDTH / 2;
    const cy = BASE_HEIGHT / 2;

    const barBg = this.add.rectangle(cx, cy, 480, 24, COLORS.ink).setStrokeStyle(2, COLORS.gold);
    const bar = this.add.rectangle(cx - 240, cy, 0, 18, COLORS.gold).setOrigin(0, 0.5);
    this.add
      .text(cx, cy - 40, 'B.WINK', { fontFamily: 'monospace', fontSize: '32px', color: '#f5c84a' })
      .setOrigin(0.5);
    this.add
      .text(cx, cy + 32, 'Carregando o reino...', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#cfcfcf',
      })
      .setOrigin(0.5);

    this.load.on('progress', (p: number) => {
      bar.width = 476 * p;
    });

    barBg.setVisible(true);

    // Sem assets de arte ainda — geramos sprites por código (placeholder).
    // Quando os packs (Mana Seed, Kenney TD) forem adicionados em /public/assets,
    // chame this.load.atlas / this.load.tilemapTiledJSON aqui.

    this.makePlaceholderTextures();
  }

  create() {
    this.time.delayedCall(120, () => this.scene.start(SCENE_KEYS.MainMenu));
  }

  private makePlaceholderTextures() {
    // Texturas geométricas geradas pra usar enquanto os sprites reais não chegam.
    const make = (key: string, w: number, h: number, fill: number, stroke?: number) => {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      if (stroke !== undefined) {
        g.lineStyle(2, stroke, 1);
      }
      g.fillStyle(fill, 1);
      g.fillRect(0, 0, w, h);
      if (stroke !== undefined) {
        g.strokeRect(1, 1, w - 2, h - 2);
      }
      g.generateTexture(key, w, h);
      g.destroy();
    };
    const makeCircle = (key: string, r: number, fill: number, stroke?: number) => {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(fill, 1);
      g.fillCircle(r, r, r);
      if (stroke !== undefined) {
        g.lineStyle(2, stroke, 1);
        g.strokeCircle(r, r, r - 1);
      }
      g.generateTexture(key, r * 2, r * 2);
      g.destroy();
    };

    make('px-tile-grass', 32, 32, 0x1f3a25, 0x152619);
    make('px-tile-path', 32, 32, 0x55432d, 0x3b2e1f);
    make('px-tile-build', 32, 32, 0x2a3550, 0x4a5572);
    makeCircle('px-tower-archer', 14, 0xa8d27a, 0x2d3a1c);
    makeCircle('px-tower-mage', 14, 0x8a6cff, 0x2a1f4a);
    makeCircle('px-tower-cannon', 14, 0xc97a3c, 0x4a2a14);
    makeCircle('px-monster-goblin', 8, 0x6ab04a, 0x1f3a18);
    makeCircle('px-monster-orc', 11, 0xb53737, 0x3a1010);
    makeCircle('px-monster-beholder', 18, 0xd96cff, 0x3a124a);
    makeCircle('px-projectile', 4, 0xf5c84a);
    make('px-hq', 64, 64, 0xc09a4a, 0x3b2a14);
  }
}

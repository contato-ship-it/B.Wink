import Phaser from 'phaser';
import { SCENE_KEYS, COLORS } from '@/config/constants';
import { BASE_WIDTH, BASE_HEIGHT } from '@/config/gameConfig';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.GameOver);
  }

  create() {
    const cx = BASE_WIDTH / 2;
    const cy = BASE_HEIGHT / 2;

    this.cameras.main.setBackgroundColor('#0b0d12');
    this.add
      .text(cx, cy - 80, 'O CASTELO CAIU', {
        fontFamily: 'monospace',
        fontSize: '64px',
        color: '#c0392b',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, cy - 10, 'O reino lamenta sua derrota.\nVocê voltará mais forte.', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#cfcfcf',
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    this.makeButton(cx, cy + 80, 'TENTAR NOVAMENTE', () => {
      this.scene.start(SCENE_KEYS.MainMenu);
    });
  }

  private makeButton(x: number, y: number, label: string, onClick: () => void) {
    const bg = this.add
      .rectangle(x, y, 280, 56, COLORS.gold)
      .setStrokeStyle(3, COLORS.goldDark)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#11151c',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    bg.on('pointerup', onClick);
  }
}

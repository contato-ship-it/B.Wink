import Phaser from 'phaser';
import { SCENE_KEYS, COLORS } from '@/config/constants';
import { BASE_WIDTH, BASE_HEIGHT } from '@/config/gameConfig';
import { useGameStore } from '@/store/gameStore';

interface VictoryInit {
  day: number;
}

const NEXT_DAY: Record<number, { id: string; name: string } | undefined> = {
  1: { id: 'day2_recruit', name: 'Dia 2 — Primeiro Recruta' },
  2: { id: 'day5_boss', name: 'Dia 5 — Boss Beholder' },
};

export class VictoryScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.Victory);
  }

  create(data: VictoryInit) {
    const cx = BASE_WIDTH / 2;
    const cy = BASE_HEIGHT / 2;
    const game = useGameStore.getState();
    const next = NEXT_DAY[data.day];

    this.cameras.main.setBackgroundColor('#0b0d12');
    this.add
      .text(cx, cy - 100, 'DIA SOBREVIVIDO', {
        fontFamily: 'monospace',
        fontSize: '60px',
        color: '#f5c84a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, cy - 30, `Ouro: ${game.gold}    Fama: ${game.fame}`, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#cfcfcf',
      })
      .setOrigin(0.5);

    if (next) {
      this.makeButton(cx, cy + 60, `INICIAR ${next.name.toUpperCase()}`, () => {
        useGameStore.getState().setDay(data.day + 1);
        this.scene.start(SCENE_KEYS.Defense, {
          mapKey: `level${data.day + 1}`,
          waveSetId: next.id,
        });
      });
      this.makeButton(cx, cy + 130, 'VOLTAR AO MENU', () => {
        this.scene.start(SCENE_KEYS.MainMenu);
      }, true);
    } else {
      this.add
        .text(cx, cy + 50, 'O Beholder caiu. O reino é seu.', {
          fontFamily: 'monospace',
          fontSize: '22px',
          color: '#a8d27a',
        })
        .setOrigin(0.5);
      this.makeButton(cx, cy + 130, 'VOLTAR AO MENU', () => {
        this.scene.start(SCENE_KEYS.MainMenu);
      });
    }
  }

  private makeButton(x: number, y: number, label: string, onClick: () => void, secondary = false) {
    const bg = this.add
      .rectangle(x, y, 360, 56, secondary ? 0x1a2030 : COLORS.gold)
      .setStrokeStyle(3, secondary ? 0x2a3550 : COLORS.goldDark)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: secondary ? '#cfcfcf' : '#11151c',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    bg.on('pointerup', onClick);
  }
}

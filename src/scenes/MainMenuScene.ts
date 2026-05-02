import Phaser from 'phaser';
import { SCENE_KEYS, COLORS } from '@/config/constants';
import { BASE_WIDTH, BASE_HEIGHT } from '@/config/gameConfig';
import { useGameStore } from '@/store/gameStore';
import { useRunStore } from '@/store/runStore';
import { useKingdomStore } from '@/store/kingdomStore';

export class MainMenuScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.MainMenu);
  }

  create() {
    const cx = BASE_WIDTH / 2;
    const cy = BASE_HEIGHT / 2;

    this.cameras.main.setBackgroundColor('#0b0d12');

    this.add
      .text(cx, cy - 200, 'B.WINK', {
        fontFamily: 'monospace',
        fontSize: '96px',
        color: '#f5c84a',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(cx, cy - 130, 'Tirano em Jogo de Defesa', {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: '#cfcfcf',
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(cx, cy - 90, '— vertical slice —', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#9aa3b2',
      })
      .setOrigin(0.5);
    this.tweens.add({ targets: subtitle, alpha: 0.5, yoyo: true, repeat: -1, duration: 1400 });

    this.makeButton(cx, cy + 20, 'INICIAR DIA 1', () => {
      useGameStore.getState().reset();
      useRunStore.getState().reset();
      useKingdomStore.getState().reset();
      this.scene.start(SCENE_KEYS.Defense, {
        mapKey: 'level1',
        waveSetId: 'day1_tutorial',
      });
    });
    this.makeButton(cx, cy + 90, 'COMO JOGAR', () => this.showHelp());

    this.add
      .text(cx, BASE_HEIGHT - 30, 'inspirado no manhwa "Me Tornei um Tirano num Jogo de Defesa"', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#566175',
      })
      .setOrigin(0.5);
  }

  private makeButton(x: number, y: number, label: string, onClick: () => void) {
    const w = 320;
    const h = 60;
    const bg = this.add
      .rectangle(x, y, w, h, COLORS.gold)
      .setStrokeStyle(3, COLORS.goldDark)
      .setInteractive({ useHandCursor: true });
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#11151c',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    bg.on('pointerdown', () => {
      bg.setScale(0.96);
      txt.setScale(0.96);
    });
    bg.on('pointerup', () => {
      bg.setScale(1);
      txt.setScale(1);
      onClick();
    });
    bg.on('pointerout', () => {
      bg.setScale(1);
      txt.setScale(1);
    });
  }

  private showHelp() {
    const overlay = this.add.rectangle(0, 0, BASE_WIDTH, BASE_HEIGHT, 0x000000, 0.8).setOrigin(0);
    overlay.setInteractive();
    const cx = BASE_WIDTH / 2;
    const txt = this.add
      .text(
        cx,
        BASE_HEIGHT / 2,
        [
          'Defenda o castelo das ondas de monstros.',
          '',
          '• Toque no menu inferior para selecionar uma torre.',
          '• Toque num tile azul livre pra construir.',
          '• Cada inimigo morto rende ouro.',
          '• Sobreviva às ondas pra avançar pro próximo dia.',
          '',
          'Toque em qualquer lugar pra fechar.',
        ].join('\n'),
        {
          fontFamily: 'monospace',
          fontSize: '18px',
          color: '#e5e7eb',
          align: 'center',
          lineSpacing: 6,
        },
      )
      .setOrigin(0.5);
    overlay.once('pointerdown', () => {
      overlay.destroy();
      txt.destroy();
    });
  }
}

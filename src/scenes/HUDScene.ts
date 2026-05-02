import Phaser from 'phaser';
import { SCENE_KEYS, COLORS } from '@/config/constants';
import { BASE_WIDTH, BASE_HEIGHT } from '@/config/gameConfig';
import { TOWER_LIST, TowerDef } from '@/data/towers';
import { useGameStore } from '@/store/gameStore';
import { useRunStore } from '@/store/runStore';
import { useKingdomStore } from '@/store/kingdomStore';

interface HUDInit {
  mode: 'defense';
  title: string;
}

export class HUDScene extends Phaser.Scene {
  private goldText!: Phaser.GameObjects.Text;
  private waveText!: Phaser.GameObjects.Text;
  private hqBar!: Phaser.GameObjects.Rectangle;
  private hqBarBg!: Phaser.GameObjects.Rectangle;
  private hqLabel!: Phaser.GameObjects.Text;
  private buildButtons: Array<{ bg: Phaser.GameObjects.Rectangle; def: TowerDef; selectMark: Phaser.GameObjects.Rectangle }> = [];
  private unsubGame?: () => void;
  private unsubRun?: () => void;
  private unsubKingdom?: () => void;

  constructor() {
    super(SCENE_KEYS.HUD);
  }

  create(data: HUDInit) {
    this.cameras.main.setBackgroundColor('rgba(0,0,0,0)');
    this.scene.bringToTop();

    // Top bar
    this.add.rectangle(0, 0, BASE_WIDTH, 56, COLORS.ink, 0.85).setOrigin(0);
    this.add
      .text(BASE_WIDTH / 2, 28, data.title, {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#f5c84a',
      })
      .setOrigin(0.5);

    this.goldText = this.add
      .text(20, 28, '', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#f5c84a',
      })
      .setOrigin(0, 0.5);

    this.waveText = this.add
      .text(BASE_WIDTH - 20, 28, '', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#cfcfcf',
      })
      .setOrigin(1, 0.5);

    // HQ bar (logo abaixo do top bar)
    const barW = 320;
    const barX = (BASE_WIDTH - barW) / 2;
    this.hqBarBg = this.add.rectangle(barX, 64, barW, 16, 0x1a2030).setOrigin(0, 0).setStrokeStyle(2, 0x2a3550);
    this.hqBar = this.add.rectangle(barX + 2, 66, barW - 4, 12, COLORS.blood).setOrigin(0, 0);
    this.hqLabel = this.add
      .text(BASE_WIDTH / 2, 72, '', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#fff',
      })
      .setOrigin(0.5);

    // Bottom bar com botões de torre
    this.add.rectangle(0, BASE_HEIGHT - 120, BASE_WIDTH, 120, COLORS.ink, 0.92).setOrigin(0);
    this.makeBuildButtons();

    this.subscribeStores();
    this.refreshHud();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.unsubGame?.();
      this.unsubRun?.();
      this.unsubKingdom?.();
    });
  }

  private makeBuildButtons() {
    const startX = 80;
    const y = BASE_HEIGHT - 60;
    const spacing = 130;

    TOWER_LIST.forEach((def, i) => {
      const x = startX + i * spacing;
      const bg = this.add
        .rectangle(x, y, 110, 88, 0x11151c)
        .setStrokeStyle(2, 0x2a3550)
        .setInteractive({ useHandCursor: true });
      const selectMark = this.add
        .rectangle(x, y, 114, 92, 0x000000, 0)
        .setStrokeStyle(3, COLORS.gold);
      selectMark.setVisible(false);

      this.add.image(x, y - 14, `px-tower-${def.id}`).setScale(1.4);
      this.add
        .text(x, y + 16, def.name.split(' ')[0].toUpperCase(), {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#cfcfcf',
        })
        .setOrigin(0.5);
      this.add
        .text(x, y + 32, `${def.cost}g`, {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#f5c84a',
        })
        .setOrigin(0.5);

      bg.on('pointerdown', () => {
        const k = useKingdomStore.getState();
        if (k.selectedTowerDefId === def.id) {
          k.selectTowerToBuild(null);
        } else {
          k.selectTowerToBuild(def.id);
        }
      });

      this.buildButtons.push({ bg, def, selectMark });
    });
  }

  private subscribeStores() {
    this.unsubGame = useGameStore.subscribe(() => this.refreshHud());
    this.unsubRun = useRunStore.subscribe(() => this.refreshHud());
    this.unsubKingdom = useKingdomStore.subscribe(() => this.refreshHud());
  }

  private refreshHud() {
    const game = useGameStore.getState();
    const run = useRunStore.getState();
    const kingdom = useKingdomStore.getState();

    this.goldText.setText(`💰 ${game.gold}`);
    this.waveText.setText(
      run.totalWaves > 0
        ? `Onda ${run.waveIndex + 1}/${run.totalWaves}  •  vivos: ${run.monstersAlive}`
        : '',
    );

    const ratio = run.hqMaxHp > 0 ? run.hqHp / run.hqMaxHp : 0;
    const fullW = this.hqBarBg.width - 4;
    this.hqBar.width = Math.max(0, fullW * ratio);
    this.hqLabel.setText(`HQ ${run.hqHp} / ${run.hqMaxHp}`);

    for (const btn of this.buildButtons) {
      const canAfford = game.gold >= btn.def.cost;
      btn.bg.setFillStyle(canAfford ? 0x11151c : 0x1a1010);
      btn.selectMark.setVisible(kingdom.selectedTowerDefId === btn.def.id);
    }
  }
}

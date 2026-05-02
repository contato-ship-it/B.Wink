import Phaser from 'phaser';
import { registerSW } from 'virtual:pwa-register';
import { buildGameConfig } from '@/config/gameConfig';
import { BootScene } from '@/scenes/BootScene';
import { PreloadScene } from '@/scenes/PreloadScene';
import { MainMenuScene } from '@/scenes/MainMenuScene';
import { DefenseScene } from '@/scenes/DefenseScene';
import { HUDScene } from '@/scenes/HUDScene';
import { GameOverScene } from '@/scenes/GameOverScene';
import { VictoryScene } from '@/scenes/VictoryScene';
import { requestWakeLock } from '@/utils/platform';

const parent = document.getElementById('game');
if (!parent) throw new Error('#game container missing');

const game = new Phaser.Game(
  buildGameConfig(parent, [
    BootScene,
    PreloadScene,
    MainMenuScene,
    DefenseScene,
    HUDScene,
    GameOverScene,
    VictoryScene,
  ]),
);

registerSW({ immediate: true });

window.addEventListener('pointerdown', () => requestWakeLock(), { once: true });

// expõe pra debugar no console
(window as unknown as { __game?: Phaser.Game }).__game = game;

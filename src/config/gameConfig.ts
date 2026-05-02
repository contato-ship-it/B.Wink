import Phaser from 'phaser';

export const BASE_WIDTH = 1180;
export const BASE_HEIGHT = 820;

export function buildGameConfig(parent: HTMLElement, scenes: Phaser.Types.Scenes.SceneType[]) {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    backgroundColor: '#0b0d12',
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: BASE_WIDTH,
      height: BASE_HEIGHT,
    },
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
      powerPreference: 'high-performance',
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: 0 },
        debug: false,
      },
    },
    input: {
      activePointers: 3,
      smoothFactor: 0.2,
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
    },
    scene: scenes,
  };

  return config;
}

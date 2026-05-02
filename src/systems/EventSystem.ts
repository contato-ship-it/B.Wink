import Phaser from 'phaser';

export const eventBus = new Phaser.Events.EventEmitter();

if (typeof window !== 'undefined') {
  (window as unknown as { __eventBus?: Phaser.Events.EventEmitter }).__eventBus = eventBus;
}

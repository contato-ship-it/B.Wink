import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from '@/store/gameStore';
import { useRunStore } from '@/store/runStore';

describe('gameStore', () => {
  beforeEach(() => useGameStore.getState().reset());

  it('starts with default resources', () => {
    const s = useGameStore.getState();
    expect(s.gold).toBe(100);
    expect(s.day).toBe(1);
  });

  it('spends and refuses when broke', () => {
    const s = useGameStore.getState();
    expect(s.spendResource('gold', 50)).toBe(true);
    expect(useGameStore.getState().gold).toBe(50);
    expect(useGameStore.getState().spendResource('gold', 999)).toBe(false);
    expect(useGameStore.getState().gold).toBe(50);
  });
});

describe('runStore', () => {
  beforeEach(() => useRunStore.getState().reset());

  it('damages HQ and goes to defeat at 0 hp', () => {
    useRunStore.getState().setHQ(20, 20);
    useRunStore.getState().damageHQ(15);
    expect(useRunStore.getState().hqHp).toBe(5);
    expect(useRunStore.getState().phase).not.toBe('defeat');
    useRunStore.getState().damageHQ(10);
    expect(useRunStore.getState().hqHp).toBe(0);
    expect(useRunStore.getState().phase).toBe('defeat');
  });
});

import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameService } from './game.service';

describe('GameService', () => {
  let game: GameService;

  beforeEach(() => {
    vi.useFakeTimers();
    game = TestBed.inject(GameService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** Forage and consume herbs until the player has 20 mana. */
  function earnTwentyMana(): void {
    game.toggleForaging();
    vi.advanceTimersByTime(40_500);
    game.toggleForaging();
    for (let i = 0; i < 4; i++) game.do(game.actions[0]);
  }

  it('should start with nothing and no mana regeneration', () => {
    vi.advanceTimersByTime(60_000);
    expect(game.amounts()).toEqual({ mana: 0, herbs: 0 });
    expect(game.canAfford(game.upgrades[0])).toBe(false);
  });

  it('should forage 1 herb every 10 seconds until stopped', () => {
    game.toggleForaging();
    expect(game.rate('herbs')).toBe(0.1);
    vi.advanceTimersByTime(9_500);
    expect(game.amounts().herbs).toBe(0);
    vi.advanceTimersByTime(1_000);
    expect(game.amounts().herbs).toBe(1);
    vi.advanceTimersByTime(10_000);
    expect(game.amounts().herbs).toBe(2);

    game.toggleForaging();
    vi.advanceTimersByTime(30_000);
    expect(game.amounts().herbs).toBe(2);
  });

  it('should turn 1 herb into 5 mana', () => {
    const consume = game.actions[0];
    game.do(consume); // no herbs yet, so nothing happens
    expect(game.amounts()).toEqual({ mana: 0, herbs: 0 });

    game.toggleForaging();
    vi.advanceTimersByTime(10_500);
    game.do(consume);
    expect(game.amounts()).toEqual({ mana: 5, herbs: 0 });
  });

  it('should charge for an upgrade and raise the next cost', () => {
    earnTwentyMana();
    const wisp = game.upgrades[0];
    game.buy(wisp);
    expect(game.owned().wisp).toBe(1);
    expect(game.amounts().mana).toBe(5);
    expect(game.cost(wisp)).toBe(18); // 15 x 1.15, rounded up
  });

  it('should not sell an upgrade the player cannot afford', () => {
    earnTwentyMana();
    const wisp = game.upgrades[0];
    game.buy(wisp);
    game.buy(wisp); // only 5 mana left, and the second one costs 18
    expect(game.owned().wisp).toBe(1);
    expect(game.amounts().mana).toBe(5);
  });

  it('should produce mana over time', () => {
    earnTwentyMana();
    game.buy(game.upgrades[0]);
    vi.advanceTimersByTime(10_000);
    expect(game.amounts().mana).toBeCloseTo(10); // 5 left + 10s x 0.5
  });
});

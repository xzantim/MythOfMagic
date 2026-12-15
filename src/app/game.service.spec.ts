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

  it('should charge for an upgrade and raise the next cost', () => {
    const wisp = game.upgrades[0];
    game.buy(wisp);
    expect(game.owned().wisp).toBe(1);
    expect(game.amounts().mana).toBe(5);
    expect(game.cost(wisp)).toBe(18); // 15 x 1.15, rounded up
  });

  it('should not sell an upgrade the player cannot afford', () => {
    const wisp = game.upgrades[0];
    game.buy(wisp);
    game.buy(wisp); // only 5 mana left, and the second one costs 18
    expect(game.owned().wisp).toBe(1);
    expect(game.amounts().mana).toBe(5);
  });

  it('should produce mana over time', () => {
    game.buy(game.upgrades[0]);
    vi.advanceTimersByTime(10_000);
    expect(game.amounts().mana).toBeCloseTo(10); // 5 left + 10s x 0.5
  });
});

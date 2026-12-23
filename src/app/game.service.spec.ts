import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameService } from './game.service';
import { SAVE_KEY } from './save.service';

describe('GameService', () => {
  let game: GameService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    game = TestBed.inject(GameService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  /** Forage and consume herbs until the player has 20 mana. */
  function earnTwentyMana(): void {
    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(40_500);
    game.toggleTask(game.tasks[0]);
    for (let i = 0; i < 4; i++) game.do(game.actions[0]);
  }

  it('should start with nothing and no mana regeneration', () => {
    vi.advanceTimersByTime(60_000);
    expect(game.amounts()).toEqual({ mana: 0, herbs: 0 });
    expect(game.canAfford(game.upgrades[0])).toBe(false);
  });

  it('should forage 1 herb every 10 seconds until stopped', () => {
    game.toggleTask(game.tasks[0]);
    expect(game.rate('herbs')).toBe(0.1);
    vi.advanceTimersByTime(9_500);
    expect(game.amounts().herbs).toBe(0);
    vi.advanceTimersByTime(1_000);
    expect(game.amounts().herbs).toBe(1);
    vi.advanceTimersByTime(10_000);
    expect(game.amounts().herbs).toBe(2);

    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(30_000);
    expect(game.amounts().herbs).toBe(2);
  });

  it('should turn 1 herb into 5 mana', () => {
    const consume = game.actions[0];
    game.do(consume); // no herbs yet, so nothing happens
    expect(game.amounts()).toEqual({ mana: 0, herbs: 0 });

    game.toggleTask(game.tasks[0]);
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

  /** Close the game, wait, then open it again. */
  function reopenAfter(ms: number): void {
    TestBed.resetTestingModule();
    vi.advanceTimersByTime(ms);
    game = TestBed.inject(GameService);
  }

  it('should save by itself and load when the game opens', () => {
    earnTwentyMana();
    game.buy(game.upgrades[0]);
    vi.advanceTimersByTime(10_000); // long enough for an autosave
    const mana = game.amounts().mana;

    reopenAfter(0);
    expect(game.owned().wisp).toBe(1);
    expect(game.amounts().mana).toBeCloseTo(mana);
  });

  it('should save when the player leaves the page', () => {
    game.toggleTask(game.tasks[0]);
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    visibility.mockRestore();

    reopenAfter(0);
    expect(game.activeTask()?.id).toBe('forage.herbs');
  });

  it('should keep producing and foraging while the game is closed', () => {
    earnTwentyMana();
    game.buy(game.upgrades[0]);
    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(4_000);
    game.save();

    reopenAfter(3_600_000);
    expect(game.amounts().mana).toBeCloseTo(5 + 3_604 * 0.5);
    expect(game.amounts().herbs).toBe(360);
    expect(game.taskElapsed()).toBeCloseTo(4);
    expect(game.log()[0]).toMatch(/away for 1h 0m: .*Mana, \+360 Herbs/);
  });

  it('should not go backwards if the clock was set back', () => {
    earnTwentyMana();
    game.save();
    vi.setSystemTime(Date.now() - 86_400_000);
    reopenAfter(0);
    expect(game.amounts().mana).toBe(20);
  });

  it.each(['not json', '7', '{}', '{"amounts":{"mana":"lots","herbs":-1},"activeTaskId":"x"}'])(
    'should start fresh from a damaged save: %s',
    (text) => {
      TestBed.resetTestingModule();
      localStorage.setItem(SAVE_KEY, text);
      game = TestBed.inject(GameService);
      expect(game.amounts()).toEqual({ mana: 0, herbs: 0 });
      expect(game.activeTask()).toBe(null);
    },
  );

  it('should delete the saved progress on reset', () => {
    earnTwentyMana();
    game.save();
    game.reset();
    reopenAfter(0);
    expect(game.amounts()).toEqual({ mana: 0, herbs: 0 });
  });
});

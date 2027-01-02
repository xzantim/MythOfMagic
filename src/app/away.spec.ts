import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchaeologyService } from './archaeology.service';
import { AWAY_SECONDS, AWAY_SPEED, MOST_AWAY_SECONDS } from './away.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { MORNING } from './test-time';

const HOUR = 3_600;

describe('Time while the game is closed', () => {
  let game: GameService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    game = TestBed.inject(GameService);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Closes the game, and opens it again after some seconds. */
  function closeFor(seconds: number): void {
    game.save();
    vi.clearAllTimers();
    TestBed.resetTestingModule();
    vi.setSystemTime(Date.now() + 1_000 * seconds);
    game = TestBed.inject(GameService);
  }
  const made = (total: 'mana' | 'gathered') => game.deedState().totals[total];

  /** What a wisp and a foraging task make in some seconds with the game closed. */
  function makeWhileClosed(seconds: number): { mana: number; gathered: number } {
    game.owned.update((owned) => ({ ...owned, wisp: 1 }));
    if (!game.activeTask()) game.toggleTask(game.tasks[0]);
    const before = { mana: made('mana'), gathered: made('gathered') };
    closeFor(seconds);
    return { mana: made('mana') - before.mana, gathered: made('gathered') - before.gathered };
  }

  it('should work at half speed', () => {
    const perSecond = game.output(game.upgrades[0]);
    const { mana, gathered } = makeWhileClosed(HOUR);
    expect(AWAY_SPEED).toBe(0.5);
    expect(mana).toBeCloseTo(AWAY_SPEED * HOUR * perSecond);
    // One more, because the work brings mastery 5 on the way, and that makes it 5% faster.
    expect(gathered).toBe(Math.floor((AWAY_SPEED * HOUR) / game.tasks[0].seconds) + 1);
  });

  it('should not slow down for a short break', () => {
    const perSecond = game.output(game.upgrades[0]);
    expect(makeWhileClosed(AWAY_SECONDS - 1).mana).toBeCloseTo((AWAY_SECONDS - 1) * perSecond);
  });

  it('should stop after 12 hours, and say so', () => {
    expect(MOST_AWAY_SECONDS).toBe(12 * HOUR);
    const { mana: most } = makeWhileClosed(12 * HOUR);
    expect(game.awayReport()!.hasStopped).toBe(false);
    // The first half day brought some small bonuses, so the second makes a little more.
    const { mana } = makeWhileClosed(40 * HOUR);
    expect(mana / most).toBeGreaterThan(0.99);
    expect(mana / most).toBeLessThan(1.1);
    expect(game.awayReport()).toMatchObject({ hasStopped: true, task: { stillWorking: true } });
  });

  it('should let everything that goes by the clock go on', () => {
    const run = TestBed.inject(PrestigeService).runSeconds();
    const pass = vi.spyOn(ArchaeologyService.prototype, 'pass');
    closeFor(30 * HOUR);
    expect(TestBed.inject(PrestigeService).runSeconds() - run).toBeCloseTo(30 * HOUR, 0);
    expect(pass.mock.calls.reduce((sum, [seconds]) => sum + seconds, 0)).toBeCloseTo(30 * HOUR, 0);
  });

  it('should go at full speed again afterwards', () => {
    const perSecond = game.output(game.upgrades[0]);
    makeWhileClosed(20 * HOUR);
    game.amounts.update((amounts) => ({ ...amounts, mana: 0 })); // the store may be full
    const before = made('mana');
    vi.advanceTimersByTime(10_000);
    expect(made('mana') - before).toBeCloseTo(10 * perSecond);
  });
});

import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ItemId, ResourceId, TaskId, levelProgress } from './game.data';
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
    expect(game.amounts()).toMatchObject({ mana: 0, herbs: 0 });
    expect(game.canAfford(game.cost(game.upgrades[0]))).toBe(false);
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
    expect(game.amounts()).toMatchObject({ mana: 0, herbs: 0 });

    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(10_500);
    game.do(consume);
    expect(game.amounts()).toMatchObject({ mana: 5, herbs: 0 });
  });

  it('should charge for an upgrade and raise the next cost', () => {
    earnTwentyMana();
    const wisp = game.upgrades[0];
    game.buy(wisp);
    expect(game.owned().wisp).toBe(1);
    expect(game.amounts().mana).toBe(5);
    expect(game.cost(wisp)).toEqual({ mana: 18 }); // 15 x 1.15, rounded up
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
      expect(game.amounts()).toMatchObject({ mana: 0, herbs: 0 });
      expect(game.activeTask()).toBe(null);
    },
  );

  it('should delete the saved progress on reset', () => {
    earnTwentyMana();
    game.save();
    game.reset();
    reopenAfter(0);
    expect(game.amounts()).toMatchObject({ mana: 0, herbs: 0 });
  });

  function give(amounts: Partial<Record<ResourceId, number>>): void {
    game.amounts.update((current) => ({ ...current, ...amounts }));
  }
  const task = (id: TaskId) => game.tasks.find((task) => task.id === id)!;
  const item = (id: ItemId) => game.items.find((item) => item.id === id)!;

  it('should need 10% more XP for each level', () => {
    expect(levelProgress(79)).toEqual({ level: 1, xpIntoLevel: 79, xpNeeded: 80 });
    expect(levelProgress(80)).toEqual({ level: 2, xpIntoLevel: 0, xpNeeded: 88 });
  });

  it('should unlock the next tier by levelling up a skill', () => {
    const oak = task('chop.oak');
    game.toggleTask(oak);
    expect(game.activeTask()).toBe(null);

    game.toggleTask(task('chop.pine'));
    vi.advanceTimersByTime(380_500); // 380 XP, and level 5 needs 372
    expect(game.levels().woodcutting.level).toBe(5);
    expect(game.levels().mining.level).toBe(1);
    game.toggleTask(oak);
    expect(game.activeTask()).toBe(oak);
  });

  it('should charge every resource in a building cost, or none', () => {
    const garden = game.buildings[0];
    give({ mana: 60, pineLogs: 14 });
    game.buy(garden);
    expect(game.amounts()).toMatchObject({ mana: 60, pineLogs: 14 });

    give({ pineLogs: 15 });
    game.buy(garden);
    expect(game.amounts()).toMatchObject({ mana: 10, pineLogs: 0 });
    expect(game.cost(garden)).toEqual({ mana: 60, pineLogs: 18 });
    vi.advanceTimersByTime(20_000);
    expect(game.amounts().herbs).toBeCloseTo(1);
  });

  it('should apply research once and for good', () => {
    give({ mana: 300, herbs: 30 });
    game.learn(game.research[0]);
    game.learn(game.research[0]);
    expect(game.amounts()).toMatchObject({ mana: 200, herbs: 20 });
    game.do(game.actions[0]);
    expect(game.amounts().mana).toBe(207.5);
  });

  it('should craft an item once and use only the equipped one', () => {
    give({ mana: 1_000, pineLogs: 100, copperBars: 10 });
    const staff = item('pineStaff');
    const tools = item('copperTools');
    game.toggleEquipped(staff); // not crafted yet, so nothing happens
    expect(game.multipliers().magic).toBe(1);

    game.craft(staff);
    game.craft(staff);
    expect(game.amounts()).toMatchObject({ mana: 950, pineLogs: 90 });
    expect(game.multipliers().magic).toBe(1.25);

    game.craft(tools); // the hand is full, so the staff stays
    expect(game.isEquipped(staff)).toBe(true);
    game.toggleEquipped(tools);
    expect(game.multipliers()).toMatchObject({ magic: 1, gatherSpeed: 1.2 });
    game.toggleEquipped(tools);
    expect(game.multipliers().gatherSpeed).toBe(1);
  });

  it('should gather faster with tools', () => {
    give({ pineLogs: 10, copperBars: 5 });
    game.craft(item('copperTools'));
    game.toggleTask(task('mine.copper'));
    vi.advanceTimersByTime(60_500);
    expect(game.amounts().copperOre).toBe(7); // 12 seconds of work every 10 seconds
  });

  it('should keep skills, research and equipment in the save', () => {
    give({ mana: 1_000, herbs: 10, pineLogs: 10 });
    game.learn(game.research[0]);
    game.craft(item('pineStaff'));
    game.toggleTask(task('mine.copper'));
    vi.advanceTimersByTime(20_500);
    game.save();

    reopenAfter(3_600_000);
    expect(game.isResearched(game.research[0])).toBe(true);
    expect(game.isEquipped(item('pineStaff'))).toBe(true);
    expect(game.xp().mining).toBe(3_620);
    expect(game.log()[0]).toMatch(/Mining level \d+/);
  });

  it('should load a save from before skills and equipment', () => {
    TestBed.resetTestingModule();
    const old = {
      version: 1,
      savedAt: Date.now(),
      amounts: { mana: 123, herbs: 4 },
      owned: { wisp: 3 },
      activeTaskId: 'forage.herbs',
      taskElapsed: 2,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(old));
    game = TestBed.inject(GameService);
    expect(game.amounts()).toMatchObject({ mana: 123, herbs: 4, pineLogs: 0 });
    expect(game.owned()).toMatchObject({ wisp: 3, herbGarden: 0 });
    expect(game.activeTask()?.id).toBe('forage.herbs');
    expect(game.levels().mining.level).toBe(1);
  });

  it('should not equip an item that a damaged save says was never crafted', () => {
    TestBed.resetTestingModule();
    const damaged = { crafted: 'x', researched: [null, 'x'], equipped: { hand: 'ashStaff' } };
    localStorage.setItem(SAVE_KEY, JSON.stringify(damaged));
    game = TestBed.inject(GameService);
    expect(game.equipped().hand).toBe(null);
    expect(game.researched()).toEqual([]);
  });
});

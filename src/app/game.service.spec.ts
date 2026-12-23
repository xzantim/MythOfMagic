import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EnchantmentId, ItemId, ResourceId, TIER_LEVELS, TaskId, levelProgress } from './game.data';
import { GameService } from './game.service';
import { SAVE_KEY } from './save.service';

describe('GameService', () => {
  let game: GameService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0); // no rare finds, unless a test wants them
    game = TestBed.inject(GameService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Forage and consume guam until the player has 20 mana. */
  function earnTwentyMana(): void {
    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(40_500);
    game.toggleTask(game.tasks[0]);
    for (let i = 0; i < 4; i++) game.do(game.consumes[0]);
  }

  it('should start with nothing and no mana regeneration', () => {
    vi.advanceTimersByTime(60_000);
    expect(game.amounts()).toMatchObject({ mana: 0, plant1: 0 });
    expect(game.canAfford(game.cost(game.upgrades[0]))).toBe(false);
  });

  it('should forage 1 guam every 10 seconds until stopped', () => {
    game.toggleTask(game.tasks[0]);
    expect(game.rate('plant1')).toBe(0.1);
    vi.advanceTimersByTime(9_500);
    expect(game.amounts().plant1).toBe(0);
    vi.advanceTimersByTime(1_000);
    expect(game.amounts().plant1).toBe(1);
    vi.advanceTimersByTime(10_000);
    expect(game.amounts().plant1).toBe(2);

    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(30_000);
    expect(game.amounts().plant1).toBe(2);
  });

  it('should turn 1 guam into 5 mana', () => {
    const consume = game.consumes[0];
    game.do(consume); // no guam yet, so nothing happens
    expect(game.amounts()).toMatchObject({ mana: 0, plant1: 0 });

    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(10_500);
    game.do(consume);
    expect(game.amounts()).toMatchObject({ mana: 5, plant1: 0 });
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
    expect(game.activeTask()?.id).toBe('gather.plant1');
  });

  it('should keep producing and foraging while the game is closed', () => {
    earnTwentyMana();
    game.buy(game.upgrades[0]);
    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(4_000);
    game.save();

    reopenAfter(3_600_000);
    expect(game.amounts().mana).toBeCloseTo(5 + 3_604 * 0.5);
    expect(game.amounts().plant1).toBe(360);
    expect(game.taskElapsed()).toBeCloseTo(4);
    expect(game.log()[0]).toMatch(/away for 1h 0m: .*Mana, \+360 Guam/);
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
      expect(game.amounts()).toMatchObject({ mana: 0, plant1: 0 });
      expect(game.activeTask()).toBe(null);
    },
  );

  it('should delete the saved progress on reset', () => {
    earnTwentyMana();
    game.save();
    game.reset();
    reopenAfter(0);
    expect(game.amounts()).toMatchObject({ mana: 0, plant1: 0 });
  });

  function give(amounts: Partial<Record<ResourceId, number>>): void {
    game.amounts.update((current) => ({ ...current, ...amounts }));
  }
  function giveEverything(): void {
    for (const { id } of game.resources) give({ [id]: 1e12 });
  }
  const task = (id: TaskId) => game.tasks.find((task) => task.id === id)!;
  const enchantment = (id: EnchantmentId) => game.enchantments.find((each) => each.id === id)!;
  const item = (id: ItemId) => game.items.find((item) => item.id === id)!;

  it('should need 10% more XP for each level', () => {
    expect(levelProgress(79)).toEqual({ level: 1, xpIntoLevel: 79, xpNeeded: 80 });
    expect(levelProgress(80)).toEqual({ level: 2, xpIntoLevel: 0, xpNeeded: 88 });
  });

  it('should unlock the next tier by levelling up a skill', () => {
    const oak = task('gather.log2');
    game.toggleTask(oak);
    expect(game.activeTask()).toBe(null);

    game.toggleTask(task('gather.log1'));
    vi.advanceTimersByTime(380_500); // 380 XP, and level 5 needs 372
    expect(game.levels().woodcutting.level).toBe(5);
    expect(game.levels().mining.level).toBe(1);
    game.toggleTask(oak);
    expect(game.activeTask()).toBe(oak);
  });

  it('should charge every resource in a building cost, or none', () => {
    const garden = game.buildingLines[0].tiers[0];
    give({ mana: 60, plank1: 4 });
    game.buy(garden);
    expect(game.amounts()).toMatchObject({ mana: 60, plank1: 4 });

    give({ plank1: 5 });
    game.buy(garden);
    expect(game.amounts()).toMatchObject({ mana: 10, plank1: 0 });
    expect(game.cost(garden)).toEqual({ mana: 58, plank1: 6 });
    vi.advanceTimersByTime(20_000);
    expect(game.amounts().plant1).toBeCloseTo(1);
  });

  it('should add a bonus for each rank of research, up to nine', () => {
    const herbLore = game.research[0];
    give({ mana: 350, plant1: 21 });
    game.learn(herbLore);
    game.learn(herbLore); // rank 2 needs marrentill, so nothing happens
    expect(game.amounts()).toMatchObject({ mana: 200, plant1: 11 });
    game.do(game.consumes[0]);
    expect(game.amounts().mana).toBe(207.5);

    giveEverything();
    for (let i = 0; i < 20; i++) game.learn(herbLore);
    expect(game.ranks().herbLore).toBe(9);
    expect(game.researchCost(herbLore)).toBe(null);
    expect(game.multipliers().herbalism).toBeCloseTo(5.5);
  });

  it('should craft an item once and use only the equipped one', () => {
    give({ mana: 1_000, plank1: 100, bar1: 10 });
    const staff = item('staff1');
    const tools = item('tools1');
    game.toggleEquipped(staff); // not crafted yet, so nothing happens
    expect(game.multipliers().magic).toBe(1);

    game.craft(staff);
    game.craft(staff);
    expect(game.amounts()).toMatchObject({ mana: 850, plank1: 95, bar1: 9 });
    expect(game.multipliers().magic).toBe(1.25);

    game.craft(tools); // the hand is full, so the staff stays
    expect(game.isEquipped(staff)).toBe(true);
    game.toggleEquipped(tools);
    expect(game.multipliers()).toMatchObject({ magic: 1, taskSpeed: 1.2 });
    game.toggleEquipped(tools);
    expect(game.multipliers().taskSpeed).toBe(1);
  });

  it('should gather faster with tools', () => {
    give({ mana: 150, plank1: 3, bar1: 4 });
    game.craft(item('tools1'));
    game.toggleTask(task('gather.ore1'));
    vi.advanceTimersByTime(60_500);
    expect(game.amounts().ore1).toBe(7); // 12 seconds of work every 10 seconds
  });

  it('should keep skills, research and equipment in the save', () => {
    give({ mana: 1_000, plant1: 10, plank1: 5, bar1: 1 });
    game.learn(game.research[0]);
    game.craft(item('staff1'));
    give({ mana: 1_000, plank1: 2, bar1: 1, roughGems: 1, metalEssence1: 3 });
    game.improve(item('staff1'));
    game.enchant(item('staff1'), enchantment('power'));
    game.toggleTask(task('gather.ore1'));
    vi.advanceTimersByTime(20_500);
    game.save();

    reopenAfter(3_600_000);
    expect(game.ranks().herbLore).toBe(1);
    expect(game.isEquipped(item('staff1'))).toBe(true);
    expect(game.itemName(item('staff1'))).toBe('Pine staff +1');
    expect(game.enchantmentName(item('staff1'))).toBe('Power 1');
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
    expect(game.amounts()).toMatchObject({ mana: 123, plant1: 4, log1: 0 });
    expect(game.owned()).toMatchObject({ wisp: 3, garden1: 0 });
    expect(game.activeTask()?.id).toBe('gather.plant1');
    expect(game.levels().mining.level).toBe(1);
  });

  /** Opens the game with this save in the browser. */
  function openSave(save: object): void {
    TestBed.resetTestingModule();
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    game = TestBed.inject(GameService);
  }

  it('should convert a save from when there were three tiers', () => {
    openSave({
      version: 1,
      savedAt: Date.now(),
      amounts: { mana: 5_000, herbs: 7, moonpetals: 6, emberroot: 5, ashLogs: 4, ironBars: 3 },
      owned: { wisp: 12, leyLine: 2, mageTower: 3 },
      activeTaskId: 'mine.silver',
      taskElapsed: 2,
      xp: { foraging: 500, woodcutting: 0, mining: 1_600 },
      researched: ['herbLore', 'masonry'],
      crafted: ['ashStaff', 'silverAmulet'],
      equipped: { hand: 'ashStaff', body: null, charm: 'silverAmulet' },
      improvements: { ashStaff: 4 },
      enchanted: { silverAmulet: { id: 'power', level: 3 } },
    });
    expect(game.amounts()).toMatchObject({ plant1: 7, plant2: 6, plant3: 5, log3: 4, bar2: 3 });
    expect(game.owned()).toMatchObject({ wisp: 12, leyLine: 2, tower1: 3 });
    expect(game.activeTask()?.name).toBe('Mine silver');
    expect(game.xp()).toEqual({ foraging: 500, woodcutting: 0, mining: 1_600, refining: 0 });
    expect(game.ranks()).toMatchObject({ herbLore: 1, masonry: 1, attunement: 0 });
    expect(game.itemName(item('staff3'))).toBe('Willow staff +4');
    expect(game.isEquipped(item('staff3'))).toBe(true);
    expect(game.enchantmentName(item('amulet3'))).toBe('Power 3');

    game.save(); // now in the new layout, so it must load without converting again
    reopenAfter(0);
    expect(game.amounts()).toMatchObject({ plant1: 7, log3: 4 });
    expect(game.isEquipped(item('amulet3'))).toBe(true);
    expect(game.ranks().herbLore).toBe(1);
  });

  it('should turn old arcane dust into essence', () => {
    openSave({ version: 1, amounts: { arcaneDust: 12 } });
    expect(game.amounts().plantEssence1).toBe(12);
  });

  it.each([1, 2])('should ignore impossible values in a damaged version %i save', (version) => {
    const old = version === 1;
    openSave({
      version,
      crafted: 'x',
      researched: [null, 'x'],
      research: { herbLore: 99, masonry: 'x' },
      equipped: { hand: old ? 'ashStaff' : 'staff3' },
      improvements: { [old ? 'pineStaff' : 'staff1']: 99, x: 1 },
      enchanted: {
        [old ? 'pineStaff' : 'staff1']: { id: 'x', level: 1 },
        [old ? 'oakStaff' : 'staff2']: { id: 'power', level: 99 },
        [old ? 'ashStaff' : 'staff3']: 7,
      },
    });
    expect(game.equipped().hand).toBe(null);
    expect(game.ranks()).toMatchObject({ herbLore: old ? 0 : 9, masonry: 0 });
    expect(game.improvements()).toMatchObject({ staff1: 10, staff2: 0 });
    expect(game.enchanted()).toEqual({ staff2: { id: 'power', level: 9 } });
  });

  it('should improve an item up to +10, for 15% more each time', () => {
    give({ mana: 1e6, plank1: 1e6, bar1: 1e6 });
    const staff = item('staff1');
    game.improve(staff); // not made yet, so nothing happens
    expect(game.improvements().staff1).toBe(0);

    game.craft(staff);
    expect(game.improveCost(staff)).toEqual({ mana: 45, plank1: 2, bar1: 1 });
    game.improve(staff);
    expect(game.improveCost(staff)).toEqual({ mana: 52, plank1: 2, bar1: 1 });
    expect(game.multipliers().magic).toBeCloseTo(1.275);

    for (let i = 0; i < 20; i++) game.improve(staff);
    expect(game.itemName(staff)).toBe('Pine staff +10');
    expect(game.improveCost(staff)).toBe(null);
    expect(game.multipliers().magic).toBeCloseTo(1.5);
  });

  it('should add an enchantment on top of the base trait, up to level 9', () => {
    giveEverything();
    const staff = item('staff1');
    game.craft(staff);
    const power = enchantment('power');
    expect(game.enchantCost(staff, power)).toEqual({ mana: 300, metalEssence1: 3, roughGems: 1 });
    game.enchant(staff, power);
    expect(game.multipliers().magic).toBeCloseTo(1.45);
    expect(game.enchantCost(staff, power)).toMatchObject({ metalEssence2: 4, roughGems: 2 });
    for (let i = 0; i < 20; i++) game.enchant(staff, power);
    expect(game.enchantmentName(staff)).toBe('Power 9');
    expect(game.multipliers().magic).toBeCloseTo(1.25 + 1.8);

    game.enchant(staff, enchantment('swiftness')); // replaces Power
    expect(game.multipliers().magic).toBeCloseTo(1.25);
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.05);
    game.toggleEquipped(staff);
    expect(game.multipliers().taskSpeed).toBe(1);
  });

  it('should find rare materials by chance while gathering', () => {
    game.toggleTask(task('gather.log1'));
    vi.advanceTimersByTime(10_500);
    expect(game.amounts().amber).toBe(0);
    vi.mocked(Math.random).mockReturnValue(0.97); // the chance is 4%, so 0.96 and up finds one
    vi.advanceTimersByTime(10_000);
    expect(game.amounts().amber).toBe(1);

    vi.mocked(Math.random).mockReturnValue(0);
    game.save();
    reopenAfter(10_000_000); // 1,000 loops
    expect(game.amounts().amber).toBe(41);
  });

  it('should refine two raw materials into one essence, and stop when they run out', () => {
    const refine = task('refine.ore1');
    give({ ore1: 1 });
    game.toggleTask(refine); // needs two, so it doesn't start
    expect(game.activeTask()).toBe(null);

    give({ ore1: 5 });
    game.toggleTask(refine);
    vi.advanceTimersByTime(6_500);
    expect(game.amounts()).toMatchObject({ ore1: 3, metalEssence1: 1, roughGems: 0 });
    expect(game.xp().refining).toBe(12);
    vi.advanceTimersByTime(60_000);
    expect(game.amounts()).toMatchObject({ ore1: 1, metalEssence1: 2 });
    expect(game.activeTask()).toBe(null);
    expect(game.log()[0]).toContain('Stopped: Refine copper');
  });

  it('should sometimes refine a rare material instead of essence', () => {
    vi.mocked(Math.random).mockReturnValue(0.95); // the chance is 10%, so 0.9 and up makes one
    give({ ore1: 2 });
    game.toggleTask(task('refine.ore1'));
    vi.advanceTimersByTime(6_500);
    expect(game.amounts()).toMatchObject({ ore1: 0, metalEssence1: 0, roughGems: 1 });
  });

  it('should not refine more than the player had while the game was closed', () => {
    give({ log1: 41 });
    game.toggleTask(task('refine.log1'));
    game.save();
    reopenAfter(3_600_000);
    expect(game.amounts()).toMatchObject({ log1: 1, woodEssence1: 18, amber: 2 });
    expect(game.xp().refining).toBe(240);
    expect(game.activeTask()).toBe(null);
  });

  it('should process one, several or as many as the player can afford', () => {
    const smelt = game.processes.find(({ id }) => id === 'process.ore1')!;
    give({ ore1: 50, mana: 1_000 });
    game.do(smelt);
    expect(game.amounts()).toMatchObject({ ore1: 48, bar1: 1, mana: 995 });
    game.do(smelt, 10);
    expect(game.amounts()).toMatchObject({ ore1: 28, bar1: 11, mana: 945 });
    game.do(smelt, Infinity);
    expect(game.amounts()).toMatchObject({ ore1: 0, bar1: 25, mana: 875 });
    game.do(smelt, Infinity); // nothing left, so nothing happens
    expect(game.amounts().bar1).toBe(25);
  });

  it('should have nine tiers of everything, each needing a bigger step up in level', () => {
    for (const list of [
      game.upgrades,
      game.consumes,
      ...game.buildingLines.map(({ tiers }) => tiers),
      ...game.research.map(({ costs }) => costs),
      ...game.enchantments.map(({ costs }) => costs),
    ]) {
      expect(list.length).toBe(9);
    }
    expect(game.items.length).toBe(5 * 9);
    expect(game.tasks.length).toBe(2 * 3 * 9);
    const gaps = TIER_LEVELS.slice(1).map((level, index) => level - TIER_LEVELS[index]);
    expect(gaps).toEqual([4, 6, 8, 10, 12, 14, 16, 18]);
  });

  it('should stop at level 99', () => {
    expect(levelProgress(1e12)).toMatchObject({ level: 99, xpNeeded: null });
  });

  it('should offer the item after the best one made', () => {
    openSave({ version: 2, crafted: ['staff1', 'amulet3'] });
    expect(game.nextItems().map(({ id }) => id)).toEqual([
      'staff2',
      'tools1',
      'robe1',
      'ring1',
      'amulet4',
    ]);
  });
});

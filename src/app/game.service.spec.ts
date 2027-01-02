import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ALL_ARTEFACTS } from './archaeology.data';
import { AWAY_SPEED } from './away.data';
import { CelebrationService } from './celebration.service';
import { ChallengeService } from './challenge.service';
import { CHALLENGES, MAX_CHALLENGE_RANK, WISDOM_PER_RANK } from './challenges.data';
import { DelveService } from './delve.service';
import { MAX_CRAFTING } from './crafting.data';
import { DEEDS } from './deeds.data';
import { SEAT_IDS } from './divinity.data';
import { FESTIVAL_FINDS } from './festivals.data';
import { JOURNAL_PAGES } from './journal.data';
import { TEXT_COUNT } from './lore.service';
import { CHAINS } from './quest-chains.data';
import { FAMILIARS, MAX_FAMILIAR_LEVEL, familiarLevel, travelForLevel } from './familiars.data';
import { FamiliarService } from './familiar.service';
import {
  BONUS_NAMES,
  BonusId,
  EnchantmentId,
  ITEMS,
  ITEM_LINES,
  ItemId,
  MAGIC_UPGRADES,
  TASKS,
  TIERS,
  ResourceId,
  SECOND_LEVELS,
  STUDIED_EFFECTS,
  TIER_LEVELS,
  TaskId,
  levelProgress,
  xpForLevel,
} from './game.data';
import { GameService } from './game.service';
import { UNLOCKS, UnlockId, wordsFor } from './index.data';
import { MAX_MASTERY, masteryLevel, workForMastery } from './mastery.data';
import { MATERIALS, MasteryService } from './mastery.service';
import { PATHS } from './paths.data';
import { BOOSTS, MAX_BOOST_RANK, SEALS } from './prestige.data';
import { LEVELS_PER_WISDOM, PERKS, PERK_CHOICES, PerkId } from './perks.data';
import { PerkService } from './perk.service';
import { PrestigeService } from './prestige.service';
import { StorageService } from './storage.service';
import { MAX_STUDY_LEVEL, STUDIES, StudyId, footnotesSpentOn, recalledAt } from './studies.data';
import { PLAYING_KEY, SAVE_KEY } from './save.service';
import { RITUALS, RitualId } from './rituals.data';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { Totals, TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { GIFTS } from './waking.data';
import { WakingService } from './waking.service';
import {
  ALL_NOTES,
  MAX_WAYFARING,
  PLACES,
  PlaceId,
  tripsForLevel,
  wayfaringLevel,
  FIRST_LEVEL_SECONDS,
  TRIP_LEARNING,
  TRIP_SHARE,
} from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';
import { WispService } from './wisp.service';

describe('GameService', () => {
  let game: GameService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0); // no rare finds, unless a test wants them
    game = TestBed.inject(GameService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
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
    expect(game.amounts()).toMatchObject({ mana: 0, plant1: 0 });
    expect(game.canAfford(game.cost(game.upgrades[0]))).toBe(false);
  });

  it('should forage 1 herb every 10 seconds until stopped', () => {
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

  it('should turn 1 herb into 5 mana', () => {
    const consume = game.actions[0];
    game.do(consume); // no herbs yet, so nothing happens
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

  it('should buy several at once for the same price as one by one', () => {
    const wisp = game.upgrades[0];
    game.amounts.update((amounts) => ({ ...amounts, mana: 1_000 }));
    for (let i = 0; i < 5; i++) game.buy(wisp);
    const left = game.amounts().mana;

    game.owned.update((owned) => ({ ...owned, wisp: 0 }));
    game.amounts.update((amounts) => ({ ...amounts, mana: 1_000 }));
    game.buy(wisp, 5);
    expect(game.owned().wisp).toBe(5);
    expect(game.amounts().mana).toBe(left);
    expect(game.untilEmpowerment(wisp)).toBe(5);
    expect(TestBed.inject(TotalsService).totals().bought).toBe(10);
  });

  it('should say what several cost together, also if the player can’t pay for them', () => {
    const wisp = game.upgrades[0];
    const total = game.costOfSeveral(wisp, 10);
    expect(game.planUpgrade(wisp, 10).count).toBe(1);
    game.amounts.update((amounts) => ({ ...amounts, mana: total.mana! }));
    expect(game.planUpgrade(wisp, 10)).toEqual({ count: 10, cost: total });
  });

  it('should buy as many as the player can pay for, and never overspend', () => {
    const wisp = game.upgrades[0];
    expect(game.planUpgrade(wisp, Infinity)).toEqual({ count: 1, cost: { mana: 15 } });
    game.buy(wisp, Infinity);
    expect(game.owned().wisp).toBe(0);

    game.amounts.update((amounts) => ({ ...amounts, mana: 1_000 }));
    game.buy(wisp, Infinity);
    expect(game.amounts().mana).toBeGreaterThanOrEqual(0);
    expect(game.canAfford(game.cost(wisp))).toBe(false);
  });

  it('should improve and enchant several levels at once, up to the limit', () => {
    const rich = Object.fromEntries(game.resources.map(({ id }) => [id, 1e15]));
    game.amounts.set(rich as Record<ResourceId, number>);
    const staff = game.items.find(({ id }) => id === 'staff1')!;
    const power = game.enchantments.find(({ id }) => id === 'power')!;
    game.craft(staff);
    game.improve(staff, Infinity);
    game.enchant(staff, power, Infinity);
    expect(game.improvements().staff1).toBe(10);
    expect(game.enchanted().staff1).toEqual({ id: 'power', level: 10 });
    expect(game.planImprovement(staff)).toBeNull();
    expect(TestBed.inject(TotalsService).totals()).toMatchObject({ improved: 10, enchanted: 10 });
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

    reopenAfter(1_800_000);
    expect(game.amounts().mana).toBeCloseTo(5 + (4 + 1_800 * AWAY_SPEED) * 0.5);
    expect(game.amounts().plant1).toBe(90);
    expect(game.taskElapsed()).toBeCloseTo(4);
  });

  it('should only welcome the player back after an hour, but keep what a shorter break made', () => {
    game.toggleTask(game.tasks[0]);
    game.save();
    reopenAfter(3_590_000);
    expect(game.awayReport()).toBeNull();
    expect(game.amounts().plant1).toBe(Math.floor(359 * AWAY_SPEED) + 1); // mastery 5 brings one more
    expect(game.logEntries()[0].text).toBe('You were away for 59m.');

    game.amounts.update((amounts) => ({ ...amounts, plant1: 0 })); // or the store would fill up
    game.save();
    reopenAfter(3_600_000);
    expect(game.awayReport()).toMatchObject({
      seconds: 3_600,
      materials: [{ name: 'Fey dew' }, { name: 'Herbs', gained: game.amounts().plant1 }],
      task: { name: 'Forage herbs', stillWorking: true },
    });
  });

  it('should report on the time that the page was only hidden, but not on a short look away', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get');
    const hideFor = (ms: number) => {
      visibility.mockReturnValue('hidden');
      document.dispatchEvent(new Event('visibilitychange'));
      vi.advanceTimersByTime(ms); // the page keeps ticking, as it does for a while on a phone
      visibility.mockReturnValue('visible');
      document.dispatchEvent(new Event('visibilitychange'));
    };
    game.toggleTask(game.tasks[0]);
    hideFor(30_000);
    expect(game.awayReport()).toBeNull();
    hideFor(1_800_000);
    expect(game.awayReport()).toBeNull();
    game.amounts.update((amounts) => ({ ...amounts, plant1: 0 })); // or the store would fill up
    hideFor(3_600_000);
    expect(game.awayReport()?.materials).toContainEqual({
      name: 'Herbs',
      gained: game.amounts().plant1,
      full: false,
    });
  });

  it('should say how long ago the work ran out', () => {
    game.amounts.update((amounts) => ({ ...amounts, mana: 1_000, log1: 6 }));
    const saw = game.tasks.find(({ id }) => id === 'process.log1')!;
    game.toggleTask(saw);
    game.save();
    reopenAfter(3_600_000);
    const { task } = game.awayReport()!;
    expect(task).toMatchObject({ name: 'Saw pine', stillWorking: false });
    const loops = Math.floor(6 / saw.cost!.log1!);
    expect(task!.idleSeconds).toBeCloseTo(3_600 - (loops * saw.seconds) / AWAY_SPEED, 0);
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
    expect(levelProgress(79, 99)).toEqual({ level: 1, xpIntoLevel: 79, xpNeeded: 80 });
    expect(levelProgress(80, 99)).toEqual({ level: 2, xpIntoLevel: 0, xpNeeded: 88 });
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
    give({ mana: 60, plank1: 2 });
    game.buy(garden);
    expect(game.amounts()).toMatchObject({ mana: 60, plank1: 2 });

    give({ plank1: 3 });
    game.buy(garden);
    expect(game.amounts()).toMatchObject({ mana: 10, plank1: 0 });
    expect(game.cost(garden)).toEqual({ mana: 58, plank1: 4 });
    vi.advanceTimersByTime(20_000);
    expect(game.amounts().plant1).toBeCloseTo(1);
  });

  it('should add a bonus for each rank of research, up to ten without the seals', () => {
    const herbLore = game.research[0];
    give({ mana: 350, plant1: 21 });
    game.learn(herbLore);
    game.learn(herbLore); // rank 2 needs moonpetals, so nothing happens
    expect(game.amounts()).toMatchObject({ mana: 200, plant1: 11 });
    game.do(game.actions[0]);
    expect(game.amounts().mana).toBe(207.5);

    giveEverything();
    for (let i = 0; i < 20; i++) game.learn(herbLore);
    expect(game.ranks().herbLore).toBe(10);
    expect(game.researchCost(herbLore)).toBe(null);
    expect(game.multipliers().herbalism).toBeCloseTo(6);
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
    game.toggleTask(task('gather.log1'));
    vi.advanceTimersByTime(60_500);
    expect(game.amounts().log1).toBe(7); // 12 seconds of work every 10 seconds
  });

  it('should keep skills, research and equipment in the save', () => {
    give({ mana: 1_000, plant1: 10, plank1: 5, bar1: 1 });
    game.learn(game.research[0]);
    game.craft(item('staff1'));
    give({ mana: 1_000, plank1: 2, bar1: 1, timber1: 6, roughGems: 1, metalEssence1: 3 });
    game.improve(item('staff1'));
    game.enchant(item('staff1'), enchantment('power'));
    game.toggleTask(task('gather.log1'));
    vi.advanceTimersByTime(20_500);
    game.save();

    reopenAfter(3_600_000);
    expect(game.ranks().herbLore).toBe(1);
    expect(game.isEquipped(item('staff1'))).toBe(true);
    expect(game.itemName(item('staff1'))).toBe('Pine staff +1');
    expect(game.enchantmentName(item('staff1'))).toBe('Power 1');
    // Mastery 5 brings one more loop, of 10 XP. Two deeds add 1% each.
    expect(game.xp().woodcutting).toBeCloseTo((20 + 3_600 * AWAY_SPEED + 10) * 1.01 ** 2);
    expect(game.awayReport()?.levels[0].name).toBe('Woodcutting');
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

  it('should go on from another tab instead of writing over it', () => {
    game.save();
    const newer = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ ...newer, owned: { ...newer.owned, wisp: 7 } }),
    );
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    vi.advanceTimersByTime(60_000); // this tab is in the background, so it writes nothing
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).owned.wisp).toBe(7);

    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(game.owned().wisp).toBe(7);
    game.save();
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).owned.wisp).toBe(7);
    expect(game.log()[0]).toContain('another tab');
  });

  it('should leave the save to the window that the player is playing in', () => {
    game.save();
    const saved = () => JSON.parse(localStorage.getItem(SAVE_KEY)!);
    const playElsewhere = () => localStorage.setItem(PLAYING_KEY, `other ${Date.now()}`);
    const buyWisps = (wisp: number) => game.owned.update((owned) => ({ ...owned, wisp }));
    const before = localStorage.getItem(SAVE_KEY);
    playElsewhere();
    vi.advanceTimersByTime(11_000); // both windows are in view, but the player is in the other one
    game.save();
    expect(localStorage.getItem(SAVE_KEY)).toBe(before);

    // The player turns to this one, so it goes on from the other, and keeps what they do here.
    const newer = { ...saved(), owned: { ...saved().owned, wisp: 7 } };
    localStorage.setItem(SAVE_KEY, JSON.stringify(newer));
    window.dispatchEvent(new Event('focus'));
    expect(game.owned().wisp).toBe(7);
    buyWisps(8);
    vi.advanceTimersByTime(11_000);
    expect(game.owned().wisp).toBe(8);
    expect(saved().owned.wisp).toBe(8);

    // A window that is gone without a word doesn't stop this one for long.
    playElsewhere();
    buyWisps(9);
    vi.advanceTimersByTime(60_000);
    expect(saved().owned.wisp).toBe(9);
  });

  it('should save at once when the player turns to another window', () => {
    game.owned.update((owned) => ({ ...owned, wisp: 5 }));
    window.dispatchEvent(new Event('blur'));
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).owned.wisp).toBe(5);
    expect(localStorage.getItem(PLAYING_KEY)).toBeTruthy();
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(localStorage.getItem(PLAYING_KEY)).toBeNull();
  });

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
    expect(game.xp()).toEqual({
      foraging: 500,
      woodcutting: 0,
      mining: 1_600,
      alchemy: 0,
      runecrafting: 0,
      refining: 0,
      processing: 0,
    });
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
    expect(game.ranks()).toMatchObject({ herbLore: old ? 0 : 27, masonry: 0 });
    expect(game.improvements()).toMatchObject({ staff1: 10, staff2: 0 });
    expect(game.enchanted()).toEqual({ staff2: { id: 'power', level: 27 } });
  });

  it('should improve an item up to +10, for 15% more each time', () => {
    give({ mana: 1e6, plank1: 1e6, bar1: 1e6, timber1: 1e6 });
    const staff = item('staff1');
    game.improve(staff); // not made yet, so nothing happens
    expect(game.improvements().staff1).toBe(0);

    game.craft(staff);
    expect(game.planImprovement(staff)?.cost).toEqual({ mana: 45, plank1: 2, bar1: 1, timber1: 6 });
    game.improve(staff);
    expect(game.planImprovement(staff)?.cost).toEqual({ mana: 52, plank1: 2, bar1: 1, timber1: 7 });
    expect(game.multipliers().magic).toBeCloseTo(1.275);

    for (let i = 0; i < 20; i++) game.improve(staff);
    expect(game.itemName(staff)).toBe('Pine staff +10');
    expect(game.planImprovement(staff)).toBe(null);
    expect(game.multipliers().magic).toBeCloseTo(1.5);
  });

  it('should add an enchantment on top of the base trait, up to level 10 without the seals', () => {
    giveEverything();
    const staff = item('staff1');
    game.craft(staff);
    const power = enchantment('power');
    expect(game.planEnchantment(staff, power)?.cost).toEqual({
      mana: 300,
      metalEssence1: 3,
      roughGems: 1,
    });
    game.enchant(staff, power);
    expect(game.multipliers().magic).toBeCloseTo(1.55);
    expect(game.planEnchantment(staff, power)?.cost).toMatchObject({
      metalEssence2: 4,
      roughGems: 2,
    });
    for (let i = 0; i < 20; i++) game.enchant(staff, power);
    expect(game.enchantmentName(staff)).toBe('Power 10');
    expect(game.multipliers().magic).toBeCloseTo(1.25 + 3);

    game.enchant(staff, enchantment('swiftness')); // replaces Power
    expect(game.multipliers().magic).toBeCloseTo(1.25);
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.08);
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

    vi.mocked(Math.random).mockReturnValue(0.5);
    TestBed.inject(StorageService).raise('wood', 5);
    game.save();
    reopenAfter(10_000_000 / AWAY_SPEED); // 1,000 loops
    const found = game.amounts().amber; // 4%, and a deed makes that 4.2%
    expect(found).toBeGreaterThan(30);
    expect(found).toBeLessThan(50);
  });

  it('should use up materials on every refining loop, but often fail', () => {
    const refine = task('refine.ore1');
    give({ ore1: 1 });
    game.toggleTask(refine); // needs two, so it doesn't start
    expect(game.activeTask()).toBe(null);

    give({ ore1: 5 });
    game.toggleTask(refine);
    expect(game.successChance(refine)).toBeCloseTo(0.2);
    vi.mocked(Math.random).mockReturnValue(0.79); // the chance is 20%, so 0.8 and up works
    vi.advanceTimersByTime(6_500);
    expect(game.amounts()).toMatchObject({ ore1: 3, metalEssence1: 0, roughGems: 0 });
    expect(game.lastResult()).toBe('failed');
    expect(game.xp().refining).toBe(6); // half as much for a failure

    vi.mocked(Math.random).mockReturnValue(0.85);
    vi.advanceTimersByTime(6_000);
    expect(game.amounts()).toMatchObject({ ore1: 1, metalEssence1: 1 });
    expect(game.xp().refining).toBe(18);
    expect(game.activeTask()).toBe(null);
    expect(game.log().join()).toContain('Stopped: Refine copper');
  });

  it('should sometimes find a rare material while refining, on top of the essence', () => {
    vi.mocked(Math.random).mockReturnValue(0.95); // it works, and 0.9 and up gives a gem
    give({ ore1: 2 });
    game.toggleTask(task('refine.ore1'));
    vi.advanceTimersByTime(6_500);
    expect(game.amounts()).toMatchObject({ ore1: 0, metalEssence1: 1, roughGems: 1 });
  });

  it('should not refine more than the player had while the game was closed', () => {
    give({ log1: 201 });
    game.toggleTask(task('refine.log1'));
    game.save();
    reopenAfter(3_600_000); // 100 loops. 20 would work, and the levels on the way make that 21.
    expect(game.amounts()).toMatchObject({ log1: 1, woodEssence1: 21 });
    expect(game.xp().refining).toBe(21 * 12 + 79 * 6);
    expect(game.activeTask()).toBe(null);
  });

  it('should process materials as a task, using mana too', () => {
    const smelt = task('process.ore1');
    vi.mocked(Math.random).mockReturnValue(0.5);
    give({ ore1: 50, mana: 12 }); // mana for two bars
    game.toggleTask(smelt);
    vi.advanceTimersByTime(60_000);
    expect(game.amounts()).toMatchObject({ ore1: 46, bar1: 2, mana: 2 });
    expect(game.xp().processing).toBe(16);
    expect(game.activeTask()).toBe(null);
  });

  it('should repeat a Magic action, or do as many as the player can afford', () => {
    give({ plant1: 25 });
    game.do(game.actions[0], 10);
    expect(game.amounts()).toMatchObject({ plant1: 15, mana: 50 });
    game.do(game.actions[0], Infinity);
    expect(game.amounts()).toMatchObject({ plant1: 0, mana: 125 });
    game.do(game.actions[0], Infinity); // nothing left, so nothing happens
    expect(game.amounts().mana).toBe(125);
  });

  it('should refine and process quicker, more safely and with more output at higher levels', () => {
    const refine = task('refine.ore1');
    const smelt = task('process.ore1');
    const before = [refine, smelt].map((each) => ({
      seconds: game.loopSeconds(each),
      success: game.successChance(each),
    }));
    game.xp.update((xp) => ({ ...xp, refining: 1e4, processing: 1e4 }));
    [refine, smelt].forEach((each, index) => {
      expect(game.loopSeconds(each)).toBeLessThan(before[index].seconds);
      expect(game.successChance(each)).toBeGreaterThan(before[index].success);
    });
    expect(game.taskYield(smelt)).toBeGreaterThan(1);
  });

  it('should never let refining be certain, and never fail at foraging or chopping', () => {
    game.xp.update((xp) => ({ ...xp, refining: 1e12, mining: 1e12 }));
    game.ranks.update((ranks) => ({ ...ranks, distillation: 9 }));
    expect(game.successChance(task('refine.ore1'))).toBe(0.9);
    expect(game.successChance(task('gather.ore1'))).toBe(1);
    expect(game.successChance(task('gather.plant9'))).toBe(1);
    expect(game.successChance(task('gather.log9'))).toBe(1);
  });

  it('should give extra materials by chance from a yield bonus', () => {
    game.ranks.update((ranks) => ({ ...ranks, forestry: 9 })); // 45% extra
    vi.mocked(Math.random).mockReturnValue(0.6); // 1.45 + 0.6 reaches 2
    game.toggleTask(task('gather.log1'));
    vi.advanceTimersByTime(10_500);
    expect(game.amounts().log1).toBe(2);
  });

  it('should empower an upgrade once the player owns enough', () => {
    const wisp = game.upgrades[0];
    give({ mana: 1e6 });
    for (let i = 0; i < 9; i++) game.buy(wisp);
    game.empower(wisp); // needs 10
    expect(game.output(wisp)).toBe(0.5);
    game.buy(wisp);
    expect(game.nextEmpowerment(wisp)).toEqual({ owned: 10, cost: { mana: 150 } });
    game.empower(wisp);
    game.empower(wisp); // the next one needs 25
    expect(game.output(wisp)).toBe(1);

    game.save();
    reopenAfter(0);
    expect(game.empowered().wisp).toBe(1);
  });

  it('should take discounts off items and research, up to a limit', () => {
    const staff = item('staff1');
    expect(game.craftCost(staff)).toEqual(staff.cost);
    game.ranks.update((ranks) => ({ ...ranks, thrift: 9 })); // 27%
    expect(game.craftCost(staff).mana).toBe(110);

    openSave({
      version: 2,
      crafted: ['staff1', 'hood1', 'robe1'],
      equipped: { hand: 'staff1', head: 'hood1', body: 'robe1' },
      enchanted: {
        staff1: { id: 'scholar', level: 9 },
        hood1: { id: 'scholar', level: 9 },
        robe1: { id: 'scholar', level: 9 },
      },
    });
    expect(game.researchCost(game.research[0])!.mana).toBe(60); // 150, less 60% at most
  });

  it('should have an enchantment for every kind of bonus except those that only research gives', () => {
    const covered = new Set(game.enchantments.map(({ bonus }) => bonus.id));
    const missing = Object.keys(BONUS_NAMES).filter((id) => !covered.has(id as BonusId));
    expect(missing).toEqual(['gathering', 'toolUpkeep', 'trips', 'digLuck', ...STUDIED_EFFECTS]); // only research gives those
  });

  it('should have every tier of everything, with steady steps up in level', () => {
    for (const list of [
      game.upgrades,
      game.actions.filter(({ id }) => id.startsWith('consume')),
      ...game.buildingLines.map(({ tiers }) => tiers),
      ...game.research.map(({ costs }) => costs),
      ...game.enchantments.map(({ costs }) => costs),
    ]) {
      expect(list.length).toBe(TIER_LEVELS.length);
    }
    expect(game.items.length).toBe(27 * 27);
    expect(game.tasks.length).toBe(6 * 3 * 27); // two to gather, and one each to refine, process, brew and carve
    const gaps = TIER_LEVELS.slice(1).map((level, index) => level - TIER_LEVELS[index]);
    expect(gaps).toEqual([
      4, 6, 8, 10, 12, 14, 16, 9, 9, 11, 10, 12, 6, 7, 4, 4, 7, 4, 4, 7, 4, 4, 7, 6, 5, 5,
    ]);
  });

  it('should need less extra XP for each level after the tutorial, and a bit more past 99', () => {
    const needed = (level: number) => {
      let xp = 0;
      for (;;) {
        const progress = levelProgress(xp, 190);
        if (progress.level === level) return progress.xpNeeded!;
        xp += progress.xpNeeded! - progress.xpIntoLevel;
      }
    };
    expect(needed(20) / needed(19)).toBeCloseTo(1.1);
    expect(needed(99) / needed(98)).toBeCloseTo(1.055);
    expect(needed(132) / needed(131)).toBeCloseTo(1.07);
  });

  it('should stop at level 99', () => {
    expect(levelProgress(1e12, 99)).toMatchObject({ level: 99, xpNeeded: null });
  });

  it('should offer the item after the best one made', () => {
    openSave({ version: 2, crafted: ['staff1', 'amulet3'] });
    expect(game.nextItems().map(({ id }) => id)).toEqual([
      'staff2',
      'tools1',
      'lantern1',
      'hood1',
      'circlet1',
      'mask1',
      'spectacles1',
      'robe1',
      'apron1',
      'coat1',
      'cape1',
      'pack1',
      'cloak1',
      'boots1',
      'sandals1',
      'amulet4',
      'talisman1',
      'ring1',
      'band1',
      'signet1',
    ]);
  });

  const totals = () => TestBed.inject(TotalsService).totals();

  it('should count everything made, even after it is spent', () => {
    earnTwentyMana();
    game.buy(game.upgrades[0]);
    vi.advanceTimersByTime(10_000);
    expect(totals()).toMatchObject({ gathered: 4, bought: 1 });
    expect(totals().mana).toBeCloseTo(25);

    game.save();
    reopenAfter(10_000);
    expect(totals().mana).toBeCloseTo(30);
    game.reset();
    expect(totals()).toMatchObject({ gathered: 0, mana: 0 });
  });

  it('should count processing, refining, crafting and research', () => {
    giveEverything();
    vi.mocked(Math.random).mockReturnValue(0.85); // refining works, without a rare find
    for (const id of ['refine.ore1', 'process.ore1'] as TaskId[]) {
      give({ [task(id).produces]: 0 }); // or there's no room
      game.toggleTask(task(id));
      vi.advanceTimersByTime(6_500);
    }
    giveEverything();
    const staff = item('staff1');
    game.craft(staff);
    game.improve(staff);
    game.enchant(staff, enchantment('power'));
    game.learn(game.research[0]);
    expect(totals()).toMatchObject({
      refined: 1,
      processed: 1,
      crafted: 1,
      improved: 1,
      enchanted: 1,
      researched: 1,
    });
  });

  it('should work out totals for a save from before they were kept', () => {
    openSave({
      version: 2,
      savedAt: Date.now(),
      amounts: { mana: 100, plant1: 5, bar1: 2, amber: 9 },
      owned: { wisp: 2, garden1: 1 },
      research: { herbLore: 1 },
      crafted: ['staff1'],
      improvements: { staff1: 1 },
      enchanted: { staff1: { id: 'power', level: 1 } },
    });
    expect(totals()).toEqual({
      animated: 0,
      mana: 100 + 33 + 50 + 150 + 150 + 45 + 300,
      gathered: 5 + 10,
      rewritten: 0,
      processed: 2 + 3 + 6 + 3,
      refined: 3,
      dug: 0,
      helped: 0,
      errands: 0,
      brewed: 0,
      carved: 0,
      inscribed: 0,
      bought: 3,
      empowered: 0,
      researched: 1,
      crafted: 1,
      superb: 0,
      legendary: 0,
      improved: 1,
      enchanted: 1,
      performed: 0,
      cast: 0,
      caught: 0,
      trips: 0,
    });
  });

  it('should give the musical names of a version 2 save their new names', () => {
    openSave({
      version: 2,
      savedAt: Date.now(),
      amounts: { mana: 100 },
      totals: { mana: 500, sung: 12 },
      prestige: {
        rewrites: 3,
        versesEarned: 90,
        echoesEarned: 50,
        unlocks: { refrains: 1, deepBreath: 2, secondVoice: 1, wideArms: 1 },
        runSeconds: 7_000,
        refrains: { runesong: 4, gleaning: 3 },
        leading: ['hearth', 'memory'],
        breath: 1.5,
        songSeconds: { reel: 60, harvest: 50, hearthsong: 40, ballad: 30 },
        deedsDone: ['rewrite1', 'sing10', 'refrains12', 'path1', 'challenge1', 'quick55'],
      },
    });
    expect(totals()).toMatchObject({ mana: 500, performed: 12 });
    const saved = prestige().save();
    expect(saved).toMatchObject({
      rewrites: 3,
      foliosEarned: 90,
      footnotesEarned: 50,
      unlocks: { studies: 1, extraCandle: 2, secondPact: 1, wideArms: 1 },
      studies: { runecraft: 4, gleaning: 3 },
      candles: 1.5,
      ritualSeconds: { hourglass: 60, harvest: 50, moonwell: 40, thirdEye: 30 },
    });
    expect([...saved.pacts].sort()).toEqual(['hearth', 'memory']);
    expect([...saved.deedsDone].sort()).toEqual(
      // The cat comes with the first rewrite, and that finishes the deed for a familiar.
      ['rewrite1', 'ritual10', 'studies12', 'path1', 'challenge1', 'quick55', 'familiar1'].sort(),
    );
  });

  it('should bring back a game from a backup', () => {
    earnTwentyMana();
    game.buy(game.upgrades[0]);
    const backup = game.backup();
    game.reset();
    expect(game.owned().wisp).toBe(0);

    expect(game.restore(backup)).toBe(true);
    expect(game.owned().wisp).toBe(1);
    expect(totals()).toMatchObject({ gathered: 4, bought: 1 });
    reopenAfter(0);
    expect(game.owned().wisp).toBe(1);
  });

  it.each(['', 'null', '7', '{}', '{"version":99,"amounts":{}}', '{"version":2,"amounts":null}'])(
    'should refuse a file that is not a backup: %s',
    (text) => {
      earnTwentyMana();
      expect(game.restore(text)).toBe(false);
      expect(game.amounts().mana).toBe(20);
    },
  );

  it('should finish chapters in order, and keep them after everything is spent', () => {
    const story = TestBed.inject(StoryService);
    const counts = TestBed.inject(TotalsService);
    counts.count('processed', 150); // chapter 2, but chapter 1 comes first
    expect(story.finished()).toBe(0);
    counts.count('gathered', 100);
    vi.advanceTimersByTime(200);
    expect(story.finished()).toBe(2);
    expect(game.log().some((line) => line.includes('Chapter 2'))).toBe(true);

    story.read.set(2);
    game.save();
    reopenAfter(0);
    expect(TestBed.inject(StoryService).hasNew()).toBe(false);
    game.reset();
    expect(TestBed.inject(StoryService).finished()).toBe(0);
  });

  it('should keep the chapters of a save from before the story was spread out', () => {
    const totals = { gathered: 5_000, processed: 160, dug: 5, bought: 80, brewed: 0, carved: 0 };
    const waking = { drawn: 0, given: [], woken: false, omens: 0, name: '' };
    const save = { version: 5, savedAt: Date.now(), amounts: {}, totals, waking, chaptersRead: 4 };
    expect(game.restore(JSON.stringify(save))).toBe(true);
    const story = TestBed.inject(StoryService);
    expect(story.finished()).toBe(4); // the fourth takes 75 purchases
    expect(story.next()?.number).toBe(5);

    game.save();
    reopenAfter(0);
    expect(TestBed.inject(StoryService).finished()).toBe(4);
  });

  it('should begin the second telling’s chapters with the first rewrite, not before', () => {
    reach(LEVEL_55, 9);
    TestBed.inject(TotalsService).count('crafted', 200);
    const story = TestBed.inject(StoryService);
    expect(story.finished()).toBe(9);
    game.rewrite();
    expect(story.finished()).toBe(10);
  });

  it('should remember the last task, to start it again', () => {
    const forage = task('gather.plant1');
    game.toggleTask(forage);
    expect(game.lastTask()).toBe(null);
    game.toggleTask(forage);
    expect(game.lastTask()).toBe(forage);
  });

  it('should work through the queue, passing on the time that is left', () => {
    give({ mana: 100 });
    game.addToQueue(task('gather.log1'), 10); // nothing is going on, so it starts
    expect(game.activeTask()?.id).toBe('gather.log1');
    game.addToQueue(task('process.log1'), 3); // no logs yet, but they will be there in time
    game.addToQueue(task('gather.ore1'), null);
    expect(game.queue().length).toBe(2);
    game.save();

    reopenAfter(100_000 + 12_000 + 30_500); // 10 logs, 3 planks, then 3 loops of mining
    expect(game.amounts()).toMatchObject({ log1: 4, plank1: 2, ore1: 2, mana: 85 });
    expect(game.activeTask()?.id).toBe('gather.ore1');
    expect(game.loopsLeft()).toBe(null);
    expect(game.queue()).toEqual([]);
  });

  it('should hold three tasks, and drop one that the player removes', () => {
    const herbs = task('gather.plant1');
    game.toggleTask(herbs);
    for (let i = 0; i < 5; i++) game.addToQueue(herbs, 10 + i);
    game.addToQueue(task('gather.plant2'), 10); // needs level 5
    game.removeFromQueue(1);
    expect(game.queue().map(({ loops }) => loops)).toEqual([10, 12]);
  });

  it('should drop the active task without putting its rest back, and go on with the queue', () => {
    game.toggleTask(task('gather.plant1'));
    game.addToQueue(task('gather.log1'), 100);
    game.addToQueue(task('gather.ore1'), 10);
    vi.advanceTimersByTime(20_000);
    expect(game.activeTask()?.id).toBe('gather.log1');
    game.dropActive();
    expect(game.activeTask()?.id).toBe('gather.ore1');
    expect(game.queue().map(({ taskId }) => taskId)).toEqual(['gather.plant1']);
    game.removeFromQueue(0);
    game.dropActive();
    expect(game.activeTask()).toBe(null);
    expect(game.queue()).toEqual([]);
  });

  it('should pause the queue when the player stops, until they start it again', () => {
    const herbs = task('gather.plant1');
    game.toggleTask(herbs);
    game.addToQueue(task('gather.log1'), 10);
    game.toggleTask(herbs);
    vi.advanceTimersByTime(20_000);
    expect(game.activeTask()).toBe(null);
    game.startQueue();
    expect(game.activeTask()?.id).toBe('gather.log1');
  });

  it('should do the queue first when a task without a limit is going, and then go back to it', () => {
    game.toggleTask(task('gather.plant1'));
    vi.advanceTimersByTime(5_000);
    game.addToQueue(task('gather.log1'), 10);
    expect(game.activeTask()?.id).toBe('gather.plant1'); // it still finishes its loop
    vi.advanceTimersByTime(6_000);
    expect(game.amounts().plant1).toBe(1);
    expect(game.activeTask()?.id).toBe('gather.log1');
    expect(game.queue()).toEqual([{ taskId: 'gather.plant1', loops: null }]);
    game.save();
    reopenAfter(3_600_000);
    expect(game.xp().woodcutting).toBe(100);
    expect(game.activeTask()?.id).toBe('gather.plant1');
    expect(game.amounts().plant1).toBeGreaterThan(150);
    expect(game.queue()).toEqual([]);
  });

  it('should let the queue wait while the player does something else first', () => {
    game.toggleTask(task('gather.plant1'));
    game.addToQueue(task('gather.log1'), 10);
    vi.advanceTimersByTime(11_000);
    game.toggleTask(task('gather.ore1'));
    game.addToQueue(task('gather.log1'), 100);
    game.toggleTask(task('gather.plant1'));
    expect(game.queuePaused()).toBe(true);
    vi.advanceTimersByTime(60_000);
    expect(game.activeTask()?.id).toBe('gather.plant1');
    game.startQueue();
    vi.advanceTimersByTime(11_000);
    expect(game.activeTask()?.id).toBe('gather.log1');
    // The first one had only just begun, so it goes on. Of the tasks that the player started by
    // hand, only the last one comes back.
    expect(game.queue()).toEqual([
      { taskId: 'gather.log1', loops: 100 },
      { taskId: 'gather.plant1', loops: null },
    ]);
  });

  it('should keep the rest of a queued task when the player starts something else', () => {
    game.addToQueue(task('gather.log1'), 10); // nothing is going on, so it starts
    game.addToQueue(task('gather.ore1'), 5);
    vi.advanceTimersByTime(31_000);
    game.toggleTask(task('gather.plant1'));
    expect(game.queue()).toEqual([
      { taskId: 'gather.log1', loops: 7 },
      { taskId: 'gather.ore1', loops: 5 },
    ]);
    game.toggleTask(task('gather.ore1')); // the player changes their mind again
    expect(game.linedUp().length).toBe(2);
    game.startQueue();
    vi.advanceTimersByTime(11_000);
    expect(game.activeTask()?.id).toBe('gather.log1');
    expect(game.loopsLeft()).toBe(7);
  });

  it('should go on with a queued task that the player stopped', () => {
    game.addToQueue(task('gather.log1'), 10);
    vi.advanceTimersByTime(21_000);
    game.toggleTask(task('gather.log1'));
    vi.advanceTimersByTime(60_000);
    expect(game.activeTask()).toBe(null);
    expect(game.queue()).toEqual([{ taskId: 'gather.log1', loops: 8 }]);
    game.startAgain();
    expect(game.loopsLeft()).toBe(8);
    expect(game.queue()).toEqual([]);

    // One that they started by hand has no limit, and has none the next time either.
    game.toggleTask(task('gather.plant1'));
    game.toggleTask(task('gather.plant1'));
    game.startAgain();
    expect(game.activeTask()?.id).toBe('gather.plant1');
    expect(game.loopsLeft()).toBe(null);
    expect(game.linedUp()).toEqual([{ taskId: 'gather.log1', loops: 8 }]);
  });

  it('should not make a task in a repeating queue shorter when the player stops it', () => {
    game.repeatQueue.set(true);
    game.addToQueue(task('gather.log1'), 10);
    vi.advanceTimersByTime(21_000);
    game.toggleTask(task('gather.log1'));
    expect(game.queue()).toEqual([{ taskId: 'gather.log1', loops: 10 }]);
  });

  it('should never lose a task from the queue, whatever the player taps', () => {
    vi.mocked(Math.random).mockReturnValue(0.5);
    give({ mana: 1e6, plant1: 100, log1: 100, ore1: 100 });
    const ids: TaskId[] = [
      'gather.log1',
      'gather.ore1',
      'gather.plant1',
      'process.log1',
      'refine.plant1',
    ];
    // Simple numbers that look random, but are the same every time.
    let seed = 1;
    const pick = (count: number) => (seed = (seed * 16_807) % 2_147_483_647) % count;
    /** How many loops there are still to do. */
    const left = () =>
      game.queue().reduce((sum, { loops }) => sum + (loops ?? 0), game.loopsLeft() ?? 0);
    let added = 0;
    for (let step = 0; step < 300; step++) {
      const each = task(ids[pick(ids.length)]);
      const before = left();
      const isAdding = pick(5) === 0 && game.canQueue(each);
      if (isAdding) {
        game.addToQueue(each, 3);
        added++;
      } else
        [() => game.toggleTask(each), () => game.startQueue(), () => game.startAgain()][pick(3)]();
      expect(left(), `step ${step}`).toBe(before + (isAdding ? 3 : 0));
      vi.advanceTimersByTime(1_000 * pick(30));
      expect(left()).toBeLessThanOrEqual(before + 3);
    }
    expect(added).toBeGreaterThan(10);
  });

  it('should say what a task has run out of', () => {
    give({ log1: 2, mana: 0 });
    const saw = task('process.log1');
    expect(game.shortOf(saw)).toBe('mana');
    give({ log1: 200, mana: saw.cost!.mana! });
    game.toggleTask(saw);
    vi.advanceTimersByTime(10_000);
    expect(game.log()[0]).toMatch(/^Stopped: .* You have run out of mana\.$/);
  });

  it('should go on with a paused queue when the task before it runs out of materials', () => {
    give({ log1: 2, mana: 1_000 });
    game.toggleTask(task('gather.plant1'));
    game.addToQueue(task('gather.log1'), 10);
    game.toggleTask(task('process.log1'));
    expect(game.queuePaused()).toBe(true);
    vi.advanceTimersByTime(20_000);
    expect(game.activeTask()?.id).toBe('gather.log1');
  });

  it('should not let a task that waits for materials hold up the others', () => {
    game.toggleTask(task('gather.plant1'));
    game.addToQueue(task('process.log1'), 10); // no logs
    vi.advanceTimersByTime(60_000);
    expect(game.activeTask()?.id).toBe('gather.plant1');
    expect(game.queueProblem(game.queue()[0])).toBe('materials');
    give({ log1: 20, mana: 1_000 });
    vi.advanceTimersByTime(11_000);
    expect(game.activeTask()?.id).toBe('process.log1');
  });

  it('should start a waiting task as soon as the endless one has made enough, also while away', () => {
    give({ mana: 1e6 });
    game.toggleTask(task('gather.log1'));
    game.addToQueue(task('process.log1'), 10);
    game.save();
    reopenAfter(3_600_000);
    expect(totals().processed).toBeGreaterThan(0);
    expect(game.xp().processing).toBeGreaterThan(0);
    expect(game.linedUp()).toEqual([]);
    expect(game.activeTask()?.id).toBe('gather.log1');
  });

  it('should do everything that the player lined up, however slowly the materials come in', () => {
    vi.mocked(Math.random).mockReturnValue(0.5); // no loop fails
    give({ mana: 1e6 });
    game.toggleTask(task('gather.log1'));
    game.addToQueue(task('process.log1'), 20); // more than there are logs for
    vi.advanceTimersByTime(60_000);
    while (game.activeTask()?.id !== 'gather.log1') vi.advanceTimersByTime(1_000);
    expect(totals().processed).toBeGreaterThan(0);
    const rest = game.queue()[0];
    expect(rest.taskId).toBe('process.log1');
    expect(rest.loops).toBeGreaterThan(0);
    expect(rest.loops).toBeLessThan(20);
    expect(game.activeTask()?.id).toBe('gather.log1');

    game.save();
    reopenAfter(3_600_000);
    expect(game.linedUp()).toEqual([]);
    expect(totals().processed).toBeGreaterThan(16); // now and then a loop of the 20 fails
    expect(game.activeTask()?.id).toBe('gather.log1');
  });

  it('should let the rest of a task wait at the front of the queue, and others go first', () => {
    give({ log1: 4, mana: 1e6 });
    game.addToQueue(task('process.log1'), 10); // enough for 2
    game.addToQueue(task('gather.ore1'), 3);
    vi.advanceTimersByTime(15_000);
    expect(game.activeTask()?.id).toBe('gather.ore1');
    expect(game.queue()).toEqual([{ taskId: 'process.log1', loops: 8 }]);
    vi.advanceTimersByTime(60_000);
    expect(game.activeTask()).toBe(null);
    give({ log1: 2 });
    vi.advanceTimersByTime(200);
    expect(game.activeTask()?.id).toBe('process.log1');
    expect(game.loopsLeft()).toBe(8);
  });

  it('should not bring back a task without a limit that ran out of materials', () => {
    give({ log1: 2, mana: 1e6 });
    game.toggleTask(task('process.log1'));
    vi.advanceTimersByTime(10_000);
    expect(game.activeTask()).toBe(null);
    expect(game.queue()).toEqual([]);
  });

  it('should go on filling a store after the materials have run out, until it is full', () => {
    vi.mocked(Math.random).mockReturnValue(0.5); // no loop fails
    give({ log1: 2, plank1: 398, mana: 1e6 });
    game.addToQueue(task('process.log1'), null, true);
    vi.advanceTimersByTime(10_000);
    expect(game.queue()).toEqual([{ taskId: 'process.log1', loops: null, untilFull: true }]);
    give({ log1: 200 });
    vi.advanceTimersByTime(60_000);
    expect(game.isFull('plank1')).toBe(true);
    expect(game.activeTask()).toBe(null);
    expect(game.queue()).toEqual([]);
  });

  it('should take what the tasks use off what comes in', () => {
    give({ log1: 100, mana: 1_000 });
    const { cost } = task('process.log1');
    const saw = task('process.log1');
    game.toggleTask(saw);
    expect(game.balance('mana')).toBeCloseTo(-cost!.mana! / game.loopSeconds(saw));
    expect(game.balance('log1')).toBeCloseTo(-cost!.log1! / game.loopSeconds(saw));
    expect(game.balance('plank1')).toBeCloseTo(game.rate('plank1'));
    const before = game.amounts().mana;
    vi.advanceTimersByTime(40_000);
    expect((game.amounts().mana - before) / 40).toBeCloseTo(game.balance('mana'), 0);
    game.toggleTask(saw);
    expect(game.balance('mana')).toBe(0);
  });

  it('should change a task in the queue, and free the stuck queue of an older save', () => {
    openSave({
      version: 5,
      activeTaskId: 'gather.plant1',
      queue: [
        { taskId: 'gather.log1', loops: null },
        { taskId: 'gather.ore1', loops: 100 },
      ],
    });
    expect(game.queue()).toEqual([
      { taskId: 'gather.log1', loops: null, untilFull: true },
      { taskId: 'gather.ore1', loops: 100 },
    ]);
    game.changeQueued(0, 10);
    expect(game.queue()[0]).toEqual({ taskId: 'gather.log1', loops: 10 });
    vi.advanceTimersByTime(11_000);
    expect(game.activeTask()?.id).toBe('gather.log1');
  });

  it('should repeat the queue for as long as the player is away', () => {
    give({ mana: 1e6 });
    game.repeatQueue.set(true);
    game.addToQueue(task('gather.log1'), 10);
    game.addToQueue(task('process.log1'), 100); // runs out after 5
    game.save();
    reopenAfter((10 * 120_000) / AWAY_SPEED); // each round is 100 seconds of chopping and 20 of sawing
    expect(game.xp().woodcutting).toBe(100 * 10);
    expect(totals().gathered).toBe(100);
    expect(game.amounts().log1).toBeLessThan(10);
  });

  it('should wait for materials when nothing in a repeating queue can start', () => {
    game.repeatQueue.set(true);
    game.addToQueue(task('refine.log1'), null);
    vi.advanceTimersByTime(5_000);
    expect(game.activeTask()).toBe(null);
    give({ log1: 2 });
    vi.advanceTimersByTime(200);
    expect(game.activeTask()?.id).toBe('refine.log1');
  });

  it('should ignore a damaged queue', () => {
    openSave({
      version: 2,
      amounts: {},
      queue: [null, { taskId: 'x' }, { taskId: 'gather.log1', loops: -1 }],
    });
    expect(game.activeTask()?.id ?? game.queue()[0].taskId).toBe('gather.log1');
  });

  /** Gets the run to where the first seals can open: every skill at a level, and the chapters. */
  const unlock = (id: UnlockId) => UNLOCKS.find((each) => each.id === id)!;

  function reach(xp: number, chapters: number): void {
    game.xp.set({
      foraging: xp,
      woodcutting: xp,
      mining: xp,
      refining: xp,
      processing: xp,
      alchemy: xp,
      runecrafting: xp,
    });
    const counts = TestBed.inject(TotalsService);
    const waking = TestBed.inject(WakingService);
    for (const { goal } of CHAPTERS.slice(0, chapters)) {
      const { total, amount } = goal;
      if (total === 'drawn') waking.drawn.set(Math.max(waking.drawn(), amount));
      else if (total === 'given') waking.given.set(GIFTS.slice(0, amount).map(({ id }) => id));
      else if (total === 'woken') waking.woken.set(true);
      else if (total === 'ended') waking.epilogue.set(true);
      else if (counts.totals()[total] < amount) counts.count(total, amount);
    }
    // As in a save that is there already. Otherwise a chapter waits for its own telling.
    const story = TestBed.inject(StoryService);
    story.load(Math.max(chapters, story.finished()));
  }
  const prestige = () => TestBed.inject(PrestigeService);
  const challenges = () => TestBed.inject(ChallengeService);
  const LEVEL_55 = xpForLevel(55);

  it('should open the first rewrite at level 41', () => {
    reach(xpForLevel(41) - 1, 9);
    expect(game.canRewrite()).toBe(false);
    reach(xpForLevel(41), 9);
    expect(game.canRewrite()).toBe(true);
    expect(game.sealsReady()).toBe(1);
  });

  it('should not rewrite the myth before every skill and the story are ready', () => {
    reach(LEVEL_55, 8);
    game.rewrite();
    reach(LEVEL_55, 9);
    game.xp.update((xp) => ({ ...xp, mining: 0 }));
    game.rewrite();
    expect(prestige().rewrites()).toBe(0);
    expect(game.levels().foraging.level).toBe(55);
  });

  it('should start a new run, but keep seals, glyphs, totals and the story', () => {
    giveEverything();
    game.craft(item('staff1'));
    game.buy(game.upgrades[0]);
    game.learn(game.research[0]);
    game.addToQueue(task('gather.log1'), 10);
    game.addToQueue(task('gather.log1'), 10);
    reach(LEVEL_55, 9);
    TestBed.inject(TotalsService).count('mana', 1.6e9); // 16 times 100M is worth 3 x 2 glyphs
    const made = totals();
    expect(game.sealsReady()).toBe(1);
    game.rewrite();

    expect(game.amounts()).toMatchObject({ mana: 0, plant1: 0, bar1: 0, amber: 0 });
    expect(game.owned().wisp).toBe(0);
    expect(game.crafted()).toEqual([]);
    expect(game.equipped().hand).toBe(null);
    expect(game.ranks().herbLore).toBe(0);
    expect(game.levels().mining.level).toBe(1);
    expect(game.activeTask()).toBe(null);
    expect(game.queue()).toEqual([]);
    expect(totals()).toEqual({ ...made, rewritten: 1 });
    expect(TestBed.inject(StoryService).finished()).toBe(10); // the next chapter is about starting again
    expect(prestige().seals()).toBe(1);
    expect(prestige().glyphs()).toBe(6);

    reopenAfter(0);
    expect(prestige().rewrites()).toBe(1);
    expect(prestige().glyphs()).toBe(6);
    expect(totals()).toEqual({ ...made, rewritten: 1 });
    game.reset();
    expect(prestige().save()).toMatchObject({ rewrites: 0, seals: 0, glyphsEarned: 0 });
  });

  it('should open every seal that the run has earned, and pay for the same mana only once', () => {
    reach(1e7, 15);
    TestBed.inject(TotalsService).count('mana', 1e8);
    game.rewrite();
    expect(prestige().seals()).toBe(2);
    expect(prestige().glyphsEarned()).toBe(3);
    reach(1e7, 15);
    expect(prestige().glyphsWaiting()).toBe(0);
  });

  it('should multiply what the player already has when they buy boosts', () => {
    prestige().glyphsEarned.set(5);
    const [insight, resonance, haste, bounty] = BOOSTS;
    prestige().buy(insight);
    prestige().buy(resonance);
    prestige().buy(haste);
    prestige().buy(bounty);
    prestige().buy(insight); // the second rank costs 2, and 1 is left
    expect(prestige().glyphs()).toBe(1);
    game.ranks.update((ranks) => ({ ...ranks, attunement: 4 }));
    expect(game.multipliers().magic).toBe(3); // (1 + 4 x 0.25) x 1.5
    expect(game.multipliers()).toMatchObject({ xp: 1.25, taskSpeed: 1.1 });
    expect(game.taskYield(task('gather.log1'))).toBe(1.1);
  });

  it('should ignore damaged prestige data', () => {
    openSave({
      version: 2,
      amounts: {},
      prestige: { seals: 99, glyphsEarned: 'x', boosts: { insight: 99, haste: -1 } },
    });
    expect(prestige().seals()).toBe(SEALS.length);
    expect(prestige().boosts()).toEqual({ insight: 10, resonance: 0, haste: 0, bounty: 0 });
  });

  it('should open the tiers after 10 with the seals, and never before', () => {
    giveEverything();
    give({ mana: 1e20 });
    const loom = game.upgrades[11];
    game.buy(loom);
    expect(game.owned().dreamLoom).toBe(0);
    expect(game.levels().mining.level).toBe(1);

    prestige().seals.set(2);
    game.xp.update((xp) => ({ ...xp, mining: 1e16 }));
    game.buy(loom);
    game.buy(game.upgrades[12]);
    expect(game.owned()).toMatchObject({ dreamLoom: 1, paperMoon: 0 });
    expect(game.levels().mining.level).toBe(119);
    expect(game.isUnlocked(task('gather.ore12'))).toBe(true);
    expect(game.isUnlocked(task('gather.ore13'))).toBe(false);
    for (let i = 0; i < 30; i++) game.learn(game.research[0]);
    expect(game.ranks().herbLore).toBe(12);

    prestige().seals.set(3);
    game.learn(game.research[0]);
    expect(game.ranks().herbLore).toBe(13);

    prestige().seals.set(5);
    expect(game.levels().mining.level).toBe(164);
    expect(game.maxTier()).toBe(20);
    prestige().seals.set(SEALS.length);
    expect(game.levels().mining.level).toBe(200);
    for (let i = 0; i < 30; i++) game.learn(game.research[0]);
    expect(game.ranks().herbLore).toBe(27);
  });

  it('should tell the whole story in order, each goal higher than the last of its kind', () => {
    const last: Record<string, number> = {};
    for (const { goal } of CHAPTERS) {
      // The epilogue opens all at once.
      if (goal.total === 'ended') continue;
      expect(goal.amount).toBeGreaterThan(last[goal.total] ?? 0);
      last[goal.total] = goal.amount;
    }
    for (const { chapter } of SEALS) expect(chapter).toBeLessThanOrEqual(CHAPTERS.length);
  });

  it('should change one run with a path, and keep its reward for ever', () => {
    reach(LEVEL_55, 9);
    game.rewrite('smith'); // paths open with chapter 9, so the first rewrite has them already
    const staff = item('staff3');
    expect(game.craftCost(staff).mana).toBe(staff.cost.mana! / 2);
    expect(game.multipliers().xp).toBe(0.75);
    giveEverything();
    game.craft(staff);
    for (let i = 0; i < 20; i++) game.improve(staff);
    expect(game.improvements().staff3).toBe(15);
    game.save();
    reopenAfter(0);
    expect(game.improvements().staff3).toBe(15);

    reach(LEVEL_55, 10);
    game.rewrite('enchanter');
    expect(prestige().pathsDone()).toEqual(['smith']);
    expect(game.craftCost(staff).mana).toBeCloseTo(
      // The path's reward, two deeds about improving items, and Crafting level 2.
      Math.ceil(staff.cost.mana! * 0.9 * 0.98 * 0.97 * 0.998),
    );
    giveEverything();
    game.craft(staff);
    game.enchant(staff, enchantment('power'));
    const bonus = game.enchantmentBonus(staff);
    expect(bonus?.id).toBe('magic');
    expect(bonus?.amount).toBeCloseTo(0.42);
    for (let i = 0; i < 20; i++) game.improve(staff);
    expect(game.improvements().staff3).toBe(5);
  });

  it('should change what each source makes on the other paths', () => {
    prestige().path.set('herbalist');
    expect(game.multipliers()).toMatchObject({ herbalism: 3, magic: 0.75 });
    prestige().path.set('forester');
    expect(game.multipliers()).toMatchObject({ buildings: 3, taskSpeed: 0.9 });
  });

  it('should finish a challenge only when every skill has gone far enough', () => {
    const LEVEL_90 = 4e6;
    reach(LEVEL_55, 16);
    game.rewrite(null, 'wildLands');
    expect(game.multipliers().buildings).toBe(0.25);
    reach(LEVEL_55, 16);
    game.rewrite(null, 'wildLands'); // too early, so there is no reward
    expect(challenges().total()).toBe(0);

    reach(LEVEL_90, 16);
    game.save();
    reopenAfter(0);
    game.rewrite();
    expect(challenges().ranks()).toMatchObject({ wildLands: 1, bareHands: 0 });
    expect(prestige().challenge()).toBe(null);
    expect(game.queuePlaces()).toBe(4);
  });

  it('should make each rank of a challenge harder, and give half a wisdom from rank 3 on', () => {
    const LEVEL_90 = 4e6;
    reach(LEVEL_90, 16);
    for (let rank = 1; rank <= MAX_CHALLENGE_RANK; rank++) {
      game.rewrite(null, 'wildLands');
      expect(prestige().currentChallenge()?.rank).toBe(rank);
      expect(challenges().ranks().wildLands).toBe(rank - 1);
      expect(game.queuePlaces()).toBe(3 + Math.min(2, rank - 1));
      expect(perks().earned()).toBe(Math.floor(Math.max(0, rank - 3) * WISDOM_PER_RANK));
      reach(LEVEL_90, 16);
    }
    expect(prestige().currentChallenge()?.effects.gathering).toBe(0.4);
    game.rewrite(null, 'wildLands');
    expect(game.log().join()).toContain('Wild lands: rank 10 done. Half a point of wisdom');

    reach(LEVEL_90, 16);
    game.rewrite(); // once more, only for fun
    expect(challenges().ranks().wildLands).toBe(MAX_CHALLENGE_RANK);
    expect(perks().earned()).toBe(4);
    perks().learn(PERKS.find(({ id }) => id === 'brighterLure')!);
    game.save();
    reopenAfter(0);
    expect(challenges().ranks().wildLands).toBe(MAX_CHALLENGE_RANK);
    expect(perks().has('brighterLure')).toBe(true);
    game.reset();
    expect(challenges().total()).toBe(0);
  });

  it('should make every rank of every challenge harder than the one before', () => {
    for (const { ranks } of CHALLENGES) {
      expect(ranks.length).toBe(MAX_CHALLENGE_RANK);
      const strength = ranks.map(({ effects }) =>
        Object.values(effects).reduce((sum, factor) => sum + factor, 0),
      );
      for (let i = 1; i < strength.length; i++) {
        expect(strength[i]).toBeLessThan(strength[i - 1]);
      }
    }
  });

  it('should turn the five ranks of an older save into ten, with the same rewards', () => {
    challenges().load({ challengesDone: ['bareHands'] });
    expect(challenges().ranks()).toMatchObject({ bareHands: 2, wildLands: 0 });
    challenges().load({
      challengesDone: ['bareHands', 'wildLands'],
      challengeRanks: { bareHands: 5, wildLands: 2 },
    });
    expect(challenges().ranks()).toMatchObject({ bareHands: 10, wildLands: 4 });
    expect(challenges().wisdom()).toBe(4 + 1);
    const progress = { bareHands: 99, silentTower: -1, wildLands: 'x' as never };
    challenges().load({ challengeProgress: progress, challengesDone: ['wildLands'] });
    expect(challenges().ranks()).toMatchObject({ bareHands: 10, silentTower: 0, wildLands: 0 });
  });

  it('should let the challenge of an older save go on, as hard and with the same reward', () => {
    reach(4e6, 16);
    const old = { challenge: 'wildLands', challengeRanks: { wildLands: 1 } } as const;
    prestige().load(old);
    expect(prestige().currentChallenge()?.effects).toEqual({ buildings: 0, gathering: 0.8 });
    prestige().load(JSON.parse(JSON.stringify(prestige().save())));
    expect(prestige().currentChallenge()?.rank).toBe(4);
    prestige().collect({ average: 90, lowest: 90 }, 0);
    expect(challenges().ranks().wildLands).toBe(4);
    expect(challenges().wisdom()).toBe(1);
  });

  it('should weaken items and refining in the other challenges', () => {
    giveEverything();
    game.craft(item('staff1'));
    prestige().challengeRank.set(2);
    prestige().challenge.set('bareHands');
    expect(game.multipliers().magic).toBe(1.125);
    prestige().challenge.set('silentTower');
    expect(game.multipliers().magic).toBe(0);
    prestige().challenge.set('brittleGlass');
    expect(game.successChance(task('refine.ore1'))).toBeCloseTo(0.1);
  });

  it('should buy Magic upgrades by itself, but only when they are cheap', () => {
    give({ mana: 2_000 });
    vi.advanceTimersByTime(200);
    expect(game.owned().wisp).toBe(0);
    challenges().load({ challengesDone: ['silentTower'] });
    vi.advanceTimersByTime(200);
    expect(game.owned().wisp).toBe(2); // 15 and 18, and the third costs 20
    prestige().autoBuy.set(false);
    give({ mana: 1e6 });
    vi.advanceTimersByTime(200);
    expect(game.owned().wisp).toBe(2);
  });

  it('should put on the best items for each task by itself', () => {
    giveEverything();
    for (const id of ['staff1', 'tools1', 'hood1', 'circlet1'] as ItemId[]) game.craft(item(id));
    challenges().load({ challengesDone: ['bareHands'] });
    game.toggleTask(task('refine.log1'));
    expect(game.equipped()).toMatchObject({ hand: 'tools1', head: 'circlet1', body: null });
    game.toggleTask(task('refine.log1'));
    expect(game.equipped()).toMatchObject({ hand: 'staff1', head: 'hood1' });
  });

  it('should put on the ten best rings for each task by itself', () => {
    giveEverything();
    const rings = game.items.filter(({ slot, tier }) => slot === 'finger' && tier <= 6);
    for (const ring of rings) game.craft(ring);
    challenges().load({ challengesDone: ['bareHands'] });
    const names = () => game.wornRings().map(({ id }) => id);
    game.toggleTask(task('gather.log1'));
    expect(names()).toHaveLength(10);
    expect(names()).toEqual(expect.arrayContaining(['ring6', 'band6', 'signet5']));
    expect(names()).not.toContain('signet6'); // raises buildings, which a task doesn't need
    game.toggleTask(task('gather.log1'));
    expect(names()).toEqual(expect.arrayContaining(['band3', 'band5', 'signet2', 'signet6']));
  });

  it('should give half of a lasting reward at rank 1', () => {
    giveEverything();
    for (const id of ['staff1', 'tools1', 'hood1', 'circlet1'] as ItemId[]) game.craft(item(id));
    challenges().load({ challengeProgress: { bareHands: 1, brittleGlass: 1 } });
    game.toggleTask(task('refine.log1'));
    expect(game.equipped()).toMatchObject({ hand: 'tools1', head: 'hood1' });
    game.xp.update((xp) => ({ ...xp, refining: 1e12 }));
    game.ranks.update((ranks) => ({ ...ranks, distillation: 9 }));
    expect(game.successChance(task('refine.ore1'))).toBe(0.93);
  });

  it('should let refining reach 95% after Brittle glass', () => {
    challenges().load({ challengesDone: ['brittleGlass'] });
    game.xp.update((xp) => ({ ...xp, refining: 1e12 }));
    game.ranks.update((ranks) => ({ ...ranks, distillation: 9 }));
    expect(game.successChance(task('refine.ore1'))).toBe(0.95);
  });

  it('should gather a second material for each tier, partway to the next one', () => {
    const berries = game.tasks.find(({ id }) => id === 'gather.berry1')!;
    expect(game.canStart(berries)).toBe(false); // needs level 3

    game.xp.update((xp) => ({ ...xp, foraging: 1_000 }));
    game.toggleTask(berries);
    vi.advanceTimersByTime(12_000);
    expect(game.amounts().berry1).toBe(1);
    expect(TestBed.inject(TotalsService).totals().gathered).toBe(1);

    SECOND_LEVELS.forEach((level, index) => {
      expect(level).toBeGreaterThan(TIER_LEVELS[index]);
      expect(level).toBeLessThan(TIER_LEVELS[index + 1] ?? 200);
    });
  });

  it('should improve items with a second material from the tier below', () => {
    const [first, , , fourth] = game.items; // staffs
    expect(game.planImprovement(first)?.cost.timber1).toBe(6);
    expect(game.planImprovement(fourth)?.cost.timber3).toBe(12);
    game.improvements.update((levels) => ({ ...levels, [first.id]: 5 }));
    expect(game.planImprovement(first)?.cost.timber1).toBe(13); // 6 x 1.15 five times, rounded up
  });

  it('should gather more in each loop after Full baskets', () => {
    const baskets = game.research.find(({ id }) => id === 'baskets')!;
    const herbs = game.tasks[0];
    game.amounts.update((amounts) => ({
      ...amounts,
      mana: 600,
      berry1: 15,
      timber1: 15,
      stone1: 15,
    }));
    game.learn(baskets);
    expect(game.taskYield(herbs)).toBeCloseTo(1.1);
  });

  it('should keep up to ten words of a telling as folios, and turn the rest into footnotes', () => {
    reach(xpForLevel(89), 13);
    const words = wordsFor(7 * xpForLevel(89));
    expect(words).toBe(34);
    expect(game.wordsWaiting()).toEqual({ folios: 10, footnotes: 24 });
    game.rewrite();
    expect(prestige().folios()).toBe(10);
    expect(prestige().footnotesEarned()).toBe(24);

    game.unlock(unlock('memory'));
    expect(prestige().folios()).toBe(6);
    expect(prestige().foliosKept()).toBe(14);
    game.save();
    reopenAfter(0);
    expect(prestige().save()).toMatchObject({ foliosEarned: 11, footnotesEarned: 24 }); // a deed gave 1
    expect(prestige().foliosKept()).toBe(14);
  });

  it('should use unlocks from the Index straight away and in every later run', () => {
    prestige().foliosEarned.set(100);
    for (let i = 0; i < 2; i++) game.unlock(unlock('headStart'));
    game.unlock(unlock('keptNotes'));
    game.unlock(unlock('wideArms'));
    expect(prestige().folios()).toBe(100 - 3 - 5 - 4 - 4);
    expect(game.lowestLevel()).toBe(10);
    expect(game.ranks().herbLore).toBe(1);
    expect(game.taskYield(task('gather.ore1'))).toBeCloseTo((1 + 0.05 + 0.1) * 1.25);
    // What the Index gave isn't worth words again.
    expect(game.wordsWaiting()).toEqual({ folios: 0, footnotes: 0 });

    reach(LEVEL_55, 9);
    game.rewrite();
    expect(game.lowestLevel()).toBe(10);
    expect(game.ranks().herbLore).toBe(1);
    game.reset();
    expect(game.lowestLevel()).toBe(1);
    expect(game.ranks().herbLore).toBe(0);
  });

  it('should turn every word into a footnote once the whole Index is paid for', () => {
    prestige().foliosEarned.set(1_000);
    const xp = 7 * xpForLevel(90);
    expect(prestige().shareWords(xp).folios).toBe(0);
    expect(prestige().shareWords(xp).footnotes).toBe(wordsFor(xp));
  });

  it('should give as many words for a level as the older levels did, and few for XP past the last', () => {
    const words = (level: number) => wordsFor(7 * xpForLevel(level));
    // What they were worth in version 5 of the save.
    for (const [level, before] of [
      [41, 6],
      [89, 30],
      [115, 85],
      [145, 373],
      [175, 1_198],
      [200, 3_109],
    ]) {
      expect(words(level) / before).toBeGreaterThan(0.75);
      expect(words(level) / before).toBeLessThan(1.25);
    }
    const most = 7 * xpForLevel(99);
    expect(wordsFor(10 * most, most)).toBeLessThan(2.3 * wordsFor(most));
  });

  it('should give older saves the words for the seals they have opened', () => {
    openSave({ version: 2, prestige: { rewrites: 2, seals: 2 } });
    // Level 55 is worth 10 words and level 89 is worth 34.
    expect(prestige().foliosEarned()).toBe(20 + 1); // and the first deed gives 1
    expect(prestige().footnotesEarned()).toBe(24);
    game.save();
    reopenAfter(0);
    expect(prestige().foliosEarned()).toBe(21); // only once
  });

  const study = (id: StudyId) => STUDIES.find((each) => each.id === id)!;
  /** Gives the player studies, all at the same level. */
  function giveStudies(level: number): void {
    prestige().foliosEarned.set(200);
    game.unlock(unlock('studies'));
    prestige().footnotesEarned.set(12 * footnotesSpentOn(level));
    prestige().raiseLowest();
  }

  it('should raise studies with footnotes, once the Index has opened them', () => {
    prestige().footnotesEarned.set(4);
    prestige().raise(study('gleaning'));
    expect(prestige().studies().gleaning).toBe(0);

    prestige().foliosEarned.set(8);
    game.unlock(unlock('studies'));
    for (let i = 0; i < 3; i++) prestige().raise(study('gleaning'));
    expect(prestige().studies().gleaning).toBe(2); // 1 + 2 footnotes, and the next one costs 3
    expect(prestige().footnotes()).toBe(1);
    game.save();
    reopenAfter(0);
    expect(prestige().studies().gleaning).toBe(2);
    expect(prestige().footnotes()).toBe(1);
  });

  it('should recall studies one level at a time, also while the game is closed', () => {
    giveStudies(3);
    expect(prestige().footnotes()).toBe(0);
    expect(prestige().effects().xp).toBe(1);
    vi.advanceTimersByTime(5 * 60_000 + 1_000);
    expect(prestige().effects().xp).toBeCloseTo(1.02);
    game.save();
    reopenAfter(10 * 60_000);
    expect(prestige().effects().xp).toBeCloseTo(1.04);
    prestige().pass(24 * 3_600);
    expect(prestige().effects().xp).toBeCloseTo(1.06); // no further than the level that was bought

    reach(LEVEL_55, 9);
    game.rewrite();
    expect(prestige().effects().xp).toBe(1);
    expect(prestige().studies().oldLessons).toBe(3);
  });

  it('should count each part of the time away with the levels recalled by then', () => {
    giveStudies(2);
    game.owned.update((owned) => ({ ...owned, wisp: 1 }));
    prestige().makePact('hearth');
    game.save();
    reopenAfter(20 * 60_000);
    // 5 minutes without, 10 with one level, and 5 with two. Hearth leads, so each adds 4%.
    expect(game.amounts().mana).toBeCloseTo(AWAY_SPEED * 0.5 * 60 * (5 + 10 * 1.04 + 5 * 1.08));
  });

  it('should make everything better that a study is about, twice as much with a pact', () => {
    giveStudies(10);
    game.amounts.update((amounts) => ({ ...amounts, plank1: 1e3, bar1: 1e3, mana: 1e6 }));
    prestige().pass(recalledAt(10));
    expect(game.taskYield(task('gather.log1'))).toBeCloseTo(1.4);
    expect(game.taskYield(task('refine.log1'))).toBeCloseTo(1.4);
    expect(game.taskYield(task('process.log1'))).toBeCloseTo(1.4);
    expect(game.multipliers().magic).toBeCloseTo(1.2);
    expect(game.multipliers().rareFinds).toBeCloseTo(1.2);
    expect(game.researchCost(game.research[0])?.mana).toBe(125); // 150 / 1.2
    expect(game.craftCost(item('staff1')).mana).toBe(125);

    prestige().makePact('memory');
    expect(game.multipliers().xp).toBeCloseTo(1.4);
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.2);
    game.unlock(unlock('secondPact'));
    prestige().makePact('hand');
    expect(game.multipliers().xp).toBeCloseTo(1.4);
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.4);
  });

  const ritual = (id: RitualId) => RITUALS.find((each) => each.id === id)!;

  it('should perform a ritual for ten minutes, using one of three candles', () => {
    game.perform(ritual('hourglass'));
    expect(prestige().effects().taskSpeed).toBe(1); // rituals start with the first rewrite

    prestige().rewrites.set(1);
    game.perform(ritual('hourglass'));
    game.perform(ritual('thirdEye'));
    expect(prestige().candles()).toBe(1);
    expect(totals().performed).toBe(2);
    expect(game.multipliers()).toMatchObject({ taskSpeed: 1.5 * 1.02, xp: 1.5 * 1.02 });
    game.perform(ritual('hourglass')); // makes it last twice as long
    game.perform(ritual('harvest')); // out of candles
    expect(prestige().effects().gathering).toBe(1);

    vi.advanceTimersByTime(10 * 60_000 + 1_000);
    // The cat came with the rewrite, and the deed for a familiar gives 1% XP.
    expect(game.multipliers()).toMatchObject({ taskSpeed: 1.5 * 1.02, xp: 1.01 * 1.02 });
    game.save();
    reopenAfter(10 * 60_000);
    expect(game.multipliers().taskSpeed).toBeCloseTo(1.02);
    expect(prestige().candles()).toBeCloseTo(1, 1); // one for every 20 minutes
    prestige().pass(24 * 3_600);
    expect(prestige().candles()).toBe(3);
    prestige().foliosEarned.set(4);
    game.unlock(unlock('extraCandle'));
    prestige().pass(24 * 3_600);
    expect(prestige().candles()).toBe(4);
  });

  it('should end a ritual at the right moment while the game is closed', () => {
    prestige().rewrites.set(1);
    game.owned.update((owned) => ({ ...owned, wisp: 1 }));
    game.perform(ritual('moonwell'));
    game.save();
    reopenAfter(1_200_000);
    // 10 minutes at twice the mana, then 10 without the ritual.
    expect(game.amounts().mana).toBeCloseTo(AWAY_SPEED * 0.5 * 60 * (10 * 2 + 10));
  });

  it('should give folios for a deed, but only once', () => {
    reach(LEVEL_55, 9);
    game.rewrite();
    const { folios } = game.wordsWaiting();
    expect(folios).toBe(0);
    const before = prestige().folios();
    vi.advanceTimersByTime(1_000);
    expect(prestige().deedsDone()).toContain('rewrite1');
    expect(prestige().folios()).toBe(before + 1);
    expect(game.log().join()).toMatch(/\d+ deeds done/); // reach() finishes several at once

    game.save();
    reopenAfter(10_000);
    expect(prestige().folios()).toBe(before + 1);
  });

  it('should give a small bonus for an early deed, for ever', () => {
    const speed = () => game.multipliers().taskSpeed;
    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(100_500);
    expect(prestige().deedsDone()).toEqual(['gather10']);
    expect(prestige().hasNewDeeds()).toBe(true);
    expect(game.log().join()).toContain('Deed done: A full pocket (+2% materials gathered).');
    expect(game.taskYield(game.tasks[0])).toBeCloseTo(1.02);
    expect(speed()).toBe(1);

    reach(LEVEL_55, 9);
    vi.advanceTimersByTime(1_000);
    expect(speed()).toBeCloseTo(1.01 ** 3 * 1.02);
    game.rewrite();
    expect(speed()).toBeCloseTo(1.01 ** 3 * 1.02);

    game.save();
    reopenAfter(1_000);
    expect(speed()).toBeCloseTo(1.01 ** 3 * 1.02);
  });

  it('should see what the player wears and has enchanted for the deeds', () => {
    const rich = Object.fromEntries(game.resources.map(({ id }) => [id, 1e15]));
    game.amounts.set(rich as Record<ResourceId, number>);
    for (const id of ['staff1', 'hood1', 'robe1', 'boots1']) game.craft(item(id as ItemId));
    expect(game.deedState()).toMatchObject({ slotsFilled: 4, outfitTier: 0 });
    game.craft(item('amulet1'));
    game.enchant(item('amulet1'), enchantment('power'));
    expect(game.deedState()).toMatchObject({ slotsFilled: 5, outfitTier: 0, enchantmentKinds: 1 });
    game.craft(item('cape1'));
    expect(game.deedState()).toMatchObject({ slotsFilled: 6, outfitTier: 1 });
    expect(game.deedState()).toMatchObject({ ringsWorn: 0, ringTier: 0 });
    for (const tier of [2, 3, 4, 5, 6] as const) {
      game.craft(item(`ring${tier}`));
      game.craft(item(`signet${tier}`));
    }
    expect(game.deedState()).toMatchObject({ slotsFilled: 6, ringsWorn: 10, ringTier: 2 });
  });

  it('should wear up to ten rings beside the amulet', () => {
    const rich = Object.fromEntries(game.resources.map(({ id }) => [id, 1e15]));
    game.amounts.set(rich as Record<ResourceId, number>);
    game.craft(item('amulet1'));
    const rings = game.items.filter(({ slot, tier }) => slot === 'finger' && tier <= 4);
    expect(rings).toHaveLength(12);
    for (const ring of rings) game.craft(ring);

    // The last two went on in place of the weakest ones of their kind.
    const spare = game.items.find(
      (each) => each.slot === 'finger' && game.isCrafted(each) && !game.isEquipped(each),
    )!;
    expect(game.wornRings()).toHaveLength(10);
    expect(game.isEquipped(rings[10])).toBe(true);
    expect(spare.tier).toBeLessThan(3);
    expect(game.isEquipped(item('amulet1'))).toBe(true);
    game.toggleEquipped(spare); // no finger is free
    expect(game.isEquipped(spare)).toBe(false);
    game.toggleEquipped(rings[10]);
    game.toggleEquipped(spare);
    expect(game.isEquipped(spare)).toBe(true);

    const worn = game.wornRings();
    game.save();
    reopenAfter(1_000);
    expect(game.wornRings()).toEqual(worn);
  });

  it('should take a share of the total for a drawback, however good the ring gets', () => {
    openSave({ version: 3, crafted: ['robe1', 'signet1'], equipped: { body: 'robe1' }, rings: [] });
    const { xp, taskSpeed } = game.multipliers();
    game.toggleEquipped(item('signet1'));
    expect(game.multipliers().xp).toBeCloseTo(xp * 0.95);
    expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed + 0.1);
    game.improvements.update((all) => ({ ...all, signet1: 10 }));
    expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed + 0.2);
    expect(game.multipliers().xp).toBeCloseTo(xp * 0.95);
  });

  it('should give a ring a quarter of an enchantment', () => {
    openSave({
      version: 3,
      crafted: ['ring1', 'amulet1'],
      enchanted: { ring1: { id: 'power', level: 2 }, amulet1: { id: 'power', level: 2 } },
    });
    const [amulet, ring] = [item('amulet1'), item('ring1')].map(
      (each) => game.enchantmentBonus(each)!.amount,
    );
    expect(ring).toBeCloseTo(amulet / 4);
  });

  it('should fill the fingers of a save from when there was one ring', () => {
    const crafted = Array.from({ length: 14 }, (_, index) => `ring${index + 1}`);
    openSave({ version: 3, crafted: [...crafted, 'amulet1'], equipped: { charm: 'ring11' } });
    expect(game.wornRings().map(({ tier }) => tier)).toEqual([5, 6, 7, 8, 10, 12, 15, 18, 21, 24]);
    expect(game.equipped().charm).toBeNull();
    expect(game.log().join()).toContain('ten rings');
    game.save();
    reopenAfter(1_000);
    expect(game.log().join()).not.toContain('ten rings');
  });

  it('should learn about a material from all three kinds of work with it', () => {
    const mastery = TestBed.inject(MasteryService);
    expect(MATERIALS.length).toBe(6 * 27);
    game.toggleTask(task('gather.plant1'));
    vi.advanceTimersByTime(90_500); // 9 loops of 10 seconds
    expect(mastery.level('plant1')).toBe(1);
    expect(mastery.level('plant2')).toBe(0);

    give({ mana: 1_000, plant1: 1_000 });
    const before = mastery.progress('plant1');
    game.toggleTask(task('refine.plant1'));
    vi.advanceTimersByTime(10_000);
    expect(mastery.progress('plant1')).toBeGreaterThan(before);
  });

  it('should help the tasks with a material more at each step of its mastery', () => {
    const mastery = TestBed.inject(MasteryService);
    const at = (level: number) => mastery.load({ ore1: workForMastery(level) });
    const mine = task('gather.ore1');
    const refine = task('refine.ore1');
    const seconds = game.loopSeconds(mine);
    at(5);
    expect(game.loopSeconds(mine)).toBeCloseTo(seconds / 1.05);
    expect(game.loopSeconds(task('gather.log1'))).toBe(task('gather.log1').seconds);
    at(14);
    const failing = [mine, refine].map((each) => 1 - game.successChance(each));
    expect(Math.min(...failing)).toBeGreaterThan(0);
    at(15);
    [mine, refine].forEach((each, index) =>
      expect(1 - game.successChance(each)).toBeCloseTo(failing[index] / 2),
    );
    at(39);
    expect(game.taskYield(mine)).toBeCloseTo(1.2);
    at(40);
    expect(game.taskYield(mine)).toBeCloseTo(1.4);
  });

  it('should use no materials for one loop in ten from mastery 35, but still their mana', () => {
    const mastery = TestBed.inject(MasteryService);
    const refine = task('refine.plant1');
    const each = refine.cost!.plant1!;
    const used = (level: number) => {
      mastery.load({ plant1: workForMastery(level) });
      give({ mana: 1_000, plant1: 100 });
      const mana = game.amounts().mana;
      // 0 makes nothing extra, so only whole loops are free.
      vi.spyOn(Math, 'random').mockReturnValue(0);
      (game as unknown as { makeLoops(of: typeof refine, loops: number): void }).makeLoops(
        refine,
        10,
      );
      expect(mana - game.amounts().mana).toBeCloseTo(10 * (refine.cost!.mana ?? 0));
      return 100 - game.amounts().plant1;
    };
    expect(used(34)).toBe(10 * each);
    expect(used(35)).toBe(9 * each);
  });

  it('should reward mastery for every task too, and keep it when the myth is rewritten', () => {
    const mastery = () => TestBed.inject(MasteryService);
    const herbs = task('gather.plant1');
    mastery().load({ plant1: workForMastery(10) });
    expect(game.taskYield(herbs)).toBeCloseTo(1.2);
    expect(game.taskYield(task('refine.plant1'))).toBeCloseTo(1.2);
    expect(game.taskYield(task('gather.log1'))).toBe(1);
    expect(game.multipliers()).toMatchObject({ xp: 1, taskSpeed: 1 });
    mastery().load({ plant1: workForMastery(25), log1: workForMastery(50) });
    expect(game.multipliers()).toMatchObject({ xp: 1.02, taskSpeed: 1.01 });

    game.save();
    reopenAfter(0);
    expect(mastery().total()).toBe(75);
    reach(LEVEL_55, 9);
    game.rewrite();
    expect(mastery().total()).toBe(75);
    game.reset();
    expect(mastery().total()).toBe(0);
  });

  it('should turn work into mastery levels, up to the highest', () => {
    expect(masteryLevel(0)).toBe(0);
    for (const level of [1, 10, MAX_MASTERY]) {
      expect(masteryLevel(workForMastery(level))).toBe(level);
      expect(masteryLevel(workForMastery(level) - 1)).toBe(level - 1);
    }
    expect(masteryLevel(1e12)).toBe(MAX_MASTERY);
  });

  it('should let up to three wisps wait, also while the game is closed', () => {
    const wisps = () => TestBed.inject(WispService).waiting();
    vi.advanceTimersByTime(89_000);
    expect(wisps()).toBe(0);
    vi.advanceTimersByTime(2_000);
    expect(wisps()).toBe(1);
    vi.advanceTimersByTime(300_000); // Math.random() gives 0, so the gap is the shortest one
    expect(wisps()).toBe(2);

    game.save();
    reopenAfter(24 * 3_600_000);
    expect(wisps()).toBe(3);
    game.catchWisp();
    expect(wisps()).toBe(2);
    vi.advanceTimersByTime(299_000);
    expect(wisps()).toBe(2);
    vi.advanceTimersByTime(2_000);
    expect(wisps()).toBe(3);
  });

  it('should bring mana, materials or a part of a candle with a wisp', () => {
    expect(game.catchWisp()).toBe(null);
    const waiting = TestBed.inject(WispService).waiting;
    waiting.set(3);
    expect(game.catchWisp()).toBe('+25 Mana'); // the least it brings
    game.owned.update((owned) => ({ ...owned, wisp: 2 })); // 1 mana a second
    game.catchWisp();
    expect(game.amounts().mana).toBe(25 + 180);
    vi.mocked(Math.random).mockReturnValue(0.99);
    expect(game.catchWisp()).toBe('+13 Herbs'); // two minutes of 10-second loops, with some momentum

    prestige().rewrites.set(1);
    prestige().candles.set(1);
    waiting.set(1);
    expect(game.catchWisp()).toContain('candle');
    expect(prestige().candles()).toBe(1.25);
    expect(totals().caught).toBe(4);
  });

  it('should celebrate good news for a few seconds', () => {
    const shown = () => TestBed.inject(CelebrationService).shown();
    const titles = () => shown().map(({ title }) => title);
    game.xp.update((xp) => ({ ...xp, foraging: xpForLevel(5) - 1 }));
    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(10_500);
    expect(shown()).toEqual([
      expect.objectContaining({
        title: 'Foraging level 5',
        big: true,
        text: 'New: Forage moonpetals',
      }),
    ]);
    game.xp.update((xp) => ({ ...xp, foraging: xpForLevel(6) - 1 }));
    vi.advanceTimersByTime(7_200);
    expect(titles()).toEqual([]); // the first has gone, and the next loop isn't over yet
    vi.advanceTimersByTime(2_800);
    expect(titles()).toEqual(['Foraging level 6']);
    vi.advanceTimersByTime(3_600);
    expect(titles()).toEqual([]);
  });

  it('should show three celebrations at most, and only the ones that the player wants', () => {
    const service = TestBed.inject(CelebrationService);
    const keys = () => service.shown().map(({ key }) => key);
    service.celebrate('a', 'A', '', true);
    service.celebrate('b', 'B');
    service.celebrate('c', 'C');
    service.celebrate('b', 'B again');
    expect(keys()).toEqual(['a', 'c', 'b']);
    service.celebrate('d', 'D');
    expect(keys()).toEqual(['a', 'b', 'd']);

    service.clear();
    TestBed.inject(ViewState).celebrations.set('big');
    service.celebrate('small', 'Small');
    service.celebrate('big', 'Big', '', true);
    expect(keys()).toEqual(['big']);
    TestBed.inject(ViewState).celebrations.set('off');
    service.celebrate('big2', 'Big', '', true);
    expect(keys()).toEqual(['big']);
  });

  it('should leave what happened during a long time away to the welcome-back card', () => {
    game.toggleTask(game.tasks[0]);
    vi.advanceTimersByTime(1_000);
    game.save();
    reopenAfter(3_600_000);
    expect(game.awayReport()?.levels.length).toBeGreaterThan(0);
    expect(TestBed.inject(CelebrationService).shown()).toEqual([]);
  });

  const familiars = () => TestBed.inject(FamiliarService);

  it('should find a familiar after enough work near its home, and take the first one along', () => {
    game.xp.update((xp) => ({ ...xp, foraging: xpForLevel(4) }));
    expect(familiars().search('foraging', 4, 1e6)).toEqual([]); // the level is too low
    expect(familiars().search('foraging', 5, 2_300)).toEqual([]);
    expect(
      familiars()
        .search('foraging', 5, 100)
        .map(({ id }) => id),
    ).toEqual(['hedgehog']);
    expect(familiars().companionId()).toBe('hedgehog');
    expect(familiars().hasNew()).toBe(true);

    vi.mocked(Math.random).mockReturnValue(0.999); // a lucky moment
    expect(
      familiars()
        .search('mining', 5, 100)
        .map(({ id }) => id),
    ).toEqual(['bat']);
    expect(familiars().companionId()).toBe('hedgehog');
    expect(familiars().search('mining', 44, 1e6)).toEqual([]);
  });

  it('should let only the companion help and learn', () => {
    const herbs = task('gather.plant1');
    familiars().load({ found: ['hedgehog', 'spider'], companion: 'hedgehog' });
    expect(game.taskYield(herbs)).toBeCloseTo(1.01);
    game.toggleTask(herbs);
    vi.advanceTimersByTime(240_500);
    expect(familiars().level('hedgehog')).toBe(2);
    expect(familiars().level('spider')).toBe(1);
    expect(game.log().join()).toContain('Hedgehog is now level 2.');

    const [, second] = FAMILIARS[0].traits;
    expect(familiars().traitBonus(FAMILIARS[0], second, 9)).toBe(0);
    expect(familiars().traitBonus(FAMILIARS[0], second, 10)).toBeCloseTo(0.2);

    const price = game.craftCost(item('staff1')).mana!;
    familiars().toggle(FAMILIARS.find(({ id }) => id === 'spider')!);
    expect(game.craftCost(item('staff1')).mana).toBe(Math.ceil(price / 1.01));
    familiars().toggle(FAMILIARS.find(({ id }) => id === 'spider')!);
    expect(familiars().companion()).toBe(null);
    familiars().toggle(FAMILIARS.find(({ id }) => id === 'owl')!); // not found yet
    expect(familiars().companion()).toBe(null);
  });

  it('should keep the familiars in a save and through a rewrite', () => {
    familiars().load({
      found: ['bat'],
      companion: 'bat',
      travelled: { bat: travelForLevel(12) },
      seen: 1,
    });
    game.save();
    reopenAfter(1_000);
    expect(familiars().companionId()).toBe('bat');
    expect(familiars().level('bat')).toBe(12);
    reach(LEVEL_55, 9);
    game.rewrite();
    vi.advanceTimersByTime(1_000);
    expect(familiars().found()).toEqual(['bat', 'cat']); // the cat comes with the first rewrite
    expect(familiars().level('bat')).toBe(12);
    TestBed.inject(TotalsService).count('caught', 10);
    vi.advanceTimersByTime(1_000);
    expect(familiars().found()).toContain('moth');
    game.reset();
    expect(familiars().found()).toEqual([]);
  });

  it('should say in the welcome-back card that a familiar was found', () => {
    game.toggleTask(game.tasks[0]);
    game.xp.update((xp) => ({ ...xp, foraging: xpForLevel(5) }));
    game.save();
    reopenAfter(5_400_000);
    expect(game.awayReport()?.familiars).toEqual(['Hedgehog']);
  });

  it('should ignore a damaged save of the familiars', () => {
    const load = (saved: unknown) => familiars().load(saved as never);
    load({ found: ['bat', 'bat', 'unicorn', 7], companion: 'owl', travelled: { bat: 'far' } });
    expect(familiars().found()).toEqual(['bat']);
    expect(familiars().companion()).toBe(null);
    expect(familiars().level('bat')).toBe(1);
    load(7);
    expect(familiars().found()).toEqual([]);
  });

  it('should level familiars up to the highest level', () => {
    expect(familiarLevel(0)).toBe(1);
    for (const level of [2, 10, MAX_FAMILIAR_LEVEL]) {
      expect(familiarLevel(travelForLevel(level))).toBe(level);
      expect(familiarLevel(travelForLevel(level) - 1)).toBe(level - 1);
    }
    expect(familiarLevel(1e12)).toBe(MAX_FAMILIAR_LEVEL);
  });

  const mastery = () => TestBed.inject(MasteryService);
  const perks = () => TestBed.inject(PerkService);
  /** Masters every material, which pays for every perk, and learns some of them. */
  function learn(...ids: PerkId[]): void {
    mastery().load(Object.fromEntries(MATERIALS.map((id) => [id, workForMastery(MAX_MASTERY)])));
    for (const id of ids) perks().learn(PERKS.find((perk) => perk.id === id)!);
  }

  it('should never ask for more wisdom for the perks than full mastery gives', () => {
    const total = PERKS.reduce((sum, { cost }) => sum + cost, 0);
    expect(total).toBeLessThanOrEqual((MATERIALS.length * MAX_MASTERY) / LEVELS_PER_WISDOM);
    for (const { seals, levels } of PERK_CHOICES) perks().offer(seals, levels, false);
    for (const { perks: free } of PERK_CHOICES) perks().choose(free[0]);
    learn(...PERKS.map(({ id }) => id));
    expect(perks().all().length).toBe(PERKS.length);
    expect(perks().wisdom()).toBeGreaterThanOrEqual(0);
  });

  it('should learn perks with wisdom, and choose again once after a rewrite', () => {
    mastery().load({ plant1: workForMastery(50), plant2: workForMastery(50) });
    expect(perks().wisdom()).toBe(2);
    perks().learn(PERKS[1]); // costs 3
    expect(perks().learned()).toEqual([]);
    perks().learn(PERKS[0]);
    perks().learn(PERKS[0]);
    expect(perks().learned()).toEqual(['nothingWasted']);
    expect(perks().wisdom()).toBe(0);
    perks().forget(); // not before a rewrite
    expect(perks().wisdom()).toBe(0);

    reach(LEVEL_55, 9);
    game.rewrite();
    game.save();
    reopenAfter(0);
    expect(perks().has('nothingWasted')).toBe(true);
    perks().forget();
    expect(perks().wisdom()).toBe(2);
    expect(perks().canForget()).toBe(false);
  });

  it('should make the player wiser every 50 mastery levels', () => {
    mastery().load({ plant2: workForMastery(49), plant1: workForMastery(1) - 10 });
    expect(perks().wisdom()).toBe(0);
    game.toggleTask(task('gather.plant1'));
    vi.advanceTimersByTime(10_500);
    expect(perks().wisdom()).toBe(1);
    expect(game.log().join()).toContain('You have 1 wisdom');
  });

  it('should ignore perks in a save that the wisdom could not pay for', () => {
    perks().load({ learned: ['oldHand'] });
    expect(perks().learned()).toEqual([]);
    perks().load({ learned: 'all' as never });
    expect(perks().learned()).toEqual([]);
  });

  it('should give back half of what a failed loop used, and go on with it', () => {
    give({ plant1: 100 });
    game.toggleTask(task('refine.plant1')); // Math.random() gives 0, so a single loop always fails
    const used = task('refine.plant1').cost!.plant1!;
    vi.advanceTimersByTime(task('refine.plant1').seconds * 1_000 + 500);
    expect(game.amounts().plant1).toBe(100 - used);
    game.toggleTask(task('refine.plant1'));

    learn('nothingWasted');
    mastery().load({ ...mastery().save(), plant1: 0 }); // or some loops would use nothing
    give({ plant1: used });
    game.toggleTask(task('refine.plant1'));
    vi.advanceTimersByTime(task('refine.plant1').seconds * 1_000 + 500);
    expect(game.amounts().plant1).toBe(Math.floor(used / 2));
  });

  it('should run a side task at half speed that waits for its materials', () => {
    const chop = task('gather.log1');
    game.toggleSideTask(chop);
    expect(game.sideTasks()).toEqual([]); // needs the first seal
    prestige().seals.set(1);
    game.toggleSideTask(chop);
    game.toggleTask(task('gather.plant1'));
    const loop = game.loopSeconds(chop) * 1_000;
    vi.advanceTimersByTime(loop * 1.8);
    expect(game.amounts().log1).toBe(0);
    vi.advanceTimersByTime(loop * 0.4);
    expect(game.amounts().log1).toBeGreaterThan(0);
    expect(game.activeTaskId()).toBe('gather.plant1');

    game.toggleSideTask(task('process.log1'));
    give({ log1: 0, mana: 1e6 });
    vi.advanceTimersByTime(60_000);
    expect(game.sideElapsed()['process.log1']).toBe(0);
    expect(game.isAside('process.log1')).toBe(true);
    give({ log1: 100, mana: 1e6 });
    game.save();
    reopenAfter(600_000);
    expect(game.isAside('process.log1')).toBe(true);
    expect(game.amounts().plank1).toBeGreaterThan(0);
  });

  it('should keep the tasks, an item and some materials through a rewrite with the perks', () => {
    learn('standingOrders', 'heirloom', 'fullShelves', 'sideWork');
    reach(LEVEL_55, 9);
    const rich = Object.fromEntries(game.resources.map(({ id }) => [id, 1e15]));
    game.amounts.set(rich as Record<ResourceId, number>);
    for (const id of ['staff1', 'hood1'] as ItemId[]) game.craft(item(id));
    game.improve(item('staff1'), 3);
    game.enchant(item('staff1'), enchantment('power'));
    game.toggleTask(task('gather.plant2'));
    game.addToQueue(task('gather.log1'), 100);
    prestige().seals.set(1);
    game.toggleSideTask(task('gather.ore1'));

    game.rewrite(null, null, 'staff1');
    expect(game.crafted()).toEqual(['staff1']);
    expect(game.isEquipped(item('staff1'))).toBe(true);
    expect(game.improvements().staff1).toBe(3);
    expect(game.enchantmentName(item('staff1'))).toBe('Power 1');
    expect(game.amounts().plant1).toBe(200);
    expect(game.amounts().cloth1).toBe(0);
    expect(game.isAside('gather.ore1')).toBe(true);
    vi.advanceTimersByTime(1_000);
    expect(game.activeTaskId()).toBe('gather.log1'); // plant2 waits for its level
    expect(game.queue().map(({ taskId }) => taskId)).toEqual(['gather.plant2']);
  });

  it('should keep every task of a full repeating queue through a rewrite and a save', () => {
    learn('standingOrders');
    reach(LEVEL_55, 9);
    game.toggleTask(task('gather.plant2'));
    while (game.canQueue(task('gather.plant3'))) game.addToQueue(task('gather.plant3'), 100);
    game.repeatQueue.set(true);
    const waiting = game.queue().length + 1; // with the active one, which has no limit

    game.rewrite(null, null, null); // nothing in the queue can start at level 1
    expect(game.activeTask()).toBe(null);
    expect(game.queue().length).toBe(waiting);
    game.save();
    reopenAfter(1_000);
    expect(game.queue().length).toBe(waiting);
    expect(game.canQueue(task('gather.plant1'))).toBe(false);

    // Work that the player starts by hand meanwhile doesn't push the queue past its places.
    give({ log1: 1, mana: 1e6 });
    game.toggleTask(task('process.log1'));
    vi.advanceTimersByTime(600_000);
    expect(game.activeTask()).toBe(null);
    expect(game.queue().length).toBe(waiting);
  });

  it('should never have a familiar on a trip and in the party', () => {
    learn('secondFamiliar');
    findFamiliars();
    const perks = TestBed.inject(PerkService);
    familiars().toggle(familiar('squirrel'));
    expect(familiars().secondId()).toBe('squirrel');

    perks.load({ learned: [], canForget: false }); // the player takes the wisdom back
    game.sendOnTrip(familiar('squirrel'), place('orchard'), 1);
    expect(wayfaring().isAway('squirrel')).toBe(true);
    learn('secondFamiliar');
    expect(familiars().secondId()).toBe(null);
  });

  it('should remember which pact is the oldest', () => {
    const load = (pacts: string[]) =>
      prestige().load({ ...prestige().save(), unlocks: { secondPact: 1 }, pacts } as never);
    load(['memory', 'hearth']);
    expect(prestige().save().pacts).toEqual(['memory', 'hearth']);
    prestige().makePact('hand');
    expect(prestige().save().pacts).toEqual(['hearth', 'hand']);
    load(['nonsense']);
    expect(prestige().save().pacts.length).toBe(1);
  });

  it('should keep nothing extra through a rewrite without the perks', () => {
    learn();
    reach(LEVEL_55, 9);
    const rich = Object.fromEntries(game.resources.map(({ id }) => [id, 1e15]));
    game.amounts.set(rich as Record<ResourceId, number>);
    game.craft(item('staff1'));
    game.toggleTask(task('gather.plant2'));
    game.rewrite(null, null, 'staff1');
    expect(game.crafted()).toEqual([]);
    expect(game.queue()).toEqual([]);
    expect(game.amounts().plant1).toBe(0);
  });

  it('should bring brighter wisps, longer rituals and a second familiar with the perks', () => {
    learn('brighterLure', 'slowWax', 'secondFamiliar');
    TestBed.inject(WispService).waiting.set(1);
    expect(game.catchWisp()).toBe('+50 Mana');
    TestBed.inject(WispService).pass(1e6);
    expect(TestBed.inject(WispService).waiting()).toBe(4);

    prestige().rewrites.set(1);
    game.perform(ritual('hourglass'));
    expect(prestige().ritualSeconds().hourglass).toBe(900);

    familiars().load({ found: ['hedgehog', 'squirrel', 'bat'], companion: 'hedgehog' });
    const toggle = (id: string) => familiars().toggle(FAMILIARS.find((each) => each.id === id)!);
    toggle('squirrel');
    expect(familiars().secondId()).toBe('squirrel');
    expect(familiars().effects().gathering).toBeCloseTo(1.01);
    expect(familiars().effects().processing).toBeCloseTo(1.005);
    familiars().travel(480);
    expect(familiars().level('hedgehog')).toBe(2);
    expect(familiars().level('squirrel')).toBe(2);
    toggle('bat');
    expect(familiars().secondId()).toBe('bat');
    toggle('hedgehog'); // the second one takes its place
    expect(familiars().companionId()).toBe('bat');
    expect(familiars().secondId()).toBe(null);
  });

  it('should never fail with a mastered material, except in the Brittle glass challenge', () => {
    learn('secondNature');
    expect(game.successChance(task('refine.plant1'))).toBe(1);
    expect(game.successChance(task('process.log1'))).toBe(1);
    prestige().challengeRank.set(2);
    prestige().challenge.set('brittleGlass');
    expect(game.successChance(task('refine.plant1'))).toBe(0.5);
    expect(game.successChance(task('process.log1'))).toBe(1);
  });

  it('should teach about another material of the same kind once one is mastered', () => {
    learn('oldHand');
    const left = { ...mastery().save(), plant2: 0, plant3: 0, berry1: 0 };
    mastery().load(left);
    game.xp.update((xp) => ({ ...xp, foraging: xpForLevel(5) })); // plant2, but not plant3
    game.toggleTask(task('gather.plant1'));
    vi.advanceTimersByTime(60_000);
    expect(mastery().save().plant2).toBeGreaterThan(0);
    expect(mastery().save().plant3).toBe(undefined);
    expect(mastery().save().berry1).toBe(undefined);
  });

  it('should train a skill faster with every tier', () => {
    for (const work of ['gather', 'refine', 'process', 'brew', 'carve']) {
      const speeds = TIER_LEVELS.map((_, index) => {
        const { xp, seconds } = game.tasks.find(({ id }) => id === `${work}.plant${index + 1}`)!;
        return xp / seconds;
      });
      expect(speeds).toEqual([...speeds].sort((a, b) => a - b));
      expect(new Set(speeds).size).toBe(speeds.length);
    }
  });

  it('should give the things of a version 3 save their new tiers', () => {
    const level = 120.25; // a quarter of the way to level 121
    const oldNeeds = (each: number) =>
      Math.round(80 * 1.1 ** (Math.min(each, 99) - 1) * 1.08 ** Math.max(0, each - 99));
    let mining = oldNeeds(120) / 4;
    for (let each = 1; each < 120; each++) mining += oldNeeds(each);
    openSave({
      version: 3,
      savedAt: Date.now(),
      amounts: { plant9: 9, plant10: 10, log11: 11, metalEssence14: 14 },
      owned: { garden10: 3, dreamLoom: 2 },
      crafted: ['staff9', 'staff12'],
      equipped: { hand: 'staff12' },
      words: { staff12: { id: 'glow', tier: 11 } },
      improvements: { staff12: 4 },
      xp: { mining, foraging: 80 * ((1.1 ** 49 - 1) / 0.1) + 10 },
      queue: [{ taskId: 'gather.berry12', loops: 5 }],
      prestige: { seals: 5, deedsDone: ['ritual10', 'rewrite1'] },
      mastery: { log11: 5_000 },
    });
    expect(game.amounts()).toMatchObject({
      plant9: 0,
      plant10: 9,
      plant11: 0,
      plant12: 10,
      log15: 11,
      metalEssence24: 14,
    });
    expect(game.owned()).toMatchObject({ garden12: 3, dreamLoom: 2 });
    expect(game.itemName(item('staff18'))).toContain('+4');
    expect(game.isEquipped(item('staff18'))).toBe(true);
    expect(game.wordOn(item('staff18'))?.tier).toBe(15);
    expect(game.queue()[0].taskId).toBe('gather.berry18');
    expect(prestige().deedsDone()).toEqual(expect.arrayContaining(['ritual10', 'rewrite1']));
    expect(TestBed.inject(MasteryService).level('log15')).toBeGreaterThan(0);

    const { xpIntoLevel, xpNeeded, ...now } = game.levels().mining;
    expect(now.level + xpIntoLevel / xpNeeded!).toBeCloseTo(level);
    expect(game.levels().foraging.level).toBe(50);
  });

  it('should give the things of a version 4 save their new tiers, and keep the levels', () => {
    const needs = (each: number) =>
      Math.round(
        80 *
          1.1 ** (Math.min(each, 99) - 1) *
          1.15 ** Math.max(0, Math.min(each, 131) - 99) *
          1.08 ** Math.max(0, each - 131),
      );
    let mining = needs(181) / 2; // half of the way to level 182
    for (let each = 1; each < 181; each++) mining += needs(each);
    openSave({
      version: 4,
      savedAt: Date.now(),
      amounts: { plant8: 8, plant9: 9, log16: 16 },
      crafted: ['staff16', 'ring12'],
      equipped: { hand: 'staff16' },
      words: { staff16: { id: 'glow', tier: 15 } },
      xp: { mining },
      activeTaskId: 'gather.ore10',
      prestige: { seals: 7 },
    });
    expect(game.amounts()).toMatchObject({ plant8: 8, plant9: 0, plant10: 9, log16: 0, log24: 16 });
    expect(game.crafted()).toEqual(['staff24', 'ring13']);
    expect(game.itemName(item('staff24'))).toContain('Firstwood');
    expect(game.wordOn(item('staff24'))?.tier).toBe(21);
    expect(game.activeTaskId()).toBe('gather.ore11');
    const { xpIntoLevel, xpNeeded, level } = game.levels().mining;
    expect(level + xpIntoLevel / xpNeeded!).toBeCloseTo(181.5);

    game.save();
    reopenAfter(0);
    expect(game.crafted()).toEqual(['staff24', 'ring13']); // it only happens once
  });

  it('should keep the levels of a version 5 save, in which they were longer', () => {
    const needs = (each: number) =>
      Math.round(
        80 *
          1.1 ** (Math.min(each, 99) - 1) *
          1.165 ** Math.max(0, Math.min(each, 131) - 99) *
          1.115 ** Math.max(0, each - 131),
      );
    const at = (level: number) => {
      let xp = needs(Math.floor(level)) * (level % 1);
      for (let each = 1; each < Math.floor(level); each++) xp += needs(each);
      return xp;
    };
    const levels = {
      foraging: 1,
      woodcutting: 12.5,
      mining: 20.5,
      refining: 57.25,
      processing: 99.5,
      alchemy: 131.5,
      runecrafting: 178.75,
    };
    openSave({
      version: 5,
      savedAt: Date.now(),
      amounts: { plant9: 9 },
      crafted: ['staff16'],
      xp: Object.fromEntries(Object.entries(levels).map(([id, level]) => [id, at(level)])),
      prestige: { seals: 6 },
    });
    const check = () => {
      for (const [id, level] of Object.entries(levels)) {
        const now = game.levels()[id as keyof typeof levels];
        expect(now.level + now.xpIntoLevel / now.xpNeeded!, id).toBeCloseTo(level);
      }
    };
    check();
    expect(game.amounts().plant9).toBe(9); // the tiers are the same
    expect(game.crafted()).toEqual(['staff16']);
    expect(game.log().join()).not.toContain('The game has grown');
    expect(game.restore(game.backup())).toBe(true);
    check();
    game.save();
    reopenAfter(0);
    check();
  });

  it('should make every price and reward go up with the tier', () => {
    const goesUp = (values: number[]) => {
      expect(values).toEqual([...values].sort((a, b) => a - b));
      expect(new Set(values).size).toBe(values.length);
    };
    goesUp(TIER_LEVELS);
    goesUp(MAGIC_UPGRADES.map(({ baseCost }) => baseCost.mana!));
    goesUp(MAGIC_UPGRADES.map(({ perSecond }) => perSecond));
    // Slower tasks at a higher tier still teach the player more for each second.
    for (const start of [
      'gather.plant',
      'gather.berry',
      'refine.log',
      'process.ore',
      'brew.plant',
    ]) {
      const tasks = TIERS.map((tier) => TASKS.find(({ id }) => id === `${start}${tier}`)!);
      goesUp(tasks.map(({ xp, seconds }) => xp / seconds));
    }
    const changing = ['band', 'signet']; // their trait changes from tier to tier
    for (const line of ITEM_LINES.filter((each) => !changing.includes(each))) {
      const items = ITEMS.filter((each) => each.line === line);
      goesUp(items.map(({ bonus }) => bonus.amount));
      goesUp(items.map(({ cost }) => cost.mana!));
    }
  });

  const wayfaring = () => TestBed.inject(WayfaringService);
  const familiar = (id: string) => FAMILIARS.find((each) => each.id === id)!;
  const place = (id: PlaceId) => PLACES.find((each) => each.id === id)!;
  const findFamiliars = () =>
    familiars().load({ found: ['hedgehog', 'squirrel', 'bat'], companion: 'hedgehog', seen: 3 });

  it('should send a familiar on a trip, and let it wait at the door with its finds', () => {
    findFamiliars();
    game.sendOnTrip(familiar('hedgehog'), place('orchard'), 1); // it travels with the player
    game.sendOnTrip(familiar('squirrel'), place('hills'), 1); // needs level 5
    expect(wayfaring().trips()).toEqual([]);
    game.sendOnTrip(familiar('squirrel'), place('orchard'), 1);
    game.sendOnTrip(familiar('bat'), place('orchard'), 1); // only one at a time
    expect(wayfaring().trips().length).toBe(1);
    game.welcomeHome(wayfaring().trips()[0]); // not back yet
    expect(wayfaring().trips().length).toBe(1);

    game.save();
    reopenAfter(24 * 3_600_000);
    expect(game.awayReport()?.travellers).toEqual(['Squirrel']);
    expect(game.amounts().plant1).toBe(0);
    const [trip] = wayfaring().trips();
    game.welcomeHome(trip);
    game.welcomeHome(trip); // a second tap brings nothing more
    expect(game.amounts().plant1).toBe(Math.ceil((3_600 * TRIP_SHARE * 1.01) / 10)); // 1% from the hedgehog
    expect(wayfaring().trips()).toEqual([]);
    expect(wayfaring().level()).toBe(3);
    expect(familiars().level('squirrel')).toBe(familiarLevel(3_600 * TRIP_LEARNING));
    expect(game.lastTrip()?.note).toBe(place('orchard').notes[0]);
    expect(totals().trips).toBe(1);
  });

  it('should bring more from a place that the familiar likes, and at a higher level', () => {
    findFamiliars();
    const bonus = () => wayfaring().bonus(familiar('squirrel'), place('hills'));
    expect(bonus()).toBe(1.5);
    expect(wayfaring().bonus(familiar('bat'), place('hills'))).toBe(1);
    wayfaring().load({ firstLevelSeconds: FIRST_LEVEL_SECONDS, seconds: tripsForLevel(21) });
    expect(bonus()).toBeCloseTo(1.8);
    expect(wayfaring().most()).toBe(2);
    wayfaring().load({ firstLevelSeconds: FIRST_LEVEL_SECONDS, seconds: tripsForLevel(50) });
    expect(wayfaring().most()).toBe(3);
  });

  it('should bring something useful from every place', () => {
    findFamiliars();
    TestBed.inject(DelveService).load({ best: 1 });
    prestige().rewrites.set(1);
    game.owned.update((owned) => ({ ...owned, wisp: 2 }));
    wayfaring().load({
      firstLevelSeconds: FIRST_LEVEL_SECONDS,
      seconds: tripsForLevel(MAX_WAYFARING),
    });
    const candles = prestige().candles();
    for (const each of PLACES) {
      game.sendOnTrip(familiar('squirrel'), each, 8);
      wayfaring().pass(8 * 3_600);
      game.welcomeHome(wayfaring().trips()[0]);
      expect(game.lastTrip()?.finds).toMatch(/^\d/);
    }
    expect(prestige().candles()).toBeCloseTo(candles + 2 * 8 * 0.19 * 1.59); // more than the player can hold
    vi.advanceTimersByTime(1_000);
    expect(prestige().candles()).toBeCloseTo(candles + 2 * 8 * 0.19 * 1.59);
    expect(prestige().footnotesEarned()).toBeCloseTo(2 * 8 * 0.75 * 1.59);
    expect(wayfaring().noteCount()).toBe(PLACES.filter(({ notes }) => notes.length > 0).length);
  });

  it('should go on with a trip through a rewrite, and forget it after a reset', () => {
    findFamiliars();
    game.sendOnTrip(familiar('bat'), place('orchard'), 8);
    reach(LEVEL_55, 9);
    game.rewrite();
    expect(wayfaring().trips().length).toBe(1);
    game.reset();
    expect(wayfaring().trips()).toEqual([]);
  });

  it('should ignore a damaged save of the trips', () => {
    findFamiliars();
    const trip = { familiar: 'bat', place: 'orchard', hours: 4, secondsLeft: 60 };
    const load = (saved: unknown) => wayfaring().load(saved as never);
    load({
      seconds: 'long',
      firstLevelSeconds: FIRST_LEVEL_SECONDS,
      notes: { orchard: 99, moon: 2 },
      trips: [null, { ...trip, familiar: 'hedgehog' }, { ...trip, hours: 5 }, trip, trip],
    });
    expect(wayfaring().level()).toBe(1);
    expect(wayfaring().noteCount()).toBe(3);
    expect(wayfaring().trips()).toEqual([{ ...trip, length: 4 * 3_600 }]);
    load({ trips: 7 });
    expect(wayfaring().trips()).toEqual([]);
  });

  it('should keep the level and the finds of an older save, when trips were worth more', () => {
    findFamiliars();
    const trip = { familiar: 'bat', place: 'orchard', hours: 4, secondsLeft: 60 };
    const old = { seconds: 3_600 * 40, notes: { orchard: 2 }, trips: [trip] };
    wayfaring().load(old as never);
    expect(wayfaring().level()).toBe(25); // 144,000 seconds, at 480 for level 2
    expect(wayfaring().noteCount()).toBe(2);
    expect(wayfaring().trips()).toMatchObject([{ hours: 5.4, secondsLeft: 60 }]);
    expect(5.4 * TRIP_SHARE).toBeGreaterThanOrEqual(4 * 0.08);

    // Saving and loading again changes nothing more.
    const saved = JSON.parse(JSON.stringify(wayfaring().save()));
    wayfaring().load(saved);
    expect(wayfaring().save()).toEqual(saved);
    expect(wayfaring().trips().length).toBe(1);
  });

  it('should add the parts of footnotes from short trips together', () => {
    prestige().bringFootnotes(0.375);
    expect(prestige().footnotes()).toBe(0);
    prestige().load(JSON.parse(JSON.stringify(prestige().save())));
    prestige().bringFootnotes(0.7);
    expect(prestige().footnotes()).toBe(1);
  });

  it('should level Wayfaring up to the highest level', () => {
    for (const level of [2, 20, MAX_WAYFARING]) {
      expect(wayfaringLevel(tripsForLevel(level))).toBe(level);
      expect(wayfaringLevel(tripsForLevel(level) - 1)).toBe(level - 1);
    }
    expect(wayfaringLevel(1e12)).toBe(MAX_WAYFARING);
  });

  it('should only give a quick deed in a run that it has timed from the start', () => {
    prestige().rewrites.set(1);
    reach(LEVEL_55, 9);
    vi.advanceTimersByTime(1_000);
    expect(prestige().deedsDone()).not.toContain('quick55');

    game.rewrite();
    prestige().pass(3 * 3_600 + 1);
    reach(LEVEL_55, 9);
    vi.advanceTimersByTime(1_000);
    expect(prestige().deedsDone()).not.toContain('quick55'); // too late

    game.rewrite();
    reach(LEVEL_55, 9);
    vi.advanceTimersByTime(1_000);
    expect(prestige().deedsDone()).toContain('quick55');
  });

  it('should be possible to do every deed', () => {
    expect(new Set(DEEDS.map(({ id }) => id)).size).toBe(DEEDS.length);
    expect(new Set(DEEDS.map(({ name }) => name)).size).toBe(DEEDS.length);
    const everything = {
      totals: Object.fromEntries(Object.keys(totals()).map((id) => [id, 1e6])) as Totals,
      rewrites: 100,
      makersDone: 8,
      spellsKnown: 24,
      dreamsBeaten: 9,
      plantsCrossed: 24,
      eggsHatched: 10,
      rareColours: 14,
      pathsDone: PATHS.length,
      challengesDone: CHALLENGES.length,
      challengeRanks: CHALLENGES.length * MAX_CHALLENGE_RANK,
      boostRanks: BOOSTS.length * MAX_BOOST_RANK,
      studyLevels: STUDIES.length * MAX_STUDY_LEVEL,
      lowestLevel: SEALS.at(-1)!.levelCap,
      highestLevel: SEALS.at(-1)!.levelCap,
      mostRare: 100,
      leastRare: 100,
      bestImprovement: 10,
      wordsWorn: 5,
      enchantmentKinds: game.enchantments.length,
      slotsFilled: game.slots.length,
      circles: 9,
      woken: 1,
      outfitTier: 14,
      ringsWorn: 10,
      ringTier: 8,
      masteryLevels: MATERIALS.length * MAX_MASTERY,
      familiars: FAMILIARS.length,
      familiarLevel: MAX_FAMILIAR_LEVEL,
      notes: ALL_NOTES,
      artefacts: ALL_ARTEFACTS.length,
      blueprints: 10,
      wonders: 1,
      sweeps: 3,
      stairFloor: 100,
      monstersKnown: 30,
      cleanLandings: 1,
      stairEnded: 1,
      laurels: 10,
      voidCalls: 250,
      storiesTold: CHAINS.length,
      bestWork: 30,
      craftingLevel: MAX_CRAFTING,
      journalPages: JOURNAL_PAGES.length,
      texts: TEXT_COUNT,
      festivalFinds: FESTIVAL_FINDS.length,
      mastered: MATERIALS.length,
      newLinesWorn: game.slots.length,
      finishedItems: game.slots.length,
      gods: SEAT_IDS.length,
      runSeconds: 0,
    };
    for (const deed of DEEDS) expect(deed.have(everything)).toBeGreaterThanOrEqual(deed.goal);
  });
});

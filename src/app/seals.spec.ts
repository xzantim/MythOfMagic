import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUINS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { FAMILIARS } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { SKILLS, SkillId, TaskId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { MomentService } from './moment.service';
import { PerkService } from './perk.service';
import { POTIONS } from './potions.data';
import { PotionService } from './potion.service';
import { SEALS, SEALS_FOR } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { RITUALS } from './rituals.data';
import { SAVE_KEY } from './save.service';
import { MORNING } from './test-time';
import { DOORS, DRAUGHT_LEVEL } from './waking.data';
import { WakingService } from './waking.service';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';
import { WispService } from './wisp.service';

describe('Seals and side tasks', () => {
  let game: GameService;
  let prestige: PrestigeService;

  function start(): void {
    game = TestBed.inject(GameService);
    prestige = TestBed.inject(PrestigeService);
  }

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    start();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const task = (id: TaskId) => game.tasks.find((each) => each.id === id)!;
  const seconds = (count: number) => vi.advanceTimersByTime(count * 1_000);

  function setLevels(level: number): void {
    const xp = xpForLevel(level);
    game.xp.set(Object.fromEntries(SKILLS.map(({ id }) => [id, xp])) as Record<SkillId, number>);
  }

  function brew(): void {
    const potion = POTIONS.find(({ id }) => id === 'tonic1')!;
    game.amounts.update((amounts) => ({ ...amounts, tonic1: 1 }));
    game.usePotion(potion);
  }
  const potionLeft = () => TestBed.inject(PotionService).secondsLeft()['tonic1.0'];

  it('should give every seal a rule of its own', () => {
    expect(new Set(Object.values(SEALS_FOR)).size).toBe(SEALS.length);
    expect(new Set(SEALS.map(({ rule }) => rule)).size).toBe(SEALS.length);
  });

  it('should hide a third task behind the Circle of Doors', () => {
    prestige.seals.set(6);
    const waking = TestBed.inject(WakingService);
    waking.drawn.set(DOORS + 1);
    setLevels(DRAUGHT_LEVEL - 1);
    seconds(1);
    game.leaveByThirdSide();
    expect(game.sidePlaces()).toBe(1);

    setLevels(DRAUGHT_LEVEL);
    seconds(1);
    expect(game.hasDraught()).toBe(true);
    game.leaveByThirdSide();
    expect(game.sidePlaces()).toBe(2);
    expect(game.hasDraught()).toBe(false);

    game.toggleTask(task('gather.plant1'));
    for (const id of ['gather.log1', 'gather.ore1'] as TaskId[]) game.toggleSideTask(task(id));
    seconds(120);
    for (const id of ['plant1', 'log1', 'ore1'] as const) {
      expect(game.amounts()[id]).toBeGreaterThan(0);
    }
    game.save();
    TestBed.resetTestingModule();
    start();
    expect(game.sideTasks().map(({ id }) => id)).toEqual(['gather.log1', 'gather.ore1']);
    // One more takes the place of the oldest.
    game.toggleSideTask(task('gather.plant1'));
    expect(game.sideTasks().map(({ id }) => id)).toEqual(['gather.ore1', 'gather.plant1']);
  });

  it('should read the side task of an older save', () => {
    prestige.seals.set(1);
    game.toggleSideTask(task('gather.log1'));
    game.save();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    delete saved.sides;
    saved.sideTaskId = 'gather.log1';
    saved.sideElapsed = 2;
    TestBed.resetTestingModule();
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    start();
    expect(game.isAside('gather.log1')).toBe(true);
    expect(game.log().join()).toContain('second task');
  });

  it('should let two familiars help in a dig with the second seal', () => {
    const [first, second] = FAMILIARS;
    TestBed.inject(FamiliarService).found.set([first.id, second.id]);
    prestige.seals.set(1);
    game.startDig(RUINS[0], false, first, null, second);
    expect(game.dig()!.second).toBeNull();
    TestBed.inject(ArchaeologyService).dig.set(null);
    prestige.seals.set(2);
    game.startDig(RUINS[0], false, first, null, second);
    expect(game.dig()!.second!.id).toBe(second.id);
    expect(TestBed.inject(ArchaeologyService).helperIds()).toEqual([first.id, second.id]);
  });

  it('should top the potions up when a familiar comes home', () => {
    prestige.seals.set(3);
    const wayfaring = TestBed.inject(WayfaringService);
    TestBed.inject(FamiliarService).found.set([FAMILIARS[0].id]);
    wayfaring.send(FAMILIARS[0], PLACES[0], 0.5);
    seconds(1_801);
    brew();
    const before = potionLeft();
    game.welcomeHome(wayfaring.waiting()[0]);
    expect(potionLeft()).toBeCloseTo(before + 300);
  });

  it('should keep potions from running down during a ritual', () => {
    prestige.seals.set(5);
    prestige.rewrites.set(1);
    brew();
    const before = potionLeft();
    game.perform(RITUALS[0]);
    seconds(60);
    expect(potionLeft()).toBeCloseTo(before);
    seconds(600);
    expect(potionLeft()).toBeLessThan(before);
  });

  it('should not take tiny steps for a potion that stands still and is almost empty', () => {
    prestige.seals.set(5);
    prestige.rewrites.set(5);
    brew();
    TestBed.inject(PotionService).secondsLeft.set({ 'tonic1.0': 0.001 });
    prestige.perform(RITUALS[0]);
    const pass = vi.spyOn(prestige, 'pass');
    vi.setSystemTime(Date.now() + 3_600_000);
    vi.advanceTimersByTime(100);
    expect(pass.mock.calls.length).toBeLessThan(10);
    expect(potionLeft()).toBeUndefined();
  });

  it('should give what both choices give with the sixth seal', () => {
    game.toggleTask(task('gather.plant1'));
    const moments = TestBed.inject(MomentService);
    moments.load({ waiting: 'hare', secondsToNext: 100 });
    const [first, second] = moments.waiting()!.choices;
    const texts = [first, second].map((choice) => game.momentText(moments.waiting()!, choice));
    prestige.seals.set(6);
    const { gained } = game.chooseMoment(0)!;
    expect(gained!.split(', ').length).toBeGreaterThan(1);
    expect(gained).toContain(texts[0]);
    expect(moments.waiting()).toBeNull();
  });

  it('should bring everything with a wisp after the last seal', () => {
    prestige.seals.set(7);
    prestige.rewrites.set(7);
    prestige.candles.set(0);
    TestBed.inject(WispService).waiting.set(1);
    const text = game.catchWisp()!;
    expect(text).toContain('Mana');
    expect(text).toContain('Herbs');
    expect(text).toContain('candle');
  });

  it('should say how much of a candle a wisp brings', () => {
    prestige.seals.set(7);
    prestige.rewrites.set(7);
    prestige.maker.set('beekeeper');
    const wisps = TestBed.inject(WispService);
    TestBed.inject(PerkService).learned.set(['brighterLure']);
    prestige.candles.set(0);
    wisps.waiting.set(1);
    expect(game.catchWisp()).toContain('a whole candle');
    expect(prestige.candles()).toBeCloseTo(1);
  });

  it('should race the last telling', () => {
    prestige.rewrites.set(1);
    prestige.knowsRunStart.set(true);
    prestige.lastSplits.set({ 2: 3_600 });
    game.toggleTask(task('gather.plant1'));
    const almost = xpForLevel(5) - 1;
    game.xp.update((xp) => ({ ...xp, foraging: almost }));
    seconds(60);
    expect(prestige.splits()[2]).toBeLessThan(60);
    expect(game.log().join()).toMatch(/Tier 2: \d+m ahead of your last telling/);
    // The second skill to get there doesn't count.
    const time = prestige.splits()[2];
    game.xp.update((xp) => ({ ...xp, foraging: 0 }));
    game.xp.update((xp) => ({ ...xp, foraging: almost }));
    seconds(60);
    expect(prestige.splits()[2]).toBe(time);
    prestige.collect({ average: 41, lowest: 41 }, 0);
    expect(prestige.lastSplits()[2]).toBe(time);
    expect(prestige.splits()).toEqual({});
  });
});

import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUINS } from './archaeology.data';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { LoreService } from './lore.service';
import { RUIN_TEXTS } from './lore.data';
import { MAKERS, MAKER_LEVEL, MakerId } from './makers.data';
import { PrestigeService } from './prestige.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';

describe('Tellings the way of the earlier makers', () => {
  let game: GameService;
  let prestige: PrestigeService;
  let lore: LoreService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    game = TestBed.inject(GameService);
    prestige = TestBed.inject(PrestigeService);
    lore = TestBed.inject(LoreService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function setLevels(level: number): void {
    const xp = xpForLevel(level);
    game.xp.set(Object.fromEntries(SKILLS.map(({ id }) => [id, xp])) as Record<SkillId, number>);
  }

  function findAll(): void {
    lore.load({ dug: Object.fromEntries(MAKERS.map(({ ruin }) => [ruin, 1])) });
  }

  function tell(maker: MakerId): void {
    findAll();
    prestige.pickMaker(maker);
    expect(prestige.maker()).toBe(maker);
  }

  it('should have eight, each with texts of their own', () => {
    expect(MAKERS.length).toBe(8);
    expect(new Set(MAKERS.map(({ ruin }) => ruin)).size).toBe(8);
    const ids = RUIN_TEXTS.flatMap(({ texts }) => texts.map(({ id }) => id));
    for (const { ruin, page } of MAKERS) {
      expect(RUIN_TEXTS.some((each) => each.ruin === ruin)).toBe(true);
      expect(ids).not.toContain(page.id);
    }
  });

  it('should be open only for makers that the player has read about', () => {
    prestige.pickMaker('beekeeper');
    expect(prestige.maker()).toBeNull();
    lore.dig('house', [RUINS[0]]);
    expect(prestige.knownMakers().map(({ id }) => id)).toEqual(['beekeeper']);
    prestige.pickMaker('beekeeper');
    expect(prestige.maker()).toBe('beekeeper');
  });

  it('should give the last page and the reward once, at the right level', () => {
    findAll();
    TestBed.inject(StoryService).load(20);
    setLevels(MAKER_LEVEL);
    game.rewrite(null, null, null, 'shepherd');
    expect(prestige.maker()).toBe('shepherd');
    setLevels(MAKER_LEVEL - 1);
    game.rewrite(null, null, null, 'shepherd');
    expect(prestige.makersDone()).toEqual([]);
    setLevels(MAKER_LEVEL);
    game.rewrite();
    expect(prestige.makersDone()).toEqual(['shepherd']);
    expect(prestige.maker()).toBeNull();
    expect(prestige.effectSources().find(({ name }) => name.includes('Hale'))?.effects).toEqual({
      xp: 1.02,
    });
    const saved = JSON.parse(JSON.stringify(prestige.save()));
    prestige.load(null);
    expect(prestige.makersDone()).toEqual([]);
    prestige.load(saved);
    expect(prestige.makersDone()).toEqual(['shepherd']);
  });

  it('should remember that a last page has been read', () => {
    const { id } = MAKERS[0].page;
    lore.load({ read: [id] });
    expect(lore.save().read).toEqual([id]);
  });

  it('should not go together with a challenge', () => {
    findAll();
    prestige.challenge.set('bareHands');
    prestige.pickMaker('mill');
    expect(prestige.maker()).toBeNull();
  });

  it('should keep the familiars at home in the telling of Nan Aldery', () => {
    const familiars = TestBed.inject(FamiliarService);
    const [hedgehog, second] = FAMILIARS;
    familiars.load({ found: [hedgehog.id, second.id], companion: hedgehog.id });
    expect(familiars.party().length).toBe(1);
    tell('beekeeper');
    expect(familiars.party()).toEqual([]);
    expect(TestBed.inject(WayfaringService).atHome()).toEqual([]);
    game.startDig(RUINS[0], false, hedgehog);
    expect(game.dig()?.helper).toBeNull();
    prestige.pickMaker(null);
    expect(familiars.party().length).toBe(1);
  });

  it('should keep the trips that began before the telling of Nan Aldery in a save', () => {
    const wayfaring = TestBed.inject(WayfaringService);
    const [hedgehog, second] = FAMILIARS;
    TestBed.inject(FamiliarService).load({
      found: [hedgehog.id, second.id],
      companion: second.id,
    });
    game.sendOnTrip(hedgehog, PLACES[0], 1);
    tell('beekeeper');
    game.restore(game.backup());
    expect(prestige.maker()).toBe('beekeeper');
    expect(wayfaring.trips().map(({ familiar }) => familiar)).toEqual([hedgehog.id]);
    vi.setSystemTime(Date.now() + 2 * 3_600_000);
    vi.advanceTimersByTime(100);
    game.welcomeHome(wayfaring.waiting()[0]);
    expect(wayfaring.trips()).toEqual([]);
  });

  it('should change tasks for the other makers', () => {
    prestige.rewrites.set(1);
    prestige.seals.set(1);
    const refine = game.tasks.find(({ skill }) => skill === 'refining')!;
    expect(game.successChance(refine)).toBeLessThan(1);
    tell('potter');
    expect(game.successChance(refine)).toBe(1);

    expect(game.sidePlaces()).toBe(1);
    tell('surveyor');
    expect(game.sidePlaces()).toBe(2);

    const length = prestige.ritualLength();
    tell('weaver');
    expect(prestige.ritualLength()).toBe(length * 2);
  });

  it('should give Hale Marrin his speed only while the game is open', () => {
    const { taskSpeed } = game.multipliers();
    tell('shepherd');
    expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed * 1.15);
    const herbs = game.tasks[0];
    game.toggleTask(herbs);
    vi.setSystemTime(Date.now() + 2 * 3_600_000);
    vi.advanceTimersByTime(1_000);
    const loops = (2 * 3_600 * taskSpeed * 0.5) / herbs.seconds;
    expect(game.xp()[herbs.skill] / herbs.xp).toBeLessThan(loops * 1.2);
  });

  it('should have a good time in every hour for Aldous Finch', { timeout: 20_000 }, () => {
    const { taskSpeed } = game.multipliers();
    prestige.runSeconds.set(0);
    tell('astronomer');
    expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed * 2);
    expect(prestige.secondsToChange()).toBe(15 * 60);
    vi.advanceTimersByTime(16 * 60_000);
    expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed * 0.8);
    vi.advanceTimersByTime(45 * 60_000);
    expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed * 2);
  });
});

import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchaeologyService } from './archaeology.service';
import { RUINS } from './archaeology.data';
import { FAMILIARS } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { ResourceId, SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { PATHS, PathId } from './paths.data';
import { POTIONS, POTION_USES } from './potions.data';
import { PotionService } from './potion.service';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { CANDLE_SECONDS } from './rituals.data';
import { MORNING } from './test-time';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';

describe('Paths', () => {
  let game: GameService;
  let prestige: PrestigeService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    game = TestBed.inject(GameService);
    prestige = TestBed.inject(PrestigeService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function setLevels(level: number): void {
    const xp = xpForLevel(level);
    game.xp.set(Object.fromEntries(SKILLS.map(({ id }) => [id, xp])) as Record<SkillId, number>);
  }

  function walk(path: PathId): void {
    prestige.path.set(path);
  }

  it('should have a new path for every rewrite before the Waking', () => {
    expect(PATHS.length).toBeGreaterThanOrEqual(SEALS.length);
    expect(new Set(PATHS.map(({ name }) => name)).size).toBe(PATHS.length);
  });

  it('should turn once, halfway to the next seal, and forget it with the run', () => {
    prestige.seals.set(1);
    walk('smith');
    expect(prestige.turnLevel()).toBe(45);
    setLevels(44);
    game.takeTurn(1);
    expect(prestige.turn()).toBeNull();
    setLevels(45);
    vi.advanceTimersByTime(100);
    expect(game.log()[0]).toContain('Your path splits');
    const speed = game.multipliers().taskSpeed;
    game.takeTurn(1);
    expect(game.multipliers().taskSpeed).toBeCloseTo(speed * 1.15);
    game.takeTurn(0); // too late
    expect(prestige.turn()).toBe(1);
    expect(prestige.save().turn).toBe(1);
    prestige.load({ ...prestige.save() });
    expect(prestige.turn()).toBe(1);
    prestige.collect(45, 0);
    expect(prestige.turn()).toBeNull();
  });

  it('should give a Herbalist mana for the plants that they pick', () => {
    walk('herbalist');
    game.toggleTask(game.tasks.find(({ id }) => id === 'gather.plant1')!);
    vi.advanceTimersByTime(10_100);
    expect(game.amounts().plant1).toBeGreaterThan(0);
    // 5 mana for a plant, times 3 on this path, and a quarter of that.
    expect(game.amounts().mana).toBeCloseTo(game.amounts().plant1 * 5 * 3 * 0.25, 0);
  });

  it('should make a Builder faster with every ten buildings', () => {
    walk('forester');
    const id = game.buildingLines[0].tiers[0].id;
    const before = game.multipliers().taskSpeed;
    game.owned.update((owned) => ({ ...owned, [id]: 25 }));
    expect(game.multipliers().taskSpeed).toBeCloseTo(before * 1.02);
    game.owned.update((owned) => ({ ...owned, [id]: 5_000 }));
    expect(game.multipliers().taskSpeed).toBeCloseTo(before * 1.2);
  });

  it('should put up a building when an Archaeologist finishes a dig with a lead', () => {
    walk('archaeologist');
    const [first, second] = game.buildingLines[0].tiers;
    game.owned.update((owned) => ({ ...owned, [first.id]: 4, [second.id]: 2 }));
    const digAll = (withLead: boolean) => {
      game.startDig(RUINS[0], withLead);
      for (let tile = 0; tile < 36; tile++) game.strikeAt('trowel', tile);
    };
    digAll(false);
    expect(game.owned()[second.id]).toBe(2);
    digAll(true);
    expect(game.owned()[second.id]).toBe(3);
    expect(game.owned()[first.id]).toBe(4);
  });

  it('should bring leads twice as fast to an Archaeologist', () => {
    const digs = TestBed.inject(ArchaeologyService);
    const before = digs.save().leads;
    walk('archaeologist');
    vi.advanceTimersByTime(60_000);
    expect(digs.save().leads - before).toBeCloseTo(2 / 15, 2);
  });

  it('should let familiars on a trip help an Explorer', () => {
    const [hedgehog] = FAMILIARS;
    TestBed.inject(FamiliarService).found.set([hedgehog.id]);
    TestBed.inject(WayfaringService).send(hedgehog, PLACES[0], 8);
    const { effect, perLevel } = hedgehog.traits[0];
    const before = prestige.effects()[effect];
    walk('explorer');
    const own = PATHS.find(({ id }) => id === 'explorer')!.effects[effect] ?? 1;
    expect(prestige.effects()[effect]).toBeCloseTo(before * own * (1 + perLevel / 2));
  });

  it('should make a bottle work in both ways for an Alchemist', () => {
    const tonic = POTIONS.find(({ id }) => id === 'tonic1')!;
    const mind = POTION_USES.find(({ id }) => id === 'mind')!;
    game.amounts.update((amounts) => ({ ...amounts, tonic1: 1 }));
    game.usePotion(tonic, mind);
    expect(prestige.effects()).toMatchObject({ xp: 1.065, gathering: 1 });
    walk('alchemist');
    expect(prestige.effects().xp).toBeCloseTo(1 + 0.065 * 1.25);
    expect(prestige.effects().gathering).toBeCloseTo(1 + 0.065 * 1.25);
  });

  it('should add up the bottles of an Alchemist, whichever use they pick', () => {
    const tonic = POTIONS.find(({ id }) => id === 'tonic1')!;
    const [first, second] = POTION_USES.filter(({ family }) => family === 'plants');
    const potions = TestBed.inject(PotionService);
    const useBoth = () => {
      potions.load(null);
      game.amounts.update((amounts) => ({ ...amounts, tonic1: 2 }));
      game.usePotion(tonic, first);
      game.usePotion(tonic, second);
      return potions.secondsLeft().plants;
    };
    expect(useBoth()).toBe(potions.bottleSeconds());
    walk('alchemist');
    expect(useBoth()).toBe(2 * potions.bottleSeconds());
  });

  it('should say how long a trip really takes for an Explorer', () => {
    const [hedgehog, second] = FAMILIARS;
    TestBed.inject(FamiliarService).load({
      found: [hedgehog.id, second.id],
      companion: second.id,
    });
    walk('explorer');
    expect(game.tripSpeed()).toBeCloseTo(1.5);
    game.sendOnTrip(hedgehog, PLACES[0], 1);
    expect(game.log()[0]).toContain('back in 40m');
  });

  it('should bring candles twice as fast while a Runecrafter carves', () => {
    walk('runecrafter');
    prestige.candles.set(0);
    vi.advanceTimersByTime(60_000);
    const idle = prestige.candles();
    expect(idle).toBeCloseTo(60 / CANDLE_SECONDS, 3);
    const carving = game.tasks.find(({ skill }) => skill === 'runecrafting')!;
    for (const id of Object.keys(carving.cost!) as ResourceId[]) {
      game.amounts.update((amounts) => ({ ...amounts, [id]: 1e6 }));
    }
    game.toggleTask(carving);
    vi.advanceTimersByTime(60_000);
    expect(prestige.candles() - idle).toBeCloseTo(120 / CANDLE_SECONDS, 3);
  });

  it('should let the same word work twice for an Enchanter', () => {
    const items = game.items.filter(({ slot, tier }) => slot !== 'finger' && tier === 1);
    const [first] = items;
    const second = items.find(({ slot }) => slot !== first.slot)!;
    game.crafted.set([first.id, second.id]);
    game.toggleEquipped(first);
    game.toggleEquipped(second);
    const { id } = game.words[0];
    game.written.set({ [first.id]: { id, tier: 1 }, [second.id]: { id, tier: 1 } });
    expect(game.workingWords().length).toBe(1);
    walk('enchanter');
    expect(game.workingWords().length).toBe(2);
  });
});

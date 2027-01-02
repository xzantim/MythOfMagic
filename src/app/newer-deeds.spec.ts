import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DeedList } from './deed-list';
import { NEWER_DEEDS } from './deeds.data';
import { DivinityService } from './divinity.service';
import { ITEMS, ItemId, MAX_IMPROVEMENTS, SPARE_LINES } from './game.data';
import { GameService } from './game.service';
import { pictureOf } from './pictures.data';
import type { PictureId } from './pictures.data';
import { PrestigeService } from './prestige.service';
import { ReadinessService } from './readiness.service';
import { TitleList } from './title-list';
import { TitleService } from './title.service';
import { ALL_TITLES, GODS_TITLE, NEWER_TITLES, TITLES } from './titles.data';
import { VoidService } from './void.service';

const OUTFIT: ItemId[] = ['staff5', 'hood5', 'robe5', 'cape5', 'boots5', 'amulet5'];

describe('the newer deeds and titles', () => {
  let game: GameService;
  const added = [...NEWER_TITLES, GODS_TITLE];
  const wear = (ids: ItemId[]) => {
    game.crafted.update((all) => [...all, ...ids]);
    for (const id of ids) game.toggleEquipped(ITEMS.find((each) => each.id === id)!);
  };
  const textOf = (list: typeof DeedList | typeof TitleList) => {
    const fixture = TestBed.createComponent<unknown>(list);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    localStorage.clear();
    game = TestBed.inject(GameService);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.resetTestingModule();
    vi.useRealTimers();
    localStorage.clear();
  });

  it('should not be done from the start, and say what each title really does', () => {
    const state = game.titleState();
    for (const { id, have, goal } of [...NEWER_DEEDS, ...added]) {
      expect(have(state), id).toBeLessThan(goal);
    }
    for (const { id, effects, rewardText } of added) {
      expect(pictureOf(Object.keys(effects)[0] as PictureId).shape, id).toBeTruthy();
      for (const factor of Object.values(effects)) {
        expect(rewardText, id).toContain(`${Math.round(Math.abs(factor - 1) * 100)}%`);
      }
    }
    expect(new Set(ALL_TITLES.map(({ name }) => name)).size).toBe(ALL_TITLES.length);
  });

  it('should leave a full collection book full, and nobody less ready than before', () => {
    const titles = TestBed.inject(TitleService);
    titles.earned.set([...TITLES, ...added].map(({ id }) => id));
    expect(titles.counted()).toBe(TITLES.length);
    const prestige = TestBed.inject(PrestigeService);
    const deeds = () =>
      TestBed.inject(ReadinessService)
        .lasting()
        .find(({ name }) => name === 'Deeds')!;
    const { goal } = deeds();
    prestige.deedsDone.set(NEWER_DEEDS.map(({ id }) => id));
    expect(deeds()).toMatchObject({ goal, have: NEWER_DEEDS.length });
  });

  it('should not change what the void brings', () => {
    const boats = (everything: boolean) => {
      const tide = TestBed.inject(VoidService);
      tide.load({ ...tide.save(), seed: 12345, loose: 300 });
      if (everything) {
        TestBed.inject(TitleService).earned.set(added.map(({ id }) => id));
        TestBed.inject(PrestigeService).deedsDone.set(NEWER_DEEDS.map(({ id }) => id));
      }
      const came = Array.from({ length: 200 }, () => tide.call());
      TestBed.resetTestingModule();
      localStorage.clear();
      return came;
    };
    const before = boats(false);
    expect(before.every((tier) => tier !== null)).toBe(true);
    expect(boats(true)).toEqual(before);
    // Pages turn up on trips and in digs, so nothing here makes those faster or luckier either.
    const effects = added.flatMap((title) => Object.keys(title.effects));
    for (const id of ['trips', 'leads', 'digLuck']) expect(effects).not.toContain(id);
  });

  it('should only count an item that is improved and enchanted as far as it goes', () => {
    wear(OUTFIT);
    const level = game.maxTier();
    const finished = () => game.deedState().finishedItems;
    const all = <T>(value: T) => Object.fromEntries(OUTFIT.map((id) => [id, value]));
    expect(finished()).toBe(0);
    game.improvements.update((now) => ({ ...now, ...all(MAX_IMPROVEMENTS) }));
    expect(finished()).toBe(0);
    game.enchanted.set(all({ id: 'power' as const, level: level - 1 }));
    expect(finished()).toBe(0);
    game.enchanted.set(all({ id: 'power' as const, level }));
    expect(finished()).toBe(6);
    game.improvements.update((now) => ({ ...now, staff5: MAX_IMPROVEMENTS - 1 }));
    expect(finished()).toBe(5);
    vi.advanceTimersByTime(1_000);
    expect(TestBed.inject(TitleService).earned()).not.toContain('lastStitch');
    game.improvements.update((now) => ({ ...now, staff5: MAX_IMPROVEMENTS }));
    vi.advanceTimersByTime(1_000);
    expect(TestBed.inject(TitleService).earned()).toContain('lastStitch');
  });

  it('should count the new kinds that the player wears', () => {
    wear(OUTFIT);
    expect(game.deedState().newLinesWorn).toBe(1); // the cape
    wear(['lantern1', 'spectacles1', 'coat1', 'shoes1', 'bell1']);
    expect(game.deedState().newLinesWorn).toBe(6);
    expect(SPARE_LINES).toHaveLength(8);
  });

  it('should not mention the pantheon before there is one', () => {
    const prestige = TestBed.inject(PrestigeService);
    expect(textOf(DeedList)).not.toContain('Call to the void');
    prestige.rewrites.set(1);
    expect(textOf(DeedList)).toContain('Call to the void 25 times');
    expect(textOf(DeedList)).not.toContain('pantheon');
    expect(textOf(TitleList)).toContain('A Friend in Every Valley');
    expect(textOf(TitleList)).not.toContain('pantheon');
    TestBed.inject(DivinityService).past.set([{ seat: 'hearth', name: 'Ada', score: 50 } as never]);
    expect(textOf(DeedList)).toContain('Have 3 gods in your pantheon');
    expect(textOf(TitleList)).toContain(GODS_TITLE.name);
  });
});

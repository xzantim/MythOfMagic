import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUINS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { ResourceId, SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { RequestService, requestOf } from './request.service';
import { GOODS_SECONDS, REQUESTS, REQUEST_SECONDS } from './requests.data';
import { RITUALS } from './rituals.data';
import { TotalsService } from './totals.service';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';

describe('Requests from the valleys', () => {
  let game: GameService;
  let requests: RequestService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    game = TestBed.inject(GameService);
    requests = TestBed.inject(RequestService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Lets word get round that the player is here. */
  function open(): void {
    TestBed.inject(TotalsService).count('dug');
    TestBed.inject(FamiliarService).found.set([FAMILIARS[0].id]);
    vi.advanceTimersByTime(1_000);
  }

  function setLevels(level: number): void {
    const xp = xpForLevel(level);
    game.xp.set(Object.fromEntries(SKILLS.map(({ id }) => [id, xp])) as Record<SkillId, number>);
  }

  function put(id: string): void {
    requests.load({ open: [{ id, done: [], goods: { plant1: 5 } }], secondsToNext: 600 });
  }

  it('should ask for what exists, and for goods from two or three systems', () => {
    expect(new Set(REQUESTS.map(({ id }) => id)).size).toBe(REQUESTS.length);
    for (const { needs, goods } of REQUESTS) {
      expect(GOODS_SECONDS[goods.form]).toBeGreaterThan(0);
      expect(needs.length).toBeGreaterThanOrEqual(1);
      expect(needs.length).toBeLessThanOrEqual(2);
      for (const need of needs) {
        expect(need.count).toBeGreaterThan(0);
        if (need.kind === 'dig' && need.ruin) {
          expect(RUINS.some(({ id }) => id === need.ruin)).toBe(true);
        }
        if (need.kind === 'trip') expect(PLACES.some(({ id }) => id === need.place)).toBe(true);
      }
    }
  });

  it('should bring three people once the player has dug and found a familiar', () => {
    vi.advanceTimersByTime(5_000);
    expect(requests.open()).toEqual([]);
    open();
    expect(requests.open().length).toBe(3);
    // Nobody asks for what a new player can't do.
    for (const { id, goods } of requests.open()) {
      const { needs, reward } = requestOf(id);
      expect(needs.some(({ kind }) => kind === 'ritual')).toBe(false);
      expect(reward).not.toBe('candle');
      const [[resource, amount]] = Object.entries(goods) as [ResourceId, number][];
      expect(amount).toBeGreaterThan(0);
      expect(amount).toBeLessThanOrEqual(game.caps()[resource]);
    }
  });

  it('should count what the player does for everyone at once', () => {
    requests.load({
      open: [
        { id: 'geese', done: [], goods: {} },
        { id: 'well', done: [], goods: {} },
      ],
      secondsToNext: 600,
    });
    requests.count({ kind: 'dig', ruin: 'house' });
    expect(requests.open().map(({ done }) => done)).toEqual([[1], [1, 0]]);
    requests.count({ kind: 'dig', ruin: 'mill' });
    expect(requests.open().map(({ done }) => done)).toEqual([[1], [2, 0]]);
    requests.count({ kind: 'dig', ruin: 'house' }, 9);
    expect(requests.open().map(({ done }) => done)).toEqual([[2], [3, 0]]);
  });

  it('should pay once for the goods and the needs together', () => {
    put('geese');
    const digs = TestBed.inject(ArchaeologyService);
    const leads = digs.leads();
    game.amounts.update((amounts) => ({ ...amounts, plant1: 10 }));
    game.help(requests.open()[0]);
    expect(requests.open().length).toBe(1);
    for (let dig = 0; dig < 2; dig++) {
      game.startDig(RUINS[0], false);
      for (let tile = 0; tile < 36; tile++) game.strikeAt('trowel', tile);
    }
    expect(game.readyRequests()).toBe(true);
    const [request] = requests.open();
    game.help(request);
    game.help(request);
    expect(requests.open()).toEqual([]);
    expect(game.amounts().plant1).toBe(5);
    expect(digs.leads()).toBe(leads + 2);
    expect(TestBed.inject(TotalsService).totals().helped).toBe(1);
    expect(game.lastHelped()?.gained).toBe('+2 leads');
  });

  it('should count trips, wisps, rituals and improvements', () => {
    put('moon');
    TestBed.inject(PrestigeService).load({ rewrites: 1, candles: 2 });
    const moonwell = RITUALS.find(({ id }) => id === 'moonwell')!;
    game.perform(moonwell);
    expect(requests.open()[0].done).toEqual([1, 0]);

    put('fence');
    const wayfaring = TestBed.inject(WayfaringService);
    const [hedgehog] = FAMILIARS;
    TestBed.inject(FamiliarService).found.set([hedgehog.id]);
    game.sendOnTrip(hedgehog, PLACES[0], 0.5);
    vi.advanceTimersByTime(31 * 60_000);
    game.welcomeHome(wayfaring.trips()[0]);
    expect(requests.open()[0].done).toEqual([1]);
  });

  it('should send somebody else a while after one has left', () => {
    open();
    const [{ id }] = requests.open();
    vi.advanceTimersByTime(REQUEST_SECONDS * 1_000);
    requests.remove(id);
    expect(requests.open().length).toBe(2);
    vi.advanceTimersByTime((REQUEST_SECONDS - 5) * 1_000);
    expect(requests.open().length).toBe(2);
    vi.advanceTimersByTime(10_000);
    expect(requests.open().length).toBe(3);
    expect(requests.open().some((each) => each.id === id)).toBe(false);
  });

  it('should stay through a rewrite, with goods that the player can make again', () => {
    setLevels(100);
    open();
    requests.count({ kind: 'dig', ruin: 'house' });
    const before = requests.open();
    game.rewrite();
    const after = requests.open();
    expect(after.map(({ id, done }) => [id, done])).toEqual(
      before.map(({ id, done }) => [id, done]),
    );
    for (const { goods } of after) {
      const [[resource, amount]] = Object.entries(goods) as [ResourceId, number][];
      expect(amount).toBeLessThanOrEqual(game.caps()[resource]);
    }
  });

  it('should keep them in a save, and leave out what is broken', () => {
    open();
    const saved = JSON.parse(JSON.stringify(requests.save()));
    requests.load(null);
    expect(requests.open()).toEqual([]);
    requests.load(saved);
    expect(requests.save()).toEqual(saved);
    requests.load({ open: [{ id: 'nobody', done: [], goods: {} }], secondsToNext: -5 });
    expect(requests.save()).toEqual({ open: [], secondsToNext: 0, recent: [] });
  });
});

import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUINS, TRAIL_LUCK } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { readDig } from './dig';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { GameService } from './game.service';
import { MOMENTUM, MOMENTUM_SECONDS, MOST_MOMENTUM, MomentumService } from './momentum.service';
import { PrestigeService } from './prestige.service';
import { RITUALS, RITUAL_PAIRS, RITUAL_SECONDS, RitualId } from './rituals.data';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';
import { WispService } from './wisp.service';

describe('Momentum, pairs of rituals and trails', () => {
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

  function perform(id: RitualId): void {
    prestige.candles.set(1);
    game.perform(RITUALS.find((each) => each.id === id)!);
  }

  describe('Momentum', () => {
    it('should grow with different things only, up to the most', () => {
      const momentum = TestBed.inject(MomentumService);
      const { taskSpeed, xp } = game.multipliers();
      momentum.add('wisp');
      momentum.add('wisp');
      expect(momentum.bonus()).toBeCloseTo(0.02);
      expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed * 1.02);
      expect(game.multipliers().xp).toBeCloseTo(xp * 1.02);
      for (const { id } of MOMENTUM) momentum.add(id);
      expect(momentum.bonus()).toBe(MOST_MOMENTUM);
    });

    it('should run out while the game is open, and stand still while the player is away', () => {
      const momentum = TestBed.inject(MomentumService);
      momentum.add('dig');
      vi.advanceTimersByTime((MOMENTUM_SECONDS - 60) * 1_000);
      expect(momentum.left().dig).toBeCloseTo(60, 0);

      vi.setSystemTime(Date.now() + 5 * 3_600_000);
      vi.advanceTimersByTime(1_000);
      expect(momentum.left().dig).toBeGreaterThan(50);
      vi.advanceTimersByTime(61_000);
      expect(momentum.bonus()).toBe(0);
    });

    it('should read only what makes sense from a save', () => {
      const momentum = TestBed.inject(MomentumService);
      momentum.load({ wisp: 9e9, dig: -1, trip: 'soon' as unknown as number });
      expect(momentum.left()).toEqual({ wisp: MOMENTUM_SECONDS });
      momentum.load(null);
      expect(momentum.left()).toEqual({});
    });
  });

  describe('Pairs of rituals', () => {
    it('should have one for every two rituals', () => {
      const keys = RITUAL_PAIRS.map(({ rituals }) => [...rituals].sort().join());
      expect(new Set(keys).size).toBe((RITUALS.length * (RITUALS.length - 1)) / 2);
    });

    it('should work while both are on, and be remembered', () => {
      prestige.rewrites.set(1);
      const { buildings } = prestige.effects();
      perform('hourglass');
      expect(prestige.pairsFound()).toEqual([]);
      perform('harvest');
      expect(prestige.pairsFound()).toEqual(['haymaking']);
      expect(prestige.effects().buildings).toBeCloseTo(buildings * 2);
      vi.advanceTimersByTime((RITUAL_SECONDS + 5) * 1_000);
      expect(prestige.effects().buildings).toBeCloseTo(buildings);
      prestige.load(JSON.parse(JSON.stringify(prestige.save())));
      expect(prestige.pairsFound()).toEqual(['haymaking']);
    });

    it('should bring leads faster only for as long as the pair is on', () => {
      prestige.rewrites.set(1);
      const digs = TestBed.inject(ArchaeologyService);
      perform('harvest');
      perform('moonwell');
      const before = digs.save().leads;
      vi.setSystemTime(Date.now() + 3_600_000);
      vi.advanceTimersByTime(1_000);
      // Ten minutes at three times the speed, and fifty at the usual one: a lead each 15 minutes.
      expect(digs.save().leads - before).toBeCloseTo((3 * 10 + 50) / 15, 1);
    });
  });

  describe('The trail of a wisp', () => {
    it('should lead to a lucky dig that takes no lead', () => {
      const digs = TestBed.inject(ArchaeologyService);
      const wisps = TestBed.inject(WispService);
      const [hedgehog] = FAMILIARS;
      TestBed.inject(FamiliarService).found.set([hedgehog.id]);
      TestBed.inject(TotalsService).count('dug');

      wisps.load({ waiting: 2 });
      game.catchWisp();
      expect(digs.trail()).toBeNull();
      vi.mocked(Math.random).mockReturnValue(0);
      game.catchWisp();
      expect(digs.trail()).toBe('lost');
      vi.mocked(Math.random).mockReturnValue(0.999);
      game.startDig(RUINS[0], true, null, null, null, true);
      expect(game.dig()).toBeNull();

      game.sendOnTrip(hedgehog, PLACES[0], 0.5);
      vi.advanceTimersByTime(31 * 60_000);
      game.welcomeHome(TestBed.inject(WayfaringService).trips()[0]);
      expect(digs.trail()).toBe('found');

      const leads = digs.leads();
      game.startDig(RUINS[0], true, null, null, null, true);
      expect(digs.leads()).toBe(leads);
      expect(game.dig()).toMatchObject({ rich: true, trail: true });
      expect(digs.trail()).toBeNull();
      expect(readDig(JSON.parse(JSON.stringify(game.dig())))?.trail).toBe(true);
      expect(digs.luck(true, false, null, null, true)).toBeCloseTo(digs.luck(true) * TRAIL_LUCK);
    });
  });
});

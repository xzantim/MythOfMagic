import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { ArchaeologyService } from './archaeology.service';
import { LEADS_PER_SCRAP, RUINS } from './archaeology.data';
import { Dig, canStrike, createDig, findAt, pickStrokes, readDig, strike } from './dig';
import { FAMILIARS, FamiliarId, MAX_FAMILIAR_LEVEL } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { ENCHANTMENTS, ITEMS, MOST_PUSHES, PUSH_SHARDS, RESOURCES } from './game.data';
import { GameService } from './game.service';
import { KNACKS, KnackId, knackText } from './knacks.data';
import { MOMENTS, MOMENT_SECONDS } from './moments.data';
import { MomentService } from './moment.service';
import { COMPANION_MOMENTS, RUIN_MOMENTS } from './near-moments.data';
import { POTIONS, oilTiles, tonicBottles, tonicSaves } from './potions.data';
import { PrestigeService } from './prestige.service';
import { RITUALS, THIRD_EYE_TILES } from './rituals.data';
import { SAVE_KEY } from './save.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';

/** Random numbers that are the same each time, so that a test can't fail by bad luck. */
function seeded(seed: number): () => number {
  return () => {
    seed = (seed * 16_807) % 2_147_483_647;
    return seed / 2_147_483_647;
  };
}

describe('Familiars in a dig', () => {
  const plan = { level: 30, rich: true, hasPages: true, hasWonder: false, luck: 1 };
  /** A dig in the last ruin, which has the most slabs. */
  const digWith = (id: FamiliarId | null, level = 20, seed = 5): Dig =>
    createDig('workshop', { ...plan, helper: id && { id, level } }, seeded(seed));
  const alone = digWith(null);

  it('should give every familiar a knack of its own, which gets better', () => {
    const ids = FAMILIARS.map(({ id }) => KNACKS[id].id);
    expect(new Set<KnackId>(ids).size).toBe(FAMILIARS.length);
    for (const { id } of FAMILIARS) {
      expect(KNACKS[id].amount(MAX_FAMILIAR_LEVEL)).toBeGreaterThan(KNACKS[id].amount(1));
      expect(knackText(id, 1)).not.toMatch(/undefined|NaN/);
      expect(knackText(id, 1)).not.toBe(knackText(id, MAX_FAMILIAR_LEVEL));
    }
  });

  it('should show only what is really there', () => {
    for (let seed = 1; seed < 60; seed++) {
      const bat = digWith('bat', 20, seed);
      expect(bat.known.length).toBe(4);
      expect(bat.known.every((tile) => findAt(bat, tile))).toBe(true);
      const cat = digWith('cat', 1, seed);
      expect(cat.known.length).toBe(2);
      const kinds = cat.finds.map(({ kind }) => kind);
      const best = (['page', 'artefact', 'cache', 'shards'] as const).find((kind) =>
        kinds.includes(kind),
      );
      expect(findAt(cat, cat.known[0])!.kind).toBe(best);
      const hedgehog = digWith('hedgehog', 20, seed);
      expect(hedgehog.open.length).toBe(4);
      expect(hedgehog.open.some((tile) => findAt(hedgehog, tile))).toBe(false);
      const snake = digWith('snake', 1, seed);
      expect(snake.known.length).toBe(3);
      expect(snake.known.every((tile) => snake.slabs.includes(tile))).toBe(true);
    }
  });

  it('should help with the slabs, the strokes and the pickaxe', () => {
    expect(digWith('salamander', 20).slabs.length).toBe(alone.slabs.length - 6);
    expect(digWith('stag', 20).strokes).toBe(alone.strokes + 3);
    const dragon = digWith('dragon', 1);
    expect(pickStrokes(dragon)).toBe(1);
    const once = strike(dragon, 'pick', 14);
    expect(once.strokesLeft).toBe(dragon.strokes - 1);
    expect(pickStrokes(once)).toBe(3);
  });

  it('should give a stroke back for a find with the badger', () => {
    let dig = digWith('badger', 20);
    const [find] = dig.finds;
    for (const tile of find.tiles) {
      for (let hits = 0; hits < 2 && canStrike(dig, 'trowel', tile); hits++) {
        dig = strike(dig, 'trowel', tile);
      }
    }
    const used = find.tiles.reduce((sum, tile) => sum + (dig.slabs.includes(tile) ? 2 : 1), 0);
    expect(dig.strokesLeft).toBe(dig.strokes - (used - 1));
  });

  it('should light tiles for an oil, and finds for the Third eye', () => {
    const dig = createDig('house', { ...plan, lit: 6, shown: 3 }, seeded(9));
    expect(new Set(dig.known).size).toBe(9);
    expect(dig.known.slice(0, 3).every((tile) => findAt(dig, tile))).toBe(true);
  });

  it('should go on with a dig from before familiars could help', () => {
    const { helper, known, lightPicks, ...old } = alone;
    expect(readDig(old)).toEqual({ ...old, helper: null, known: [], lightPicks: 0 });
    const odd = { ...alone, helper: { id: 'unicorn', level: 3 }, known: [99] };
    expect(readDig(odd)).toEqual({ ...alone, helper: null, known: [] });
  });
});

describe('Links between the systems', () => {
  let game: GameService;
  let archaeology: ArchaeologyService;
  let wayfaring: WayfaringService;
  let prestige: PrestigeService;
  const familiar = (id: FamiliarId) => FAMILIARS.find((each) => each.id === id)!;
  const place = (id: string) => PLACES.find((each) => each.id === id)!;
  const oil = POTIONS.find(({ id }) => id === 'oil1')!;
  const tonic = POTIONS.find(({ id }) => id === 'tonic1')!;
  const orchard = place('orchard');

  /** Starts from a save with these things changed. */
  function startWith(change: (save: any) => void): void {
    const save = JSON.parse(game.backup());
    save.familiars.found = ['bat', 'hedgehog', 'moth'];
    save.familiars.companion = 'bat';
    for (const { id } of RESOURCES) save.amounts[id] = 2_000;
    change(save);
    expect(game.restore(JSON.stringify(save))).toBe(true);
  }

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    game = TestBed.inject(GameService);
    archaeology = TestBed.inject(ArchaeologyService);
    wayfaring = TestBed.inject(WayfaringService);
    prestige = TestBed.inject(PrestigeService);
    startWith(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should take a familiar and an oil to a dig, and teach the familiar', () => {
    const familiars = TestBed.inject(FamiliarService);
    const before = familiars.save().travelled.hedgehog ?? 0;
    game.startDig(RUINS[0], false, familiar('hedgehog'), oil);
    const dig = game.dig()!;
    expect(dig.helper).toEqual({ id: 'hedgehog', level: 1 });
    expect(dig.known.length).toBe(oilTiles(1));
    expect(game.amounts().oil1).toBe(1_999);

    // It can't be in two places, now or after a reload.
    expect(wayfaring.atHome().map(({ id }) => id)).toEqual(['moth']);
    game.restore(game.backup());
    expect(game.dig()!.helper?.id).toBe('hedgehog');
    game.sendOnTrip(familiar('hedgehog'), orchard, 1);
    expect(wayfaring.trips()).toEqual([]);

    for (let tile = 0; tile < 36; tile++) {
      game.strikeAt('trowel', tile);
      game.strikeAt('trowel', tile);
    }
    expect(archaeology.isDigging()).toBe(false);
    expect(familiars.save().travelled.hedgehog).toBeGreaterThan(before);
    expect(wayfaring.atHome().map(({ id }) => id)).toContain('hedgehog');
  });

  it('should not dig with a familiar on a trip, or use oil for a dig that can’t start', () => {
    game.sendOnTrip(familiar('moth'), orchard, 1);
    game.startDig(RUINS[0], false, familiar('moth'));
    expect(game.dig()!.helper).toBeNull();
    game.startDig(RUINS[0], false, null, oil);
    expect(game.amounts().oil1).toBe(2_000);
  });

  it('should bring more luck with the moth', () => {
    const helper = { id: 'moth' as const, level: 20 };
    expect(archaeology.luck(false, false, helper)).toBeCloseTo(archaeology.luck(false) * 1.2);
  });

  it('should make a trip shorter with a tonic, and keep that in a save', () => {
    game.sendOnTrip(familiar('hedgehog'), orchard, 4, tonic);
    const length = 4 * 3_600 * (1 - tonicSaves(1));
    expect(game.amounts().tonic1).toBe(2_000 - tonicBottles(4));
    expect(wayfaring.trips()[0]).toMatchObject({ hours: 4, length, secondsLeft: length });
    const save = JSON.parse(game.backup());
    game.restore(JSON.stringify(save));
    expect(wayfaring.trips()[0].length).toBeCloseTo(length);
    // A trip from before the tonics.
    delete save.wayfaring.trips[0].length;
    save.wayfaring.trips[0].secondsLeft = 14_000;
    game.restore(JSON.stringify(save));
    expect(wayfaring.trips()[0].length).toBe(4 * 3_600);
  });

  it('should call a familiar back from a trip, but not one that is home already', () => {
    game.sendOnTrip(familiar('hedgehog'), orchard, 8);
    const [trip] = wayfaring.trips();
    vi.advanceTimersByTime(60_000); // the player taps with an older copy of the trip in hand
    const level = wayfaring.level();
    game.callBack(trip);
    expect(wayfaring.trips()).toEqual([]);
    expect(wayfaring.atHome().map(({ id }) => id)).toContain('hedgehog');
    expect(wayfaring.level()).toBe(level);
    expect(game.log()[0]).toContain('come home with nothing');

    game.sendOnTrip(familiar('hedgehog'), orchard, 1);
    game.passTrips(3_600);
    game.callBack(wayfaring.trips()[0]);
    expect(wayfaring.waiting().length).toBe(1);
  });

  it('should not send a familiar with a tonic that the player can’t pay for', () => {
    startWith((save) => (save.amounts.tonic1 = 3));
    game.sendOnTrip(familiar('hedgehog'), orchard, 8, tonic);
    expect(wayfaring.trips()).toEqual([]);
    expect(game.amounts().tonic1).toBe(3);
  });

  it('should bring home a scrap of map or a lead, with some luck', () => {
    const comeHome = () => {
      startWith((save) => {
        save.archaeology = { ...save.archaeology, leads: 0 };
        save.wayfaring.trips = [
          { familiar: 'hedgehog', place: 'orchard', hours: 1, length: 3_600, secondsLeft: 0 },
        ];
      });
      game.welcomeHome(wayfaring.trips()[0]);
    };
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.999);
    comeHome();
    expect(game.lastTrip()!.extra).toBeNull();
    expect([archaeology.leads(), archaeology.scraps()]).toEqual([0, 0]);

    random.mockReturnValue(0);
    comeHome();
    expect(archaeology.scraps()).toBe(1);
    expect(archaeology.leadsToHidden()).toBe(RUINS[1].leads - LEADS_PER_SCRAP);
    // The next one can't make it any cheaper, so it is a lead.
    game.sendOnTrip(familiar('hedgehog'), orchard, 1);
    vi.setSystemTime(Date.now() + 3_700_000);
    vi.advanceTimersByTime(200);
    const leads = archaeology.leads();
    game.welcomeHome(wayfaring.waiting()[0]);
    expect(archaeology.scraps()).toBe(1);
    expect(archaeology.leads()).toBe(leads + 1);
  });

  it('should use the scraps up with the ruin that they lead to', () => {
    startWith((save) =>
      Object.assign(save.archaeology, { scraps: 9, leads: 5, xp: 1e6, ruins: 2 }),
    );
    expect(archaeology.scraps()).toBe(2); // enough for 3 leads
    game.findRuin();
    expect(archaeology.ruins().length).toBe(3);
    expect(archaeology.leads()).toBe(5);
    expect(archaeology.scraps()).toBe(0);
  });

  it('should bring familiars home sooner while Moonwell is on', () => {
    startWith((save) => (save.prestige.rewrites = 1));
    game.sendOnTrip(familiar('hedgehog'), orchard, 1);
    game.perform(RITUALS.find(({ id }) => id === 'moonwell')!); // for 10 minutes
    vi.setSystemTime(Date.now() + 20 * 60_000);
    vi.advanceTimersByTime(100);
    expect(wayfaring.trips()[0].secondsLeft).toBeCloseTo(3_600 - 30 * 60, -1);
  });

  it('should hint at what is buried while the Third eye is on', () => {
    startWith((save) => (save.prestige.rewrites = 1));
    game.startDig(RUINS[0], false);
    expect(game.dig()!.known).toEqual([]);
    game.perform(RITUALS.find(({ id }) => id === 'thirdEye')!);
    const dig = game.dig()!;
    expect(dig.known.length).toBe(THIRD_EYE_TILES);
    expect(dig.known.every((tile) => findAt(dig, tile))).toBe(true);
    startWith((save) => {
      save.archaeology.dig = null;
      save.prestige.ritualSeconds.thirdEye = 60;
    });
    game.startDig(RUINS[0], false);
    expect(game.dig()!.known.length).toBe(THIRD_EYE_TILES);
    expect(prestige.ritualSeconds().thirdEye).toBeGreaterThan(0);
  });

  it('should push one enchantment past its limit with shards', () => {
    const [staff, hood] = ['staff1', 'hood1'].map((id) => ITEMS.find((each) => each.id === id)!);
    const power = ENCHANTMENTS.find(({ id }) => id === 'power')!;
    startWith((save) => {
      save.crafted = ['staff1', 'hood1'];
      save.equipped = { hand: 'staff1', head: 'hood1' };
      save.enchanted = { staff1: { id: 'power', level: 9 }, hood1: { id: 'power', level: 10 } };
      for (const { id } of RESOURCES) save.amounts[id] = 1e9;
      save.amounts.shards = 1_000;
    });
    expect(game.pushCost(staff)).toBeNull(); // essence can still raise it
    game.enchant(staff, power);
    const before = game.enchantmentBonus(staff)!.amount;
    for (let each = 0; each < 9; each++) game.push(staff);
    expect(game.enchantmentName(staff)).toBe(`Power 10 +${MOST_PUSHES}`);
    expect(game.enchantmentBonus(staff)!.amount).toBeCloseTo(before * 1.3);
    expect(game.amounts().shards).toBe(1_000 - PUSH_SHARDS * 6);
    expect(game.pushLevels(staff)).toBe(MOST_PUSHES);

    game.restore(game.backup());
    expect(game.pushLevels(staff)).toBe(MOST_PUSHES);
    game.push(hood); // only one at a time
    expect([game.pushLevels(staff), game.pushLevels(hood)]).toEqual([0, 1]);
    game.enchant(
      hood,
      ENCHANTMENTS.find(({ id }) => id === 'thrift')!,
    );
    expect(game.pushed()).toBeNull();
  });

  it('should have something to happen for every familiar and every ruin', async () => {
    expect(COMPANION_MOMENTS.map((each) => each.familiar)).toEqual(FAMILIARS.map(({ id }) => id));
    expect(RUIN_MOMENTS.map((each) => each.ruin)).toEqual(RUINS.map(({ id }) => id));
    const ids = [...MOMENTS, ...COMPANION_MOMENTS, ...RUIN_MOMENTS].map(({ id }) => id);
    expect(new Set(ids).size).toBe(ids.length);
    const moments = TestBed.inject(MomentService);
    await moments.fetchNear();
    vi.spyOn(Math, 'random').mockReturnValue(0); // always lucky
    for (const moment of [...COMPANION_MOMENTS, ...RUIN_MOMENTS]) {
      for (const [index, choice] of moment.choices.entries()) {
        expect(!!choice.badLuck, moment.id).toBe(choice.reward === 'luck');
        moments.load({ waiting: moment.id });
        expect(game.momentText(moment, choice), moment.id).not.toMatch(/undefined|NaN/);
        expect(game.chooseMoment(index)?.gained, moment.id).toBeTruthy();
      }
    }
  });

  it('should let things happen with the companion and at the last ruin', async () => {
    const moments = TestBed.inject(MomentService);
    await moments.fetchNear();
    vi.spyOn(Math, 'random').mockReturnValue(0);
    moments.load({ secondsToNext: 1 });
    moments.pass(2, 'mining');
    expect(moments.waiting()?.familiar).toBe('bat');
    const familiars = TestBed.inject(FamiliarService);
    const before = familiars.save().travelled.bat ?? 0;
    expect(game.momentText(moments.waiting()!, moments.waiting()!.choices[1])).toBe(
      '20 minutes’ worth of experience for the bat',
    );
    game.chooseMoment(1);
    expect(familiars.save().travelled.bat).toBe(before + MOMENT_SECONDS.learn);

    game.startDig(RUINS[0], false);
    game.restore(game.backup());
    moments.finish();
    familiars.companionId.set(null);
    moments.load({ secondsToNext: 1 });
    moments.pass(2, 'mining');
    expect(moments.waiting()?.ruin).toBe('house');
  });

  it('should teach the player when the familiar has nothing left to learn', () => {
    startWith((save) => (save.familiars.travelled = { bat: 1e9 }));
    const moment = COMPANION_MOMENTS.find((each) => each.familiar === 'bat')!;
    expect(game.momentText(moment, moment.choices[1])).toMatch(/XP$/);
  });

  it('should load a save from before the links', () => {
    const save = JSON.parse(game.backup());
    delete save.pushed;
    delete save.archaeology.scraps;
    delete save.archaeology.lastRuin;
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    expect(game.restore(JSON.stringify(save))).toBe(true);
    expect(game.pushed()).toBeNull();
    expect(archaeology.scraps()).toBe(0);
    expect(archaeology.lastRuin()).toBeNull();
  });

  it('should show the choices on the screens', async () => {
    startWith((save) => {
      save.crafted = ['staff1'];
      save.equipped = { hand: 'staff1' };
      save.enchanted = { staff1: { id: 'power', level: 10 } };
    });
    const fixture = TestBed.createComponent(App);
    const view = TestBed.inject(ViewState);
    const page: HTMLElement = fixture.nativeElement;
    const text = () => (fixture.detectChanges(), page.textContent!.replace(/\s+/g, ' '));

    view.activeTab.set('Explore');
    // Parts of the page are in @defer blocks, so they need a moment.
    await vi.waitFor(
      () => expect(text()).toContain('Marks 2 tiles with something underneath'),
      10_000,
    );
    view.digOil.set('oil1');
    expect(text()).toContain('You can see into 4 tiles');
    view.digHelper.set('none');
    expect(text()).not.toContain('Marks 2 tiles');
    view.exploreArea.set('trips');
    text();
    await vi.waitFor(() => expect(page.querySelector('app-wayfaring-panel')).toBeTruthy(), 10_000);
    expect(text()).toMatch(/\d+% chance of a lead/);
    view.activeTab.set('Crafting');
    view.craftingArea.set('equipment');
    view.benchArea.set('enchant');
    await vi.waitFor(() => expect(text()).toContain('Push it past its limit'), 10_000);
    view.equipmentArea.set('familiars');
    view.activeTab.set('Equipment');
    await vi.waitFor(() => expect(text()).toContain('In a dig: Marks 2 tiles'), 10_000);
  });
});

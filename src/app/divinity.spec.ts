import { TestBed } from '@angular/core/testing';
import { ApprenticeService } from './apprentice.service';
import { ArchaeologyService } from './archaeology.service';
import { RUINS } from './archaeology.data';
import {
  BOOST_PER_GOD,
  xpNeededWith,
  DEEP_SHELVES,
  FULL_SCORE,
  GOOD_WEATHER,
  MARKED_PAGES,
  SCORE_LINES,
  SEAT_IDS,
  SHORT_CUTS,
  STRONG_WALLS,
  STRENGTH_NEEDED,
  SeatId,
  scoreOf,
  strengthFrom,
} from './divinity.data';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { DREAMS } from './dreams.data';
import {
  Amounts,
  ITEMS,
  MAGIC_UPGRADES,
  ResourceId,
  SKILLS,
  SkillId,
  WORDS,
  fourthCost,
  listAmounts,
  wordCost,
  xpForLevel,
} from './game.data';
import { GameService } from './game.service';
import { GuildService } from './guild.service';
import { GUILDS } from './guilds.data';
import { LinnetBook } from './linnet-book';
import { Lodge } from './lodge';
import { OPENING_NAMES } from './story.data';
import { TIMES, lodgeText } from './lodge-texts.data';
import { PATHS } from './paths.data';
import { PerkService } from './perk.service';
import { SEALS, boostCost, glyphsFor } from './prestige.data';
import { SEATS } from './pantheon.data';
import { PrestigeService } from './prestige.service';
import { RITUALS } from './rituals.data';
import { SAVE_KEY } from './save.service';
import { STORES } from './storage.data';
import { StorageService } from './storage.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { ValleyService } from './valley.service';
import { DECORATIONS } from './valley.data';
import { CIRCLES, GIFTS, WAKING_LEVEL } from './waking.data';
import { WakingService } from './waking.service';

describe('Passing the book on', () => {
  let game: GameService;
  let divinity: DivinityService;
  let prestige: PrestigeService;
  let waking: WakingService;

  const open = (save?: object) => {
    TestBed.resetTestingModule();
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    game = TestBed.inject(GameService);
    divinity = TestBed.inject(DivinityService);
    prestige = TestBed.inject(PrestigeService);
    waking = TestBed.inject(WakingService);
  };
  const setLevels = (level: number) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(level)])) as Record<
        SkillId,
        number
      >,
    );
  /** Does what the Waking needs, and performs it. */
  const finishBook = () => {
    TestBed.inject(StoryService).load(28);
    prestige.seals.set(SEALS.length);
    waking.drawn.set(9);
    waking.given.set(GIFTS.map(({ id }) => id));
    waking.name.set('Wren');
    setLevels(WAKING_LEVEL);
    game.amounts.update((amounts) => ({ ...amounts, mana: 1e30 }));
    game.wake();
    expect(waking.woken()).toBe(true);
  };
  /** Gives the lodge another god. */
  const seat = (id: SeatId, score = FULL_SCORE, name = '') => {
    divinity.past.update((past) => [...past, { name: '', score, seat: null }]);
    game.takeSeat(id, name);
    expect(divinity.has(id)).toBe(true);
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    open();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should be worth 100 at most, with things that the game has enough of', () => {
    expect(FULL_SCORE).toBe(100);
    const most = Object.fromEntries(SCORE_LINES.map(({ id, most }) => [id, most]));
    expect(most).toMatchObject({
      dreams: DREAMS.length,
      ruins: RUINS.length,
      guilds: GUILDS.length,
    });
    const nothing = { woken: false, dreams: 0, feats: 0, ruins: 0, guilds: 0 };
    expect(scoreOf(nothing)).toBe(0);
    expect(scoreOf({ ...nothing, woken: true, feats: 50, dreams: 3 })).toBe(65 + 6 + 3);
    expect(SEATS.map(({ id }) => id)).toEqual([...SEAT_IDS]);
  });

  it('should change nothing in a first book', () => {
    expect(divinity.effectSources()).toEqual([]);
    expect(divinity.strength()).toBe(0);
    game.takeSeat('breath', 'Wren');
    expect(divinity.has('breath')).toBe(false);
    expect(prestige.seals()).toBe(0);
    expect(TestBed.inject(ApprenticeService).places()).toBe(0);
    expect(game.sidePlaces()).toBe(0);
    game.passOn('breath');
    expect(divinity.isLater()).toBe(false);
  });

  it('should start the book again, and seat a god who is as strong as what was done in it', () => {
    prestige.path.set(PATHS[0].id);
    finishBook();
    expect(game.bookProgress()).toEqual({
      woken: true,
      dreams: 0,
      feats: 0,
      ruins: 0,
      guilds: 0,
    });
    const chapters = TestBed.inject(StoryService).finished();
    const { rewritten } = TestBed.inject(TotalsService).totals();
    prestige.boosts.set({ ...prestige.boosts(), haste: 4 });
    prestige.glyphsEarned.set(500);
    prestige.foliosEarned.set(70);
    game.amounts.update((amounts) => ({ ...amounts, shards: 12 }));
    game.passOn('shadow', '  Wren ');

    expect(divinity.past()).toEqual([{ name: 'Wren', score: 65, seat: 'shadow' }]);
    expect(divinity.gods()).toEqual([{ seat: 'shadow', name: 'Wren', strength: 65 }]);
    expect(game.lowestLevel()).toBe(1);
    expect(game.amounts().mana).toBe(0);
    expect(game.amounts().shards).toBe(12);
    expect(prestige.seals()).toBe(0);
    expect(Object.values(prestige.boosts())).toEqual([0, 0, 0, 0]);
    expect(prestige.foliosEarned()).toBe(0);
    expect(prestige.glyphs()).toBe(0);
    expect(prestige.glyphsWaiting()).toBe(0);
    expect(waking.save()).toMatchObject({
      drawn: 0,
      given: [],
      woken: false,
      name: 'Wren',
      wakings: 1,
    });

    // What the player had to find out only once.
    expect(waking.hasWoken()).toBe(true);
    expect(prestige.pathsDone()).toEqual([PATHS[0].id]);
    expect(TestBed.inject(TotalsService).totals().rewritten).toBe(rewritten + 1);
    expect(TestBed.inject(StoryService).finished()).toBe(chapters);
    expect(game.sidePlaces()).toBe(1);
    expect(TestBed.inject(ApprenticeService).places()).toBeGreaterThan(1);
    expect(game.bookProgress()).toEqual({
      woken: false,
      dreams: 0,
      feats: 0,
      ruins: 0,
      guilds: 0,
    });
    game.passOn('names'); // needs another Waking
    expect(divinity.past()).toHaveLength(1);
  });

  it('should only count what is new in this book', () => {
    const dreams = TestBed.inject(DreamService);
    const guilds = TestBed.inject(GuildService);
    const archaeology = TestBed.inject(ArchaeologyService);
    const [first, second] = DREAMS;
    dreams.wins.set({ ...dreams.wins(), [first.id]: 2 });
    guilds.lines.update((lines) => ({ ...lines, [GUILDS[0].id]: 3 }));
    archaeology.copies.set({ [RUINS[0].artefacts[0].id]: 5 });
    finishBook();
    expect(game.bookProgress()).toMatchObject({ dreams: 1, guilds: 1, ruins: 1 });
    expect(dreams.strengthOf(first)).toBeGreaterThan(first.strength);
    game.passOn('breath');

    expect(game.bookProgress()).toMatchObject({ dreams: 0, guilds: 0, ruins: 0 });
    expect(dreams.strengthOf(first)).toBe(first.strength);
    expect(dreams.beaten()).toContain(first); // the keepsake stays
    dreams.wins.update((wins) => ({ ...wins, [first.id]: 3, [second.id]: 1 }));
    guilds.lines.update((lines) => ({ ...lines, [GUILDS[0].id]: 4 }));
    archaeology.copies.set({ [RUINS[0].artefacts[1].id]: 1, [RUINS[0].artefacts[0].id]: 5 });
    expect(game.bookProgress()).toMatchObject({ dreams: 2, guilds: 1, ruins: 1 });
    expect(dreams.strengthOf(first)).toBeGreaterThan(first.strength);
  });

  it('should count glyphs from the start of the book, without a debt for the valley', () => {
    const totals = TestBed.inject(TotalsService);
    const valley = TestBed.inject(ValleyService);
    totals.totals.update((counts) => ({ ...counts, mana: 1e18 }));
    valley.load({ owned: DECORATIONS.slice(0, 3).map(({ id }) => id) });
    const spent = valley.spent();
    expect(spent).toBeGreaterThan(0);
    finishBook();
    game.passOn('breath');
    expect(valley.spent()).toBe(spent);
    expect(prestige.glyphs()).toBe(0);
    expect(prestige.glyphsWaiting()).toBe(0);

    totals.totals.update((counts) => ({ ...counts, mana: counts.mana + 1e14 }));
    const waiting = prestige.glyphsWaiting();
    expect(waiting).toBeGreaterThan(0);
    expect(Math.abs(waiting - glyphsFor(1e14))).toBeLessThanOrEqual(1);
    prestige.glyphsEarned.set(waiting);
    expect(prestige.glyphs()).toBe(waiting);
  });

  it('should make a book faster with each god, and change it with each seat', () => {
    const before = prestige.effects();
    const space = game.spaceBonus();
    seat('hearth');
    expect(game.spaceBonus()).toBeCloseTo(space * DEEP_SHELVES);
    expect(prestige.effects().xp).toBeCloseTo((before.xp * BOOST_PER_GOD) / xpNeededWith(1));
    expect(prestige.effects().taskSpeed).toBeCloseTo(before.taskSpeed * BOOST_PER_GOD);

    expect(prestige.hasRule('sweepCandles')).toBe(false);
    seat('breath');
    expect(prestige.hasRule('sweepCandles')).toBe(true);
    const words = prestige.shareWords(1e9);
    seat('names');
    expect(prestige.shareWords(1e9)).toEqual({
      folios: MARKED_PAGES * words.folios,
      footnotes: MARKED_PAGES * words.footnotes,
    });

    seat('bones');
    seat('sleep');
    seat('weather');
    seat('doors');
    const { gathering, trips, leads } = prestige.effects();
    expect(gathering).toBeCloseTo(before.gathering * BOOST_PER_GOD ** 7);
    expect(trips).toBeCloseTo(before.trips * BOOST_PER_GOD ** 7 * SHORT_CUTS);
    expect(leads).toBeCloseTo(before.leads * BOOST_PER_GOD ** 7 * SHORT_CUTS);

    // The gods stay in the next book too.
    finishBook();
    game.passOn('name');
    expect(divinity.gods()).toHaveLength(8);
    expect(prestige.seals()).toBe(0);
    expect(divinity.giftsFor(3)).toBe(6);
  });

  it('should ask for more XP in the second book, and for less with each god after that', () => {
    const needed = Array.from({ length: SEAT_IDS.length + 1 }, (_, gods) => xpNeededWith(gods));
    expect(needed[0]).toBe(1);
    expect(needed[1]).toBeGreaterThan(1);
    expect(needed.at(-1)).toBe(1);
    expect(needed.slice(1)).toEqual(needed.slice(1).sort((a, b) => b - a));
    expect(xpNeededWith(SEAT_IDS.length + 1)).toBe(1);
  });

  it('should let the gods bring what their circle needs, and one gift each', () => {
    seat('breath');
    seat('names');
    prestige.seals.set(SEALS.length);
    setLevels(WAKING_LEVEL);
    game.amounts.update(
      (amounts) => Object.fromEntries(Object.keys(amounts).map((id) => [id, 0])) as typeof amounts,
    );
    expect(game.circleMana()).toBe(0);
    expect(game.drawCircle()).toBe(true);
    // Nobody sits on the seat of the second one.
    expect(game.circleMana()).toBe(CIRCLES[1].cost.mana);
    expect(game.drawCircle()).toBe(false);
    waking.drawn.set(2);
    expect(game.drawCircle()).toBe(true);

    waking.drawn.set(CIRCLES.length);
    expect(GIFTS.filter((gift) => game.canGive(gift))).toEqual(GIFTS.slice(0, 2));
    for (const gift of GIFTS) game.give(gift);
    expect(waking.given()).toEqual(GIFTS.slice(0, 2).map(({ id }) => id));
  });

  it('should still ask for the level and the seals of a circle that a god helps with', () => {
    seat('breath');
    expect(game.canDraw()).toBe(false);
    setLevels(CIRCLES[0].level);
    expect(game.canDraw()).toBe(true);
    waking.drawn.set(2);
    seat('names');
    setLevels(WAKING_LEVEL);
    expect(game.canDraw()).toBe(false);
  });

  it('should give twice as much from the skill that the weather suits', () => {
    const [plants, wood] = ['foraging', 'woodcutting'].map((skill) =>
      game.tasks.find((task) => task.skill === skill)!,
    );
    const each = () => [plants, wood].flatMap((task) => [game.taskYield(task), game.taskXp(task)]);
    divinity.weather.set('woodcutting');
    const before = each();
    seat('weather');
    const [herbs, herbXp, logs, logXp] = each();
    expect(herbs).toBeCloseTo(before[0] * BOOST_PER_GOD);
    const learned = BOOST_PER_GOD / xpNeededWith(1);
    expect(herbXp).toBeCloseTo(before[1] * learned);
    expect(logs).toBeCloseTo(before[2] * BOOST_PER_GOD * GOOD_WEATHER);
    expect(logXp).toBeCloseTo(before[3] * learned * GOOD_WEATHER);

    game.save();
    open();
    expect(divinity.weather()).toBe('woodcutting');
    divinity.weather.set('foraging');
    expect(game.taskYield(plants)).toBeCloseTo(before[0] * BOOST_PER_GOD * GOOD_WEATHER);
  });

  it('should light two different rituals with one candle', () => {
    const [first, second, third] = RITUALS;
    prestige.rewrites.set(1);
    seat('sleep');
    prestige.candles.set(1);
    game.perform(first);
    expect(prestige.candles()).toBe(0);
    game.perform(first); // the same one again needs a candle of its own
    expect(prestige.ritualSeconds()[first.id]).toBe(prestige.ritualLength());
    game.save();
    open();
    game.perform(second);
    expect(prestige.ritualSeconds()[second.id]).toBe(prestige.ritualLength());
    expect(prestige.candles()).toBeLessThan(1);
    expect(prestige.canPerform(third.id)).toBe(false);
  });

  it('should keep buildings and stores through a rewrite, but not when the book goes on', () => {
    const garden = game.buildingLines[0].tiers[0].id;
    const storage = TestBed.inject(StorageService);
    const build = () => {
      game.owned.update((owned) => ({ ...owned, [garden]: 12, [MAGIC_UPGRADES[0].id]: 5 }));
      game.empowered.update((counts) => ({ ...counts, [garden]: 1 }));
      storage.raiseTo({ ...storage.levels(), [STORES[0].id]: 4 });
      TestBed.inject(StoryService).load(28);
      setLevels(60);
      game.rewrite();
      expect(game.owned()[MAGIC_UPGRADES[0].id]).toBe(0);
    };
    build();
    expect(game.owned()[garden]).toBe(0);
    expect(storage.levels()[STORES[0].id]).toBe(0);
    seat('bones');
    build();
    expect(prestige.rewrites()).toBe(2);
    expect(game.owned()[garden]).toBe(12);
    expect(game.empowered()[garden]).toBe(1);
    expect(game.buildingSpeed()).toBeCloseTo(1.01);
    game.owned.update((owned) => ({ ...owned, [garden]: 900 }));
    expect(game.buildingSpeed()).toBe(1 + STRONG_WALLS);
    expect(storage.levels()[STORES[0].id]).toBe(4);

    finishBook();
    game.passOn('name');
    expect(game.owned()[garden]).toBe(0);
    expect(storage.levels()[STORES[0].id]).toBe(0);
  });

  it('should take off the boosts that Bones used to give, and no others', () => {
    seat('bones');
    prestige.glyphsEarned.set(boostCost(0));
    prestige.boosts.set({ insight: 4, resonance: 3, haste: 3, bounty: 3 });
    game.save();
    open();
    expect(prestige.glyphs()).toBeGreaterThanOrEqual(0);
    expect(Object.values(prestige.boosts()).reduce((sum, rank) => sum + rank, 0)).toBe(1);
  });

  it('should add a fourth rune to a word', () => {
    const staff = ITEMS.find(({ id }) => id === 'staff1')!;
    const [ken] = WORDS.filter(({ id }) => id === 'ken');
    game.crafted.set([staff.id]);
    game.amounts.update((amounts) => ({ ...amounts, ...wordCost(ken, 1) }));
    game.write(staff, ken);
    expect(game.wordOn(staff)?.word).toBe(ken);
    const cost = fourthCost('plants', 1);
    game.amounts.update((amounts) => ({ ...amounts, ...cost, ...fourthCost('metals', 1) }));
    game.addFourth(staff, 'plants');
    expect(game.wordOn(staff)?.fourth).toBeUndefined();

    seat('names');
    game.equipped.update((equipped) => ({ ...equipped, hand: staff.id }));
    const before = game.multipliers().xp;
    game.addFourth(staff, 'plants');
    expect(game.wordOn(staff)?.fourth).toBe('plants');
    expect(game.multipliers().xp).toBeGreaterThan(before);
    for (const id of Object.keys(cost)) expect(game.amounts()[id as ResourceId]).toBe(0);
    // Ken gives XP already, so there is one bonus for it and not two.
    expect(game.wordBonuses(ken, 1, 'plants').map(({ id }) => id)).toEqual(
      ken.bonuses.map(({ id }) => id),
    );
    expect(game.wordBonuses(ken, 1, 'metals')).toHaveLength(3);

    game.addFourth(staff, 'metals');
    game.save();
    open();
    expect(game.wordOn(staff)?.fourth).toBe('metals');
  });

  it('should keep the fourth rune when the same word comes in better runes', () => {
    seat('names');
    const staff = ITEMS.find(({ id }) => id === 'staff2')!;
    const [ken, other] = [
      WORDS.find(({ id }) => id === 'ken')!,
      WORDS.find(({ id }) => id !== 'ken')!,
    ];
    game.crafted.set([staff.id]);
    game.xp.update((xp) => ({ ...xp, runecrafting: xpForLevel(50) }));
    const give = (...costs: Amounts[]) => {
      game.amounts.update((all) => {
        const next = { ...all };
        for (const { id } of costs.flatMap(listAmounts)) next[id] = 0;
        for (const { id, amount } of costs.flatMap(listAmounts)) next[id] += amount;
        return next;
      });
    };
    give(wordCost(ken, 1));
    game.write(staff, ken, 1);
    give(fourthCost('plants', 1));
    game.addFourth(staff, 'plants');

    // The fourth rune needs the better runes as well.
    give(wordCost(ken, 2));
    expect(game.canWrite(staff, ken, 2)).toBe(false);
    give(wordCost(ken, 2), fourthCost('plants', 2));
    game.write(staff, ken, 2);
    expect(game.wordOn(staff)).toMatchObject({ tier: 2, fourth: 'plants' });
    for (const { id } of listAmounts(game.writeCost(staff, ken, 2))) {
      expect(game.amounts()[id]).toBe(0);
    }

    give(wordCost(other, 2));
    game.write(staff, other, 2);
    expect(game.wordOn(staff)?.word).toBe(other);
    expect(game.wordOn(staff)?.fourth).toBeUndefined();
  });

  it('should have one god on each seat, until all of them are taken', () => {
    seat('breath', 70, 'Wren');
    divinity.past.update((past) => [...past, { name: '', score: 90, seat: null }]);
    game.takeSeat('breath', 'Robin');
    expect(divinity.standing()).not.toBeNull();
    for (const id of SEAT_IDS.slice(1)) {
      game.takeSeat(id, '');
      divinity.past.update((past) => [...past, { name: '', score: 80, seat: null }]);
    }
    expect(divinity.isFull()).toBe(true);
    expect(divinity.strength()).toBe(70 + 90 + 7 * 80);
    game.takeSeat('breath', 'Robin');
    expect(divinity.gods()[0]).toEqual({ seat: 'breath', name: 'Wren', strength: 80 });
    expect(divinity.strength()).toBe(80 + 90 + 7 * 80);
    expect(divinity.gods()).toHaveLength(9);
  });

  it('should always be enough with nine gods, and only just with six', () => {
    const [{ points: least }] = SCORE_LINES;
    expect(9 * least).toBeGreaterThanOrEqual(STRENGTH_NEEDED);
    expect(8 * least).toBeLessThan(STRENGTH_NEEDED);
    expect(6 * FULL_SCORE).toBeGreaterThanOrEqual(STRENGTH_NEEDED);
    expect(6 * (FULL_SCORE - 3)).toBeLessThan(STRENGTH_NEEDED);
    expect(5 * FULL_SCORE).toBeLessThan(STRENGTH_NEEDED);
  });

  it('should seat everybody from an older save, and leave the lamps lit', () => {
    const past = [
      { name: 'Wren', score: 100 },
      { name: '', score: 50 },
    ];
    open({ divinity: { past, lodge: { lamps: 5, hands: 3 } } });
    expect([100, 75, 50, 40].map(strengthFrom)).toEqual([100, 83, 65, 65]);
    expect(divinity.past().map(({ score }) => score)).toEqual([100, 65]);
    expect(divinity.gods()).toEqual([]);
    expect(divinity.lampsLit()).toBe(true);
    game.takeSeat('doors', 'Wren');
    game.takeSeat('sleep', '');
    expect(divinity.strength()).toBe(165);
    expect(divinity.standing()).toBeNull();
    game.save();
    open(JSON.parse(localStorage.getItem(SAVE_KEY)!));
    expect(divinity.strength()).toBe(165); // not counted down a second time
    expect(divinity.lampsLit()).toBe(true);
    divinity.load({ past, lodge: { lamps: 4 } } as never);
    expect(divinity.lampsLit()).toBe(false);
  });

  it('should take both ways where a path splits, also when one was chosen already', () => {
    const [path] = PATHS;
    prestige.path.set(path.id);
    setLevels(prestige.turnLevel());
    game.takeTurn(1);
    expect(prestige.currentTurns()).toEqual([path.turns[1]]);
    const { potions } = prestige.effects();
    seat('doors');
    expect(prestige.currentTurns()).toEqual(path.turns);
    expect(prestige.effects().potions).toBeCloseTo(potions * path.turns[0].effects.potions!);

    prestige.turn.set(null);
    expect(prestige.currentTurns()).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(prestige.currentTurns()).toEqual(path.turns);
    expect(game.log().join()).toContain('you go both ways');
  });

  it('should make side tasks faster, on top of the perk and the miller', () => {
    const speed = (place: number) =>
      (game as unknown as { sideSpeed(place: number): number }).sideSpeed(place);
    expect(speed(0)).toBe(0.5);
    seat('shadow');
    expect([speed(0), speed(1)]).toEqual([1, 1]);
    vi.spyOn(TestBed.inject(PerkService), 'has').mockImplementation((id) => id === 'sideWork');
    expect([speed(0), speed(1)]).toEqual([1.5, 1]);
    prestige.maker.set('mill');
    expect([speed(0), speed(1)]).toEqual([2, 2]);
  });

  it('should go on after a save, and not carry anything over to a whole new game', () => {
    finishBook();
    game.passOn('hearth', 'Wren');
    setLevels(20);
    game.save();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    const before = divinity.save();
    open(saved);
    expect(divinity.save()).toEqual(before);
    expect(divinity.has('hearth')).toBe(true);
    expect(waking.wakings()).toBe(1);
    expect(waking.woken()).toBe(false);
    expect(TestBed.inject(StoryService).finished()).toBeGreaterThan(20);

    game.reset();
    expect(divinity.isLater()).toBe(false);
    expect(waking.hasWoken()).toBe(false);
    expect(divinity.effectSources()).toEqual([]);
  });

  it('should count what an older save has done as its first book', () => {
    finishBook();
    prestige.pathsDone.set([PATHS[0].id, PATHS[1].id]);
    prestige.makersDone.set(['potter']);
    game.save();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    delete saved.divinity;
    delete saved.waking.wakings;
    open(saved);
    expect(waking.wakings()).toBe(1);
    expect(game.bookProgress()).toMatchObject({ woken: true, feats: 1 });
    expect(divinity.isLater()).toBe(false);
  });

  it('should make the best of a broken save', () => {
    divinity.load({
      past: [{ name: 3, score: 1e9, seat: 'nowhere' }, null],
      start: { mana: 'x', dreams: { a: -4 } },
      feats: NaN,
    } as never);
    expect(divinity.past()).toEqual([
      { name: '', score: FULL_SCORE, seat: null },
      { name: '', score: 65, seat: null },
    ]);
    expect(divinity.start().mana).toBe(0);
    expect(divinity.feats()).toBe(0);
  });

  it('should keep Linnet waiting until levels go high enough for her', () => {
    finishBook();
    game.passOn('breath');
    const book = TestBed.createComponent(LinnetBook);
    book.detectChanges();
    const button = () =>
      (book.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('article button')!;
    expect(button().disabled).toBe(true);
    expect(book.nativeElement.textContent).toContain('Open the third seal first');
    prestige.seals.set(3);
    book.detectChanges();
    expect(button().disabled).toBe(false);
  });

  it('should say that buildings start again too, once they stay through a rewrite', () => {
    finishBook();
    const list = () => {
      const lodge = TestBed.createComponent(Lodge);
      lodge.detectChanges();
      const page = lodge.nativeElement as HTMLElement;
      page.querySelector<HTMLButtonElement>('button.special')!.click();
      lodge.detectChanges();
      return page.querySelector('.compare')!.textContent;
    };
    expect(list()).not.toContain('Buildings and stores');
    seat('bones');
    expect(list()).toContain('Buildings and stores');
  });

  it('should ask for a seat before it passes the book on, and then have a page for the new book', () => {
    finishBook();
    const lodge = TestBed.createComponent(Lodge);
    lodge.detectChanges();
    const page = lodge.nativeElement as HTMLElement;
    const special = () => page.querySelector<HTMLButtonElement>('button.special');
    expect(page.textContent).toContain('Your strength in this book: 65 of 100');
    expect(page.textContent).toContain(lodgeText(0).title);
    special()!.click();
    lodge.detectChanges();
    expect(divinity.isLater()).toBe(false);
    expect(page.textContent).toContain('What starts again');
    expect(page.textContent).toContain('0 of 9 gods');
    expect(special()!.disabled).toBe(true);
    page.querySelectorAll<HTMLButtonElement>('app-seat-choice button')[1].click();
    lodge.detectChanges();
    const field = page.querySelector<HTMLInputElement>('app-seat-choice input')!;
    expect(field.placeholder).toBe('The god of work');
    field.value = 'Wren';
    field.dispatchEvent(new Event('input'));
    lodge.detectChanges();
    special()!.click();
    lodge.detectChanges();
    expect(divinity.isLater()).toBe(true);
    // The scene is on the screen until the player opens the book.
    const scene = () => page.querySelector('app-passing-scene .words');
    expect(scene()!.textContent).toContain('Wren sits down in the lodge');
    expect(page.querySelectorAll('.rising')).toHaveLength(1);
    special()!.click();
    lodge.detectChanges();
    expect(scene()).toBeNull();
    // Then comes how the new book opens.
    expect(page.querySelector('app-introduction')!.textContent).toContain(OPENING_NAMES[1]);
    special()!.click();
    lodge.detectChanges();
    expect(page.querySelector('app-introduction')).toBeNull();
    expect(special()).toBeNull();
    expect(page.textContent).toContain('Wren, Shadow: strength 65');
    expect(page.textContent).toContain(TIMES[0].title);
    expect(page.textContent).toContain('1 of 9 gods');
    expect(page.textContent).not.toContain(`${STRENGTH_NEEDED}`);
    seat('doors');
    seat('sleep');
    lodge.detectChanges();
    expect(page.textContent).toContain(`265 of ${STRENGTH_NEEDED}`);
    expect(lodgeText(40)).toBe(TIMES.at(-1));
  });
});

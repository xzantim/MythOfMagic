import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchaeologyService } from './archaeology.service';
import { EggService } from './egg.service';
import { FAMILIARS } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { GameService, describeAmounts } from './game.service';
import { PrestigeService } from './prestige.service';
import { fixChance } from './test-chance';
import { MORNING } from './test-time';
import { SAVE_KEY } from './save.service';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { TotalId, TotalsService } from './totals.service';
import { WakingService } from './waking.service';
import { VoidCaller } from './void-caller.service';
import {
  BOATS,
  DAY_REWARDS,
  FADING,
  GOLD,
  MOST_DAILY_PAGES,
  PRIZES,
  PRIZE_BY_ID,
  Tier,
  tierFor,
} from './void.data';
import { SEALED_WORDS, openWord, sealWord } from './void-words';
import { VoidService } from './void.service';
import { Rewrite } from './rewrite';

describe('The void', () => {
  let game: GameService;
  let tide: VoidService;
  let caller: VoidCaller;
  let prestige: PrestigeService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    fixChance();
    open();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function open(): void {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    tide = TestBed.inject(VoidService);
    caller = TestBed.inject(VoidCaller);
    prestige = TestBed.inject(PrestigeService);
    vi.advanceTimersByTime(200);
  }

  function comeBackAfter(days: number): void {
    game.save();
    const date = new Date();
    date.setDate(date.getDate() + days);
    TestBed.resetTestingModule();
    vi.setSystemTime(date);
    open();
  }

  /** Finishes the first chapter. */
  function openVoid(): void {
    TestBed.inject(TotalsService).count('gathered', 100);
    vi.advanceTimersByTime(200);
  }

  /** Gives the player something of everything, so that every prize can come. */
  function playLong(): void {
    const totals = TestBed.inject(TotalsService);
    for (const id of ['processed', 'dug', 'brewed', 'carved', 'rewritten', 'refined'] as const) {
      totals.count(id, 500);
    }
    for (const { id } of game.skills) game.raiseTo(id, 60);
    prestige.rewrites.set(1);
    const familiars = TestBed.inject(FamiliarService);
    familiars.found.set(FAMILIARS.map(({ id }) => id));
    const items = game.items.filter(({ tier }) => tier === 1);
    game.crafted.set(items.map(({ id }) => id));
    for (const item of items) if (!game.isEquipped(item)) game.toggleEquipped(item);
  }

  /** Puts a boat with this in it at the step. */
  function bring(id: string): void {
    const { tier } = PRIZE_BY_ID.get(id)!;
    tide.landed.set({ tier, prizes: [id] });
  }

  it('should open when the first chapter ends, with one page', () => {
    expect(tide.isOpen()).toBe(false);
    openVoid();
    expect(tide.isOpen()).toBe(true);
    expect(tide.pages()).toBe(1);
    expect(caller.scene()).toBe('step');
    tide.markSeen('step');
    expect(caller.scene()).toBeNull();
  });

  it('should bring a page a day, and let a few of them wait', () => {
    openVoid();
    comeBackAfter(1);
    expect(tide.daily()).toBe(2);
    comeBackAfter(30);
    expect(tide.daily()).toBe(MOST_DAILY_PAGES);
    caller.call();
    comeBackAfter(-3); // a clock that goes back brings nothing
    expect(tide.daily()).toBe(MOST_DAILY_PAGES - 1);
  });

  it('should have chances that add up, with gold once in 1,000', () => {
    expect(BOATS.reduce((sum, { per1000 }) => sum + per1000, 0)).toBe(1_000);
    expect(tierFor(0)).toBe(GOLD);
    expect(tierFor(0.00099)).toBe(GOLD);
    expect(tierFor(0.0011)).toBe(4);
    expect(tierFor(0.9999)).toBe(0);
  });

  it('should keep its promises, and come close to its chances', () => {
    openVoid();
    tide.addPages(30_000);
    const counts = [0, 0, 0, 0, 0, 0];
    let [sinceStar, sinceEmber] = [0, 0];
    for (let each = 0; each < 30_000; each++) {
      const tier = tide.call()!;
      counts[tier]++;
      sinceStar = tier >= 3 ? 0 : sinceStar + 1;
      sinceEmber = tier >= 4 ? 0 : sinceEmber + 1;
      expect(sinceStar).toBeLessThan(18);
      expect(sinceEmber).toBeLessThan(48);
    }
    expect(counts[GOLD]).toBeGreaterThan(10);
    expect(counts[GOLD]).toBeLessThan(55);
    expect(counts[0] / 30_000).toBeCloseTo(0.443, 1);
  });

  it('should always have something that a new player can use in every boat', () => {
    openVoid();
    for (const { tier } of BOATS) {
      const pool = caller.pool().filter((prize) => prize.tier === tier);
      expect(pool.length).toBeGreaterThanOrEqual(tier === GOLD ? 3 : 1);
    }
  });

  it.each(PRIZES.map(({ id }) => id))('should give a new player something for: %s', (id) => {
    openVoid();
    bring(id);
    const text = caller.keep()!;
    expect(text).toBeTruthy();
    expect(text).not.toMatch(/undefined|NaN|null/);
    expect(tide.landed()).toBeNull();
    game.save();
    open();
    expect(tide.isOpen()).toBe(true);
  });

  it.each(PRIZES.map(({ id }) => id))('should give an experienced player: %s', (id) => {
    openVoid();
    playLong();
    if (id === 'glue') {
      const archaeology = TestBed.inject(ArchaeologyService);
      archaeology.copies.set({ [archaeology.ruins()[0].artefacts[0].id]: 1 });
    }
    if (caller.pool().some((prize) => prize.id === id)) {
      bring(id);
      const text = caller.keep()!;
      expect(text).not.toMatch(/undefined|NaN|null|can’t use/);
    } else expect(['newspaper']).toContain(id);
  });

  it('should bring the same boats after going back to an earlier copy', () => {
    openVoid();
    tide.addPages(20);
    const copy = game.backup();
    const tiers = () =>
      Array.from({ length: 20 }, () => {
        tide.landed.set(null); // no more calls while a gold boat waits
        return caller.call()!.prizes[0];
      });
    const first = tiers();
    game.restore(copy);
    expect(tiers()).toEqual(first);
  });

  it('should keep a boat that waits, also over a reload, and hand it out once', () => {
    openVoid();
    const landed = caller.call();
    open();
    expect(tide.landed()).toEqual(landed);
    expect(tide.pages()).toBe(0);
    expect(caller.keep()).toBeTruthy();
    expect(caller.keep()).toBeNull();
    expect(caller.call()).toBeNull();
  });

  it('should bring back a better boat, or none', () => {
    openVoid();
    const results = new Set<number | null>();
    for (let each = 0; each < 60; each++) {
      bring('jar');
      results.add(caller.push()?.tier ?? null);
    }
    expect(results).toEqual(new Set([null, 1]));
    tide.landed.set({ tier: GOLD, prizes: ['lamp', 'week', 'hands'] });
    expect(caller.push()).toBeNull();
    expect(tide.landed()?.tier).toBe(GOLD);
  });

  it('should never choose from a gold boat for the player', () => {
    openVoid();
    tide.addPages(20);
    tide.landed.set({ tier: GOLD, prizes: ['week', 'lamp', 'hands'] });
    expect(caller.call()).toBeNull();
    expect(caller.callTen()).toEqual([]);
    expect(tide.pages()).toBe(21);
    const { taskSpeed } = game.multipliers();
    caller.keep('lamp');
    expect(game.multipliers().taskSpeed).toBeCloseTo(2 * taskSpeed);
  });

  it('should stop ten calls at a gold boat', () => {
    openVoid();
    tide.addPages(20);
    const call = vi.spyOn(tide, 'call');
    call.mockReturnValueOnce(0).mockReturnValueOnce(GOLD);
    expect(caller.callTen().length).toBe(1);
    expect(tide.landed()?.tier).toBe(GOLD);
    expect(tide.landed()?.prizes.length).toBe(3);
  });

  it('should give mana for something that the player can’t use any more', () => {
    openVoid();
    bring('blanket');
    expect(caller.keep()).toMatch(/can’t use that any more, so it turns into mana: \+.*Mana/);
  });

  it('should moor what doesn’t fit, and bring it in later', () => {
    openVoid();
    bring('week');
    caller.keep();
    expect(tide.hasMoored()).toBe(true);
    const [id] = Object.keys(tide.moored()) as (keyof ReturnType<typeof game.amounts>)[];
    const waiting = tide.moored()[id]!;
    game.amounts.update((amounts) => ({ ...amounts, [id]: 0 }));
    vi.advanceTimersByTime(200);
    expect(game.amounts()[id]).toBeGreaterThan(0);
    expect(tide.moored()[id] ?? 0).toBeLessThan(waiting);
  });

  it('should make room with one gift to the valley, also when more is waiting', () => {
    openVoid();
    const cap = game.caps().plant1;
    game.amounts.update((amounts) => ({ ...amounts, plant1: cap }));
    game.toggleTask(game.tasks.find(({ id }) => id === 'gather.plant1')!);
    tide.moor({ plant1: 3 * cap + 0.5, log1: 50 });
    vi.advanceTimersByTime(1_000);
    expect(game.isWaiting()).toBe(true);
    expect(game.waitingAtStep('plant1')).toBe(3 * cap);

    const gift = Math.floor(cap / 2) + 3 * cap;
    expect(game.valleyGift('plant1')).toBe(gift);
    game.sendToValley('plant1');
    expect(
      game
        .log()
        .some((text) => text.includes(`Sent to the valley: ${describeAmounts({ plant1: gift })}`)),
    ).toBe(true);
    expect(game.waitingAtStep('plant1')).toBe(0);
    vi.advanceTimersByTime(1_000);
    expect(game.isWaiting()).toBe(false);
    expect(game.amounts().plant1).toBeLessThan(cap * 0.75);
    expect(game.amounts().log1 + (tide.moored().log1 ?? 0)).toBe(50);
  });

  it('should give one page a day for a rewrite, and end what lasts until then', () => {
    openVoid();
    tide.keep('shoes', 'rewrite');
    tide.keep('shell', 'ever');
    const pages = tide.pages();
    expect(tide.rewrite(1)).toBe(true);
    expect(tide.rewrite(1)).toBe(false);
    expect(tide.pages()).toBe(pages + 1);
    expect(tide.countOf('shoes')).toBe(0);
    expect(tide.countOf('shell')).toBe(1);
    expect(tide.rewrite(2)).toBe(true);
  });

  it('should start again with a new game', () => {
    openVoid();
    tide.keep('lamp', 'ever');
    game.reset();
    expect(tide.isOpen()).toBe(false);
    expect(tide.countOf('lamp')).toBe(0);
    openVoid();
    expect(tide.pages()).toBe(1);
  });

  it('should find loose pages by chance, more with luck, and only once it’s open', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(tide.findPage('wisp', 1)).toBe(false);
    openVoid();
    expect(tide.findPage('wisp', 0)).toBe(true);
    random.mockReturnValue(1.5 / 150);
    expect(tide.findPage('wisp', 0)).toBe(false);
    expect(tide.findPage('wisp', 1)).toBe(true);
  });

  it('should take each code word once in a save', async () => {
    const sealed = [await sealWord('made up', 5), await sealWord('colours', 'choose')];
    expect(await openWord('something else', sealed)).toBeNull();
    const pages = (await openWord('  Made   UP ', sealed))!;
    expect(pages).toMatchObject({ pages: 5, choose: false });
    expect(tide.redeem(pages)).toBe(true);
    expect(tide.redeem(pages)).toBe(false);
    expect(tide.loose()).toBe(5);
    const saved = JSON.parse(JSON.stringify(tide.save()));
    tide.load(saved);
    expect(tide.redeem(pages)).toBe(false);
    expect(tide.redeem((await openWord('colours', sealed))!)).toBe(true);
    expect(caller.choose(GOLD)?.tier).toBe(GOLD);
    caller.keep();
    expect(caller.choose(GOLD)).toBeNull();
  });

  it('should seal large numbers of pages, and still read words without a high byte', async () => {
    const large = await sealWord('made up', 1_000);
    expect(await openWord('made up', [large])).toMatchObject({ pages: 1_000, choose: false });
    const { id, gift } = await sealWord('made up', 5);
    expect(await openWord('made up', [{ id, gift }])).toMatchObject({ pages: 5, choose: false });
  });

  it('should let a word work again only in a new game', () => {
    const word = { id: 'ab'.repeat(16), pages: 5, choose: false };
    tide.redeem(word);
    game.rewrite();
    expect(tide.redeem(word)).toBe(false);
    game.reset();
    expect(tide.redeem(word)).toBe(true);
  });

  it('should not show what the words give', () => {
    expect(new Set(SEALED_WORDS.map(({ id }) => id)).size).toBe(SEALED_WORDS.length);
    for (const { id } of SEALED_WORDS) expect(id).toMatch(/^[0-9a-f]{32}$/);
  });

  it('should keep eggs that are sure to be rare', () => {
    openVoid();
    playLong();
    bring('threeEggs');
    caller.keep();
    const eggs = TestBed.inject(EggService);
    game.save();
    open();
    expect(TestBed.inject(EggService).nest().length).toBe(eggs.nest().length);
    expect(
      TestBed.inject(EggService)
        .nest()
        .every(({ rare }) => rare),
    ).toBe(true);
  });

  it('should add glyphs without slowing down the next ones', () => {
    openVoid();
    playLong();
    const waiting = prestige.glyphsWaiting();
    const glyphs = prestige.glyphs();
    bring('otherTelling');
    caller.keep();
    expect(prestige.glyphs()).toBeGreaterThanOrEqual(glyphs + 10);
    expect(prestige.glyphsWaiting()).toBe(waiting);
  });

  it('should add two tasks at full speed', () => {
    openVoid();
    const places = game.sidePlaces();
    bring('hands');
    caller.keep();
    expect(game.sidePlaces()).toBe(places + 2);
  });

  it('should read a damaged save', () => {
    tide.load({
      isOpen: 'yes',
      daily: 99,
      loose: -4,
      since: 'x',
      seed: null,
      landed: { tier: 5, prizes: ['jar', 7] },
      ever: { lamp: 1.5, nothing: 3 },
      moored: { mana: Infinity, log1: 5, thing: 4 },
      choices: [9, 2],
      used: { 0: 'x' },
      scenes: ['step', 'x'],
    } as never);
    const saved = tide.save();
    expect(saved).toMatchObject({ isOpen: false, daily: 3, loose: 0, landed: null });
    expect(saved).toMatchObject({ ever: { lamp: 1 }, moored: { log1: 5 }, choices: [2] });
    expect(saved).toMatchObject({ used: [], scenes: ['step'], since: [0, 0] });
  });

  it('should bring something else on each day of the week, also after a missed day', () => {
    openVoid();
    const rewards: (string | null)[] = [];
    for (const gap of [1, 1, 3, 1, 1]) {
      comeBackAfter(gap);
      rewards.push(game.awayReport()!.visit!.reward);
    }
    expect(DAY_REWARDS.length).toBe(7);
    expect(rewards[0]).toMatch(/XP$/);
    expect(rewards.every((reward) => reward && !/undefined|NaN/.test(reward))).toBe(true);
    const { loose } = tide.save();
    comeBackAfter(1);
    expect(game.awayReport()!.visit!.gift).toMatch(/loose page/);
    expect(tide.loose()).toBe(loose + 1);
  });

  it('should have a prize of every kind of boat whose numbers are its own', () => {
    expect(new Set(PRIZES.map(({ id }) => id)).size).toBe(PRIZES.length);
    for (const tier of [0, 1, 2, 3, 4, 5] as Tier[]) {
      expect(PRIZES.filter((prize) => prize.tier === tier).length).toBeGreaterThan(6);
    }
  });

  /** Lets some hours pass with the page open, without every tick in between. */
  function pass(hours: number): void {
    vi.setSystemTime(Date.now() + hours * 3_600_000);
    vi.advanceTimersByTime(2_000);
  }

  /** Gets the player ready to rewrite. */
  function getReady(): void {
    openVoid();
    playLong();
    const totals = TestBed.inject(TotalsService);
    const waking = TestBed.inject(WakingService);
    for (const { goal } of CHAPTERS.slice(0, 9)) {
      if (goal.total === 'drawn') waking.drawn.set(goal.amount);
      else totals.count(goal.total as TotalId, goal.amount);
    }
    expect(game.canRewrite()).toBe(true);
  }

  it('should go through a rewrite with a boat at the step and goods that wait', () => {
    getReady();
    tide.landed.set({ tier: 2, prizes: ['window'] });
    tide.moor({ mana: 500 });
    tide.keep('gloves', 'rewrite');
    const pages = tide.pages();
    game.rewrite();
    expect(tide.pages()).toBe(pages + 1);
    expect(tide.landed()?.prizes).toEqual(['window']);
    expect(tide.hasMoored()).toBe(false);
    expect(tide.countOf('gloves')).toBe(0);
    expect(caller.keep()).toContain('+30% mana');
    playLong();
    game.rewrite();
    expect(tide.pages()).toBe(pages + 1); // only once a day
  });

  it('should say what from the void ends with a rewrite, and only if there is something', () => {
    getReady();
    const losses = () => {
      const screen = TestBed.createComponent(Rewrite);
      screen.detectChanges();
      const page: HTMLElement = screen.nativeElement;
      [...page.querySelectorAll('button')]
        .find((button) => button.textContent!.includes('Rewrite…'))!
        .click();
      screen.detectChanges();
      return page.querySelector('.compare ul')!.textContent!;
    };
    tide.keep('shell', 'ever'); // this one stays
    expect(losses()).not.toContain('the void');
    for (let each = 0; each < 7; each++) tide.keep('gloves', 'rewrite');
    tide.keep('diary', 'rewrite');
    tide.keep('flame', 'rewrite');
    const gathered = Math.round((1.25 ** 6.9 - 1) * 100);
    expect(tide.endsWithRewrite()).toEqual([
      '+20% skill XP',
      `+${gathered}% materials gathered`,
      'rituals that burn without candles',
    ]);
    expect(losses()).toContain(`What the void lent you: +20% skill XP, +${gathered}% materials`);
    game.rewrite();
    expect(tide.endsWithRewrite()).toEqual([]);
  });

  it('should keep the best item through a rewrite, and legendary', () => {
    getReady();
    bring('lifesWork');
    expect(caller.keep()).toContain('stays with you when you rewrite');
    const item = game.items.find(({ id }) => id === tide.keepsafe())!;
    game.rewrite();
    expect(game.isCrafted(item)).toBe(true);
    expect(game.isEquipped(item)).toBe(true);
    expect(game.itemQuality(item)?.id).toBe('legendary');
    game.save();
    open();
    expect(game.isEquipped(item)).toBe(true);
    playLong();
    game.rewrite();
    expect(game.isCrafted(item)).toBe(true);
    expect(game.improvements()[item.id]).toBeGreaterThanOrEqual(0);
  });

  it('should keep the rituals alight until the next rewrite', () => {
    getReady();
    bring('flame');
    caller.keep();
    pass(3);
    const seconds = () => Object.values(prestige.ritualSeconds());
    expect(Math.min(...seconds())).toBeGreaterThanOrEqual(3_600);
    game.rewrite();
    expect(tide.hasFlame()).toBe(false);
    pass(3);
    expect(Math.max(...seconds())).toBe(0);
  });

  it('should make a wonder much more likely in only one dig', () => {
    getReady();
    bring('spade');
    caller.keep();
    vi.spyOn(Math, 'random').mockReturnValue(0.02);
    expect(tide.spade()).toBe(true);
    const archaeology = TestBed.inject(ArchaeologyService);
    archaeology.bringLead();
    archaeology.start(archaeology.ruins()[0], true);
    expect(JSON.stringify(archaeology.dig())).toContain('wonder');
    expect(tide.spade()).toBe(false);
  });

  it('should keep what lasts with prizes up to their limits, and never more', () => {
    getReady();
    for (let each = 0; each < 10; each++) {
      bring('lamp');
      caller.keep();
    }
    expect(tide.countOf('lamp')).toBe(3);
    const [lamp] = tide.effectSources();
    expect(lamp.effects.xp).toBeCloseTo(4.5);
  });

  it('should let lasting prizes fade past their limits, say so, and then stop', () => {
    getReady();
    for (let each = 0; each < 6; each++) {
      bring('heart');
      expect(caller.keep()).not.toContain('strength');
    }
    const xp = () => tide.effectSources()[0].effects.xp;
    const isComing = () => caller.pool().some(({ id }) => id === 'heart');
    let worth = 6;
    expect(xp()).toBeCloseTo(1.06 ** worth);
    for (const strength of [0.9, 0.8, 0.7]) {
      expect(isComing()).toBe(true);
      bring('heart');
      expect(caller.keep()).toContain(`at ${Math.round(strength * 100)}% strength`);
      worth += strength;
      expect(xp()).toBeCloseTo(1.06 ** worth);
    }
    expect(isComing()).toBe(false);
    bring('heart');
    expect(caller.keep()).toContain('turns into mana');
    expect(tide.countOf('heart')).toBe(9);
    for (let each = 0; each < 20; each++) tide.keep('cupboard', 'ever');
    expect(tide.space()).toBeCloseTo(1 + 0.05 * 12.4); // even if a save has too many
  });

  it('should never run out of things for a starlit boat', () => {
    getReady();
    const hours = game.rate('mana') * 720 * 60;
    bring('lake');
    caller.keep();
    expect((game.amounts().mana ?? 0) + (tide.moored().mana ?? 0)).toBeGreaterThanOrEqual(hours);
    const lowest = [...game.skills]
      .sort((a, b) => game.levels()[a.id].level - game.levels()[b.id].level)
      .slice(0, 3)
      .map(({ id }) => id);
    const before = { ...game.xp() };
    bring('minutes');
    expect(caller.keep()!.match(/XP/g)).toHaveLength(3);
    for (const id of lowest) expect(game.xp()[id]).toBeGreaterThan(before[id]);
    bring('orchard');
    expect(caller.keep()!.match(/XP/g)).toHaveLength(3); // foraging, woodcutting and mining
    for (let each = 0; each < 30; each++) {
      for (const id of ['lake', 'minutes', 'orchard']) {
        bring(id);
        expect(caller.keep()).not.toContain('turns into mana');
      }
    }
    const pool = caller.pool().map(({ id }) => id);
    expect(pool).toEqual(expect.arrayContaining(['lake', 'orchard', 'minutes']));
  });

  it('should always have something in every boat, also when the player has it all', () => {
    getReady();
    for (const { id, gives } of PRIZES) {
      const most =
        gives.kind === 'bonus' || gives.kind === 'space' ? gives.most + FADING.length : 1;
      for (let each = 0; each < most; each++) tide.keep(id, 'ever');
    }
    for (const { id } of game.skills) game.raiseTo(id, prestige.levelCap());
    for (const { tier } of BOATS) {
      expect(caller.pool().some((prize) => prize.tier === tier)).toBe(true);
    }
  });

  it('should not lose anything when a day passes with the page open', () => {
    openVoid();
    caller.call();
    const landed = tide.landed();
    pass(24);
    expect(tide.daily()).toBe(1);
    expect(tide.asked()).toBe(0);
    expect(tide.landed()).toEqual(landed);
  });

  it('should open in an older save that is far into the story', () => {
    openVoid();
    const save = JSON.parse(game.backup());
    delete save.void;
    delete save.visits.days;
    expect(game.restore(JSON.stringify(save))).toBe(true);
    vi.advanceTimersByTime(200);
    expect(tide.isOpen()).toBe(true);
    expect(tide.pages()).toBe(1);
  });

  it('should tell the later scenes only when the story has got there', () => {
    openVoid();
    tide.markSeen('step');
    for (let each = 0; each < 3; each++) {
      bring('jar');
      caller.push();
    }
    expect(tide.nextScene(false)).toBeNull();
    const finished = vi.spyOn(TestBed.inject(StoryService), 'finished');
    finished.mockReturnValue(28);
    expect(tide.nextScene(false)).toBeNull();
    finished.mockReturnValue(29);
    expect(tide.nextScene(false)).toBe('arden');
    tide.markSeen('arden');
    expect(tide.nextScene(true)).toBeNull(); // nobody has heard the player yet
    caller.call();
    expect(tide.nextScene(false)).toBeNull();
    expect(tide.nextScene(true)).toBe('el');
  });

  /** Lets another tab use up the pages, with one boat still at the step. */
  function playElsewhere(): void {
    game.save();
    const data = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    data.void = { ...data.void, daily: 0, loose: 0, choices: [], landed: null, calls: 99 };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  it('should go on from another tab when the player calls ten times', () => {
    openVoid();
    tide.addPages(20);
    bring('jar');
    playElsewhere();
    expect(caller.callTen()).toEqual([]);
    expect(tide.pages()).toBe(0);
    expect(tide.calls()).toBe(99);
  });

  it('should not bring a chosen boat that another tab has had', () => {
    openVoid();
    tide.choices.set([4]);
    bring('jar');
    playElsewhere();
    expect(caller.choose(4)).toBeNull();
    expect(tide.landed()).toBeNull();
    expect(tide.choices()).toEqual([]);
  });
});

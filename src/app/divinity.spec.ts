import { TestBed } from '@angular/core/testing';
import { ApprenticeService } from './apprentice.service';
import { ArchaeologyService } from './archaeology.service';
import { RUINS } from './archaeology.data';
import {
  BORROWED_RANK,
  DEEP_SHELVES,
  FULL_SCORE,
  LodgeId,
  MARKED_PAGES,
  SCORE_LINES,
  scoreOf,
} from './divinity.data';
import { DivinityService } from './divinity.service';
import { DreamService } from './dream.service';
import { DREAMS } from './dreams.data';
import { SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { GuildService } from './guild.service';
import { GUILDS } from './guilds.data';
import { LinnetBook } from './linnet-book';
import { Lodge } from './lodge';
import { TIMES, lodgeText } from './lodge-texts.data';
import { PATHS } from './paths.data';
import { PerkService } from './perk.service';
import { BOOSTS, SEALS, boostCost, glyphsFor } from './prestige.data';
import { LODGE_OFFERS } from './lodge-things.data';
import { PrestigeService } from './prestige.service';
import { SAVE_KEY } from './save.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { ValleyService } from './valley.service';
import { DECORATIONS } from './valley.data';
import { GIFTS, WAKING_LEVEL } from './waking.data';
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
  const buy = (id: LodgeId) => game.buyFromLodge(LODGE_OFFERS.find((thing) => thing.id === id)!);
  const richBook = () =>
    divinity.past.set(Array.from({ length: 10 }, () => ({ name: '', score: FULL_SCORE })));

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
    expect(most['paths']).toBeLessThanOrEqual(PATHS.length);
    const nothing = { woken: false, dreams: 0, feats: 0, paths: 0, ruins: 0, guilds: 0 };
    expect(scoreOf(nothing)).toBe(0);
    expect(scoreOf({ ...nothing, woken: true, feats: 50, dreams: 3 })).toBe(40 + 12 + 6);
    expect(new Set(LODGE_OFFERS.map(({ id }) => id)).size).toBe(LODGE_OFFERS.length);
  });

  it('should change nothing in a first book', () => {
    expect(divinity.effectSources()).toEqual([]);
    expect(divinity.left()).toBe(0);
    for (const thing of LODGE_OFFERS) {
      game.buyFromLodge(thing);
      expect(divinity.has(thing.id)).toBe(false);
    }
    expect(prestige.seals()).toBe(0);
    expect(TestBed.inject(ApprenticeService).places()).toBe(0);
    expect(game.sidePlaces()).toBe(0);
    game.passOn();
    expect(divinity.isLater()).toBe(false);
  });

  it('should start the book again, and give divinity for what was done in it', () => {
    prestige.path.set(PATHS[0].id);
    finishBook();
    expect(game.bookProgress()).toEqual({
      woken: true,
      dreams: 0,
      feats: 0,
      paths: 1,
      ruins: 0,
      guilds: 0,
    });
    const chapters = TestBed.inject(StoryService).finished();
    const { rewritten } = TestBed.inject(TotalsService).totals();
    prestige.boosts.set({ ...prestige.boosts(), haste: 4 });
    prestige.glyphsEarned.set(500);
    prestige.foliosEarned.set(70);
    game.amounts.update((amounts) => ({ ...amounts, shards: 12 }));
    game.passOn();

    expect(divinity.past()).toEqual([{ name: 'Wren', score: 42 }]);
    expect(divinity.left()).toBe(42);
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
      paths: 0,
      ruins: 0,
      guilds: 0,
    });
    expect(divinity.xpFactor()).toBe(1.5);

    game.passOn(); // needs another Waking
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
    game.passOn();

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
    game.passOn();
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

  it('should sell help in the lodge, and give the divinity back with the next book', () => {
    richBook();
    const speed = game.spaceBonus();
    buy('shelves');
    expect(game.spaceBonus()).toBeCloseTo(speed * DEEP_SHELVES);

    expect(prestige.hasRule('sweepCandles')).toBe(false);
    buy('habits');
    const words = prestige.shareWords(1e9);
    buy('pages');
    expect(prestige.shareWords(1e9)).toEqual({
      folios: MARKED_PAGES * words.folios,
      footnotes: MARKED_PAGES * words.footnotes,
    });
    const before = divinity.left();
    buy('pages');
    expect(divinity.left()).toBe(before);

    prestige.glyphsEarned.set(100);
    buy('glyphs');
    for (const { id } of BOOSTS) expect(prestige.boosts()[id]).toBe(BORROWED_RANK);
    expect(prestige.glyphs()).toBe(100);
    prestige.buy(BOOSTS[0]);
    expect(prestige.glyphs()).toBe(100 - boostCost(BORROWED_RANK));

    const pace = prestige.effects().taskSpeed;
    buy('hands');
    buy('hands');
    expect(prestige.effects().taskSpeed).toBeCloseTo(pace * 1.4);
    expect(divinity.earned() - divinity.left()).toBe(30 + 60 + 40 + 50 + 20 + 40);

    finishBook();
    game.passOn();
    expect(divinity.left()).toBe(divinity.earned());
    expect(divinity.lodge()).toEqual(expect.objectContaining({ hands: 0, pages: 0, glyphs: 0 }));
    expect(prestige.seals()).toBe(0);
  });

  it('should take both ways where a path splits, also when one was chosen already', () => {
    richBook();
    const [path] = PATHS;
    prestige.path.set(path.id);
    setLevels(prestige.turnLevel());
    game.takeTurn(1);
    expect(prestige.currentTurns()).toEqual([path.turns[1]]);
    const { potions } = prestige.effects();
    buy('ways');
    expect(prestige.currentTurns()).toEqual(path.turns);
    expect(prestige.effects().potions).toBeCloseTo(potions * path.turns[0].effects.potions!);

    prestige.turn.set(null);
    expect(prestige.currentTurns()).toEqual([]);
    vi.advanceTimersByTime(1000);
    expect(prestige.currentTurns()).toEqual(path.turns);
    expect(game.log().join()).toContain('you go both ways');
  });

  it('should make side tasks faster, on top of the perk and the miller', () => {
    richBook();
    const speed = (place: number) =>
      (game as unknown as { sideSpeed(place: number): number }).sideSpeed(place);
    expect(speed(0)).toBe(0.5);
    buy('helpers');
    expect([speed(0), speed(1)]).toEqual([1, 1]);
    vi.spyOn(TestBed.inject(PerkService), 'has').mockImplementation((id) => id === 'sideWork');
    expect([speed(0), speed(1)]).toEqual([1.5, 1]);
    prestige.maker.set('mill');
    expect([speed(0), speed(1)]).toEqual([2, 2]);
  });

  it('should go on after a save, and not carry anything over to a whole new game', () => {
    finishBook();
    game.passOn();
    buy('hands');
    setLevels(20);
    game.save();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    const before = divinity.save();
    open(saved);
    expect(divinity.save()).toEqual(before);
    expect(divinity.lodge().hands).toBe(1);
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
    expect(game.bookProgress()).toMatchObject({ woken: true, paths: 2, feats: 1 });
    expect(divinity.isLater()).toBe(false);
  });

  it('should make the best of a broken save', () => {
    divinity.load({
      past: [{ name: 3, score: 1e9 }, null],
      lodge: { hands: 99, pages: -1 },
      start: { mana: 'x', dreams: { a: -4 } },
      paths: ['nowhere'],
      feats: NaN,
    } as never);
    expect(divinity.past()).toEqual([
      { name: '', score: FULL_SCORE },
      { name: '', score: 0 },
    ]);
    expect(divinity.lodge().hands).toBe(10);
    expect(divinity.lodge().pages).toBe(0);
    expect(divinity.start().mana).toBe(0);
    expect(divinity.paths()).toEqual([]);
    expect(divinity.feats()).toBe(0);
  });

  it('should keep Linnet waiting until levels go high enough for her', () => {
    finishBook();
    game.passOn();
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

  it('should take two taps to pass the book on, and then have a page for the new book', () => {
    finishBook();
    const lodge = TestBed.createComponent(Lodge);
    lodge.detectChanges();
    const page = lodge.nativeElement as HTMLElement;
    const special = () => page.querySelector<HTMLButtonElement>('button.special');
    expect(page.textContent).toContain('This book: 40 of 100');
    expect(page.textContent).toContain(lodgeText(0).title);
    special()!.click();
    lodge.detectChanges();
    expect(divinity.isLater()).toBe(false);
    expect(page.textContent).toContain('What starts again');
    special()!.click();
    lodge.detectChanges();
    expect(divinity.isLater()).toBe(true);
    // The scene is on the screen until the player opens the book.
    const scene = () => page.querySelector('app-passing-scene .words');
    expect(scene()!.textContent).toContain('You have 40 divinity');
    expect(page.querySelectorAll('.rising')).toHaveLength(1);
    special()!.click();
    lodge.detectChanges();
    expect(scene()).toBeNull();
    expect(special()).toBeNull();
    expect(page.textContent).toContain('Wren: 40 divinity');
    expect(page.textContent).toContain(TIMES[0].title);
    page.querySelector<HTMLButtonElement>('.cards button')!.click();
    lodge.detectChanges();
    expect(page.textContent).toContain('Your divinity: 20');
    expect(lodgeText(40)).toBe(TIMES.at(-1));
  });
});

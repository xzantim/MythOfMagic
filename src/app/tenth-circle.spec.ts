import { TestBed } from '@angular/core/testing';
import { BOOK_PAGES } from './book.data';
import { CircleDrawing } from './circle-drawing';
import { DivinityService } from './divinity.service';
import { FIRST_START, FULL_SCORE } from './divinity.data';
import { DreamFighter } from './dream-fighter.service';
import { DREAM_TEXTS } from './dream-texts.data';
import { DreamWatch } from './dream-watch';
import { DreamService, Fight } from './dream.service';
import {
  AID_FACTOR,
  DREAMS,
  FAMILIAR_STRENGTH,
  FIRST_DREAM,
  LAMP_STRENGTH,
  OUTSIDE_LAMP,
  SPELL_STRENGTH,
  TIER_STRENGTH,
  WARNING_SECONDS,
} from './dreams.data';
import { MAX_FAMILIAR_LEVEL } from './familiars.data';
import { SKILLS, SkillId, TIERS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { LAST_ENDING } from './last-ending.data';
import { LastEnding } from './last-ending';
import { SEALS } from './prestige.data';
import { LODGE_OFFERS } from './lodge-things.data';
import { PrestigeService } from './prestige.service';
import { QUALITIES } from './qualities.data';
import { SAVE_KEY } from './save.service';
import { SPELLS } from './spells.data';
import { MORNING } from './test-time';
import { TitleList } from './title-list';
import { TitleService } from './title.service';
import { ALL_TITLES, LAST_TITLE, TITLES } from './titles.data';
import { ViewState } from './view-state';
import { WaitingService } from './waiting.service';
import { WakingPanel } from './waking-panel';
import { GIFTS, LAMPS, TENTH_CIRCLE, WAKING_LEVEL } from './waking.data';
import { WakingService } from './waking.service';

describe('The tenth circle', () => {
  let game: GameService;
  let dreams: DreamService;
  let waking: WakingService;
  let divinity: DivinityService;
  let titles: TitleService;

  const open = (save?: object) => {
    TestBed.resetTestingModule();
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    game = TestBed.inject(GameService);
    dreams = TestBed.inject(DreamService);
    waking = TestBed.inject(WakingService);
    divinity = TestBed.inject(DivinityService);
    titles = TestBed.inject(TitleService);
  };
  /** Performs the Waking in this book. */
  const afterWaking = () => {
    const before = waking.wakings();
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(WAKING_LEVEL)])) as Record<
        SkillId,
        number
      >,
    );
    TestBed.inject(PrestigeService).seals.set(SEALS.length);
    waking.drawn.set(9);
    waking.given.set(GIFTS.map(({ id }) => id));
    waking.woken.set(false);
    game.amounts.update((amounts) => ({ ...amounts, mana: 1e30, oil21: 1e5 }));
    game.wake();
    waking.sceneOpen.set(false);
    expect(waking.wakings()).toBe(before + 1);
  };
  /** The same, in a book with all five lamps lit. */
  const withLamps = () => {
    afterWaking();
    divinity.lodge.update((ranks) => ({ ...ranks, lamps: LAMPS }));
  };
  /** Plays a fight against the First Dream to its end. */
  const playOut = (ratio: number, play: (fight: Fight) => void): string => {
    dreams.load(null);
    expect(dreams.start(FIRST_DREAM, ratio, {}, null)).toBe(true);
    for (let steps = 0; steps < 4_000; steps++) {
      play(dreams.fight()!);
      const ended = dreams.pass(0.1);
      if (ended) return ended.outcome!;
    }
    throw new Error('This fight never ends');
  };
  /** Someone who casts Shield at the last moment, Calm below some courage, and Strike otherwise. */
  const player =
    (lead: number, courage: number) =>
    ({ blow, rest, open, shield, courage: left }: Fight) => {
      if (rest > 0) return;
      if (blow <= lead) {
        if (shield <= 0) dreams.cast('shield');
      } else if (blow > WARNING_SECONDS || shield > 0) {
        dreams.cast(open > 0 || left >= courage ? 'strike' : 'calm');
      }
    };
  const seeOff = () => {
    dreams.leave();
    expect(dreams.start(FIRST_DREAM, 5, {}, null)).toBe(true);
    for (let steps = 0; steps < 100 && dreams.isFighting(); steps++) {
      vi.advanceTimersByTime(1_000);
      game['tick']();
    }
    expect(dreams.fight()?.outcome).toBe('won');
  };
  const show = <T>(component: new () => T) => {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const button = (text: string) =>
      [...page.querySelectorAll('button')].find((each) => each.textContent!.includes(text));
    return { fixture, page, button };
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

  it('should not be there in a first book, before the Waking', () => {
    const { page } = show(WakingPanel);
    expect(page.textContent).not.toMatch(/tenth/i);
    expect(page.querySelector('.lamp')).toBeNull();
    waking.drawn.set(9);
    expect(waking.toDraw()).toBeNull();
    expect(game.canDraw()).toBe(false);
    expect(dreams.open()).not.toContain(FIRST_DREAM);
  });

  it('should cost what two perfect books are worth to light, however many Wakings there were', () => {
    const lamps = LODGE_OFFERS.find(({ id }) => id === 'lamps')!;
    expect(lamps.costs).toHaveLength(LAMPS);
    // The first two books, with everything in them.
    for (let book = 1; book <= 2; book++) {
      afterWaking();
      expect(waking.toDraw()).toBeNull();
      game.buyFromLodge(lamps);
      expect(divinity.lodge().lamps).toBe(book - 1);
      divinity.passOn({ name: '', score: FULL_SCORE }, FIRST_START);
      waking.startBook();
      expect(divinity.lodge().lamps).toBe(0);
    }
    // The third, which spends all of it on the lamps.
    afterWaking();
    const { fixture, page, button } = show(WakingPanel);
    for (let lit = 0; lit < LAMPS; lit++) {
      fixture.detectChanges();
      expect(page.querySelectorAll('.lamp')).toHaveLength(LAMPS);
      expect(page.querySelectorAll('.lamp.lit')).toHaveLength(lit);
      expect(waking.toDraw()).toBeNull();
      expect(button('Draw the Tenth Circle')).toBeUndefined();
      expect(button('See the lamps in the lodge')).toBeDefined();
      game.buyFromLodge(lamps);
    }
    expect(divinity.left()).toBe(0);
    fixture.detectChanges();
    expect(page.querySelectorAll('.lamp.lit')).toHaveLength(LAMPS);
    expect(waking.toDraw()).toBe(TENTH_CIRCLE);
    expect(button('See the lamps in the lodge')).toBeUndefined();
    expect(button('Draw the Tenth Circle')!.disabled).toBe(false);
    const waiting = TestBed.inject(WaitingService).things();
    expect(waiting.map(({ text }) => text)).toContain('You can draw the Tenth Circle');
  });

  it('should show the way to the lamps', () => {
    afterWaking();
    const { button } = show(WakingPanel);
    TestBed.inject(ViewState).storyArea.set('waking');
    button('See the lamps in the lodge')!.click();
    expect(TestBed.inject(ViewState).storyArea()).toBe('lodge');
  });

  it('should be drawn round the other nine, and lead to the First Dream', () => {
    withLamps();
    const drawing = show(CircleDrawing);
    waking.drawing.set(true);
    drawing.fixture.detectChanges();
    expect(drawing.page.querySelectorAll('.before')).toHaveLength(9);
    drawing.button('Let your hand do it')!.click();
    vi.advanceTimersByTime(4_000);
    drawing.fixture.detectChanges();
    expect(waking.tenth()).toBe(true);
    expect(waking.drawn()).toBe(9);
    expect(game.amounts().oil21).toBe(1e5 - TENTH_CIRCLE.cost.oil21!);
    expect(drawing.page.textContent).toContain(TENTH_CIRCLE.sign);
    expect(drawing.page.textContent).not.toContain('permanently');
    expect(waking.toDraw()).toBeNull();

    expect(dreams.open()).toContain(FIRST_DREAM);
    show(WakingPanel).button('Go out to the First Dream')!.click();
    const view = TestBed.inject(ViewState);
    expect([view.activeTab(), view.exploreArea()]).toEqual(['Explore', 'dreams']);
    const { page } = show(DreamWatch);
    expect(page.querySelector('.panel h3')!.textContent).toBe('The First Dream');
    expect(page.textContent).toContain(DREAM_TEXTS.first.looks);
    expect(page.textContent).toContain('One last ending, and a title');
    expect(page.textContent).toContain(`Bad dreams: 0 of ${DREAMS.length}`);
  });

  it('should make the player stronger with every lamp, but only against the First Dream', () => {
    withLamps();
    divinity.past.set(Array.from({ length: 4 }, () => ({ name: '', score: FULL_SCORE })));
    const fighter = TestBed.inject(DreamFighter);
    const [hive] = DREAMS;
    const plain = fighter.knownStrength(hive, {});
    expect(fighter.knownStrength(FIRST_DREAM, {})).toBeCloseTo(plain * (1 + LAMPS * LAMP_STRENGTH));
    waking.wakings.set(20);
    expect(fighter.knownStrength(FIRST_DREAM, {})).toBeCloseTo(plain * (1 + LAMPS * LAMP_STRENGTH));
    game.buyFromLodge(LODGE_OFFERS.find(({ id }) => id === 'lamp')!);
    expect(divinity.has('lamp')).toBe(true);
    expect(fighter.knownStrength(hive, {})).toBe(plain);
    expect(fighter.knownStrength(FIRST_DREAM, {})).toBeCloseTo(
      plain * (1 + LAMPS * LAMP_STRENGTH + OUTSIDE_LAMP),
    );
  });

  it('should be too strong for anyone without the lamps, and fair with all of them', () => {
    withLamps();
    waking.tenth.set(true);
    const strongest = Math.max(...Object.values(QUALITIES).map(({ strength }) => strength));
    const strength = (quality: number) =>
      (WAKING_LEVEL +
        TIER_STRENGTH * TIERS.length * quality +
        FAMILIAR_STRENGTH * MAX_FAMILIAR_LEVEL) *
      (1 + SPELL_STRENGTH * SPELLS.length) *
      AID_FACTOR ** 3;
    const best = strength(strongest) / FIRST_DREAM.strength;
    const usual = strength(1) / FIRST_DREAM.strength;
    const wins = (ratio: number) => {
      let count = 0;
      for (const lead of [0.5, 1, 1.5, 2, 2.5, 3]) {
        for (let courage = 0; courage <= 1; courage += 0.1) {
          if (playOut(ratio, player(lead, courage)) === 'won') count++;
        }
      }
      return count;
    };
    expect(best).toBeLessThan(0.5);
    expect(wins(best)).toBe(0);
    // With the lamps, ordinary equipment is enough for whoever casts well. The lodge helps the others.
    const lamps = 1 + LAMPS * LAMP_STRENGTH;
    const lit = usual * lamps;
    const withAll = usual * (lamps + OUTSIDE_LAMP);
    expect(wins(lit)).toBeGreaterThan(0);
    // Someone who only stops every other blow, and waits a second before each cast.
    const careless = () => {
      const good = player(2, 0.5);
      let blows = 0;
      let last = FIRST_DREAM.every;
      let wait = 0;
      return (fight: Fight) => {
        if (fight.blow > last) blows++;
        last = fight.blow;
        wait = fight.rest > 0 ? 1 : wait - 0.1;
        const looksAway = fight.blow <= WARNING_SECONDS && blows % 2 === 0;
        if (wait <= 0 && !looksAway) good(fight);
      };
    };
    expect(playOut(lit, careless())).toBe('lost');
    expect(playOut(withAll, careless())).toBe('won');
    // Nobody wins by looking on.
    expect(playOut(withAll, () => {})).toBe('lost');
  });

  it('should end with one more ending and a title, and no more power', () => {
    withLamps();
    waking.tenth.set(true);
    game['tick']();
    const before = { effects: dreams.effectSources(), titles: titles.effects() };
    const pages = () => BOOK_PAGES.map((page) => page.have(game.bookState()));
    const book = pages();
    const progress = game.bookProgress();
    const { fixture, page, button } = show(DreamWatch);
    seeOff();
    fixture.detectChanges();
    expect(page.textContent).toContain('You’ve seen off The First Dream');
    expect(dreams.effectSources()).toEqual(before.effects);
    expect(titles.effects()).toEqual(before.titles);
    expect(titles.earned()).toContain(LAST_TITLE.id);
    expect(pages()).toEqual(book);
    expect(game.bookProgress()).toEqual(progress);
    expect(dreams.open()).not.toContain(FIRST_DREAM);

    button('Open the gate')!.click();
    expect(waking.endingOpen()).toBe(true);
    const ending = show(LastEnding);
    for (const { text } of LAST_ENDING) {
      expect(ending.page.querySelector('.words')!.textContent).toBe(text);
      ending.page.querySelector('button')!.click();
      ending.fixture.detectChanges();
    }
    expect(waking.endingOpen()).toBe(false);
    show(WakingPanel).button('Read the last ending again')!.click();
    expect(waking.endingOpen()).toBe(true);
  });

  it('should only list the title for whoever has it', () => {
    expect(TITLES).not.toContain(LAST_TITLE);
    expect(new Set(ALL_TITLES.map(({ id }) => id)).size).toBe(ALL_TITLES.length);
    expect(show(TitleList).page.textContent).not.toContain(LAST_TITLE.name);
    titles.load({ earned: [LAST_TITLE.id], seen: 0, worn: LAST_TITLE.id });
    expect(titles.wornTitle()).toBe(LAST_TITLE);
    const { page } = show(TitleList);
    expect(page.textContent).toContain(LAST_TITLE.name);
    expect(page.textContent).toContain(`Titles: 0 of ${TITLES.length}`);
  });

  it('should come back in the next book, once the nine circles are there again', () => {
    withLamps();
    game.drawCircle();
    expect(waking.tenth()).toBe(true);
    seeOff();
    game.passOn();
    expect(waking.tenth()).toBe(false);
    expect(waking.toDraw()?.name).not.toBe(TENTH_CIRCLE.name);
    expect(dreams.isFirstBeaten()).toBe(true);
    withLamps();
    game.drawCircle();
    expect(dreams.open()).toContain(FIRST_DREAM);
    expect(dreams.strengthOf(FIRST_DREAM)).toBe(FIRST_DREAM.strength);
  });

  it('should keep it in the save, and load older saves without it', () => {
    withLamps();
    game.drawCircle();
    seeOff();
    game.save();
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    open(save);
    expect(waking.tenth()).toBe(true);
    expect(dreams.isFirstBeaten()).toBe(true);
    expect(titles.earned()).toContain(LAST_TITLE.id);

    delete save.waking.tenth;
    open(save);
    expect(waking.tenth()).toBe(false);
    expect(waking.toDraw()).toBe(TENTH_CIRCLE);
  });

  it('should leave the lamps lit for whoever had all five from their Wakings', () => {
    withLamps();
    game.drawCircle();
    game.save();
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    delete save.divinity.lodge.lamps;
    save.divinity.past = Array.from({ length: 4 }, () => ({ name: '', score: 45 }));
    save.divinity.lodge.pages = 1;
    save.waking.wakings = LAMPS;
    open(save);
    expect(waking.tenth()).toBe(true);
    expect(divinity.lodge()).toMatchObject({ lamps: LAMPS, pages: 1 });
    expect(divinity.left()).toBe(0); // they are worth more than what was left
    expect(dreams.open()).toContain(FIRST_DREAM);
    // The next book is like any other.
    game.passOn();
    expect(divinity.lodge().lamps).toBe(0);
    game.save();
    open(JSON.parse(localStorage.getItem(SAVE_KEY)!));
    expect(divinity.lodge().lamps).toBe(0);

    // With fewer Wakings nothing was open yet, and there is divinity to spend.
    save.waking = { ...save.waking, wakings: LAMPS - 1, tenth: false };
    save.divinity.past.pop();
    open(save);
    expect(divinity.lodge().lamps).toBe(0);
    expect(divinity.left()).toBe(3 * 45 - 20); // for Marked pages
  });
});

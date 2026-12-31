import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BOOK_PAGES } from './book.data';
import { CircleDrawing } from './circle-drawing';
import { DivinityService } from './divinity.service';
import { FULL_SCORE, SEAT_IDS, STRENGTH_NEEDED } from './divinity.data';
import { DreamFighter } from './dream-fighter.service';
import { DREAM_TEXTS } from './dream-texts.data';
import { DreamWatch } from './dream-watch';
import { DreamService, Fight } from './dream.service';
import {
  AID_FACTOR,
  DREAMS,
  FAMILIAR_STRENGTH,
  FIRST_DREAM,
  PANTHEON_SHARE,
  SPELL_STRENGTH,
  TIER_STRENGTH,
  WARNING_SECONDS,
} from './dreams.data';
import { MAX_FAMILIAR_LEVEL } from './familiars.data';
import { SKILLS, SkillId, TIERS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { JournalService } from './journal.service';
import { tellKeepsake } from './keepsake-story.data';
import { KeepsakeService } from './keepsake.service';
import { LAST_ENDINGS } from './last-ending.data';
import { LastEnding } from './last-ending';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { MOST_STRENGTH, READY_FOR_GOOD, READY_FOR_UTOPIAN, endingFor } from './readiness.data';
import { ReadinessService } from './readiness.service';
import { StoryService } from './story.service';
import { CHAPTERS } from './story.data';
import { ENDING_IDS } from './endings.data';
import { QUALITIES } from './qualities.data';
import { SAVE_KEY } from './save.service';
import { SPELLS } from './spells.data';
import { MORNING } from './test-time';
import { TenthCircle } from './tenth-circle';
import { TitleList } from './title-list';
import { TitleService } from './title.service';
import { ALL_TITLES, LAST_TITLES, TITLES } from './titles.data';
import { ViewState } from './view-state';
import { WaitingService } from './waiting.service';
import { WakingPanel } from './waking-panel';
import {
  AWAKE_STANDING,
  FREE_STANDING,
  GIFTS,
  LAMPS,
  TENTH_CIRCLE,
  WAKING_LEVEL,
} from './waking.data';
import { WakingService } from './waking.service';

const GOOD_TITLE = LAST_TITLES.find(({ id }) => id === 'company')!;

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
  /** Fills so many seats with gods. */
  const seatGods = (count: number, score: number) =>
    divinity.past.set(SEAT_IDS.slice(0, count).map((seat) => ({ name: '', score, seat })));
  /** Performs the Waking with a pantheon that is strong enough together with the player. */
  const withPantheon = () => {
    afterWaking();
    seatGods(8, 65);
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
    expect(game.toDraw()).toBeNull();
    expect(game.canDraw()).toBe(false);
    expect(dreams.open()).not.toContain(FIRST_DREAM);
  });

  it('should be a secret at first, and open with the ninth god at the latest', () => {
    afterWaking();
    const { fixture, page, button } = show(WakingPanel);
    const look = (gods: number, score: number) => {
      seatGods(gods, score);
      fixture.detectChanges();
      expect(page.querySelectorAll('.lamp')).toHaveLength(LAMPS);
      expect(page.querySelectorAll('.lamp.lit')).toHaveLength(gods);
    };
    for (const gods of [0, 2]) {
      look(gods, FULL_SCORE);
      expect(page.textContent).toContain('you can’t make out what it’s for');
      expect(page.textContent).not.toContain(`${STRENGTH_NEEDED}`);
    }
    for (const gods of [3, 7]) {
      look(gods, 65);
      expect(page.textContent).toContain(`${STRENGTH_NEEDED}`);
      expect(game.toDraw()).toBeNull();
      expect(button('Draw the Tenth Circle')).toBeUndefined();
      expect(button('See your pantheon')).toBeDefined();
    }
    look(8, 65); // and the player, who is the ninth
    expect(game.toDraw()).toBe(TENTH_CIRCLE);
    expect(button('See your pantheon')).toBeUndefined();
    expect(button('Draw the Tenth Circle')!.disabled).toBe(false);
    const waiting = TestBed.inject(WaitingService).things();
    expect(waiting.map(({ text }) => text)).toContain('You can draw the Tenth Circle');
    look(5, FULL_SCORE);
    expect(game.toDraw()).toBeNull(); // the sixth has only done the Waking
    look(6, 98);
    expect(game.toDraw()).toBe(TENTH_CIRCLE);
  });

  it('should show the way to the pantheon', () => {
    afterWaking();
    seatGods(3, 65);
    const { button } = show(WakingPanel);
    TestBed.inject(ViewState).storyArea.set('waking');
    button('See your pantheon')!.click();
    expect(TestBed.inject(ViewState).storyArea()).toBe('lodge');
  });

  it('should be drawn round the other nine, and lead to the First Dream', () => {
    withPantheon();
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
    expect(drawing.page.textContent).not.toContain('kept through');
    expect(game.toDraw()).toBeNull();

    expect(dreams.open()).toContain(FIRST_DREAM);
    show(WakingPanel).button('Go out to the First Dream')!.click();
    const view = TestBed.inject(ViewState);
    expect([view.activeTab(), view.exploreArea()]).toEqual(['Explore', 'dreams']);
    const { page } = show(DreamWatch);
    expect(page.querySelector('.panel h3')!.textContent).toBe('The First Dream');
    expect(page.textContent).toContain(DREAM_TEXTS.first.looks);
    expect(page.textContent).toContain('An ending, which depends on how ready you are');
    expect(page.textContent).toContain(`Bad dreams: 0 of ${DREAMS.length}`);
  });

  it('should make the player stronger with the pantheon, but only against the First Dream', () => {
    withPantheon();
    const fighter = TestBed.inject(DreamFighter);
    const [hive] = DREAMS;
    const plain = fighter.knownStrength(hive, {});
    const first = () => fighter.knownStrength(FIRST_DREAM, {}) - plain;
    expect(first()).toBeCloseTo(PANTHEON_SHARE * 585);
    seatGods(8, FULL_SCORE);
    expect(first()).toBeCloseTo(PANTHEON_SHARE * 865);
    // Whoever had the old lamps can be here with fewer gods.
    seatGods(1, FULL_SCORE);
    expect(first()).toBeCloseTo(PANTHEON_SHARE * STRENGTH_NEEDED);
  });

  it('should be too strong for anyone alone, and fair with the pantheon', () => {
    withPantheon();
    waking.tenth.set(true);
    const strongest = Math.max(...Object.values(QUALITIES).map(({ strength }) => strength));
    /** What the player is worth, with so good equipment, and so many of the right things. */
    const strength = (quality: number, gods: number, right: number) =>
      (((WAKING_LEVEL +
        TIER_STRENGTH * TIERS.length * quality +
        FAMILIAR_STRENGTH * MAX_FAMILIAR_LEVEL) *
        (1 + SPELL_STRENGTH * SPELLS.length) +
        PANTHEON_SHARE * gods) *
        AID_FACTOR ** right) /
      FIRST_DREAM.strength;
    const wins = (ratio: number) => {
      let count = 0;
      for (const lead of [0.5, 1, 1.5, 2, 2.5, 3]) {
        for (let courage = 0; courage <= 1; courage += 0.1) {
          if (playOut(ratio, player(lead, courage)) === 'won') count++;
        }
      }
      return count;
    };
    expect(wins(strength(strongest, 0, 3))).toBe(0);
    // With the pantheon, somebody who casts well can win without any equipment.
    expect(wins(strength(0, STRENGTH_NEEDED, 0))).toBeGreaterThan(40);
    expect(wins(strength(1, STRENGTH_NEEDED, 3))).toBeGreaterThanOrEqual(
      wins(strength(0, STRENGTH_NEEDED, 0)),
    );
    // Nobody wins by looking on.
    expect(playOut(strength(1, STRENGTH_NEEDED, 0), () => {})).toBe('lost');
  });

  it('should end with one more ending and a title, and no more power', () => {
    withPantheon();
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
    expect(pages()).toEqual(book);
    expect(game.bookProgress()).toEqual(progress);
    expect(dreams.open()).not.toContain(FIRST_DREAM);

    // The epilogue waits until the player has read the ending.
    const story = TestBed.inject(StoryService);
    story.load(CHAPTERS.length - 5);
    button('Open the gate')!.click();
    expect(waking.endingOpen()).toBe(true);
    expect(waking.endings()).toEqual(['moderate']);
    expect(story.finished()).toBe(CHAPTERS.length - 5);
    const ending = show(LastEnding);
    const night = { people: 9, gods: divinity.gods().map(({ seat }) => seat), name: '' };
    for (const { text } of LAST_ENDINGS.moderate(night)) {
      expect(ending.page.querySelector('.words')!.textContent).toBe(
        tellKeepsake(text, TestBed.inject(KeepsakeService)),
      );
      ending.page.querySelector('button')!.click();
      ending.fixture.detectChanges();
    }
    expect(waking.endingOpen()).toBe(false);
    expect(story.finished()).toBe(CHAPTERS.length);
    expect(TestBed.inject(ViewState).activeTab()).toBe('Story');
    game['tick']();
    expect(titles.earned()).toContain('nightWatch');
    expect(titles.counted()).toBe(titles.earned().length - 1);
    show(WakingPanel).button('Read “The night watch” again')!.click();
    expect(waking.endingOpen()).toBe(true);
  });

  it('should end better the more ready the player is', () => {
    expect(ENDING_IDS.slice(1)).toEqual([0, READY_FOR_GOOD, READY_FOR_UTOPIAN].map(endingFor));
    withPantheon();
    const readiness = TestBed.inject(ReadinessService);
    const own = game.ownStrength();
    expect(readiness.strengthPercent()).toBe(Math.floor((100 * (520 + own)) / MOST_STRENGTH));
    expect(readiness.lastingPercent()).toBeLessThan(20);
    const all = readiness.lasting();
    expect(all.every(({ goal, have }) => goal > 0 && have <= goal)).toBe(true);
    // Six perfect gods with a full collection end well, and only a full pantheon does better.
    expect(endingFor((100 * 600) / MOST_STRENGTH / 2 + 50)).toBe('good');
    expect(endingFor((100 * 870) / MOST_STRENGTH / 2 + 50)).toBe('utopian');
    expect(endingFor((100 * STRENGTH_NEEDED) / MOST_STRENGTH / 2 + 30)).toBe('moderate');
  });

  it('should need the whole research journal for the best ending', () => {
    withPantheon();
    const readiness = TestBed.inject(ReadinessService);
    const journal = TestBed.inject(JournalService);
    TestBed.inject(StoryService).load(CHAPTERS.length - 5);
    Object.assign(readiness, { ready: signal(READY_FOR_UTOPIAN) });
    expect(journal.isWhole()).toBe(false);
    expect(readiness.ending()).toBe('good');
    const { page, fixture } = show(TenthCircle);
    expect(page.textContent).toContain('Finish your research journal before you open the gate.');

    journal.note(
      Object.fromEntries(game.research.map(({ id, costs }) => [id, costs.length])) as never,
    );
    fixture.detectChanges();
    expect(journal.isWhole()).toBe(true);
    expect(readiness.ending()).toBe('utopian');
    expect(page.textContent).toContain('It couldn’t be better than this.');

    // Whoever has had that ending already can have it again.
    journal.load(null);
    expect(readiness.ending()).toBe('good');
    waking.endings.set(['utopian']);
    expect(readiness.ending()).toBe('utopian');
  });

  it('should have a scene with the journal in the best ending only', () => {
    const night = { people: 9, gods: [...SEAT_IDS.slice(0, 8)], name: 'Wren' };
    for (const id of ENDING_IDS) {
      const old = LAST_ENDINGS[id](night).map(({ text }) => text);
      const whole = LAST_ENDINGS[id]({ ...night, isJournalWhole: true });
      expect(whole).toHaveLength(old.length + (id === 'utopian' ? 3 : 0));
      expect(whole.map(({ text }) => text).filter((text) => old.includes(text))).toEqual(old);
      expect(JSON.stringify(whole)).not.toMatch(/undefined|NaN/);
      expect(old.join(' ')).not.toContain('research journal');
    }
  });

  it('should tell of the gods who are there, and of the friends on the other chairs', () => {
    for (const id of ENDING_IDS) {
      for (let people = 3; people <= 9; people++) {
        const gods = SEAT_IDS.slice(0, people - 1);
        const parts = LAST_ENDINGS[id]({ people, gods: [...gods], name: 'Wren' });
        expect(parts.length).toBeGreaterThan(5);
        const text = parts.map((part) => part.text).join(' ');
        expect(text).not.toMatch(/undefined|NaN/);
        for (const { painting } of parts) {
          expect(JSON.stringify(painting)).not.toMatch(/undefined|NaN/);
        }
        if (id === 'disaster') continue;
        expect(text).toContain('asks Wren');
        expect(text.includes('one of the nine chairs')).toBe(people === 9);
        expect(text.includes('have come up the hill as well')).toBe(people < 9);
      }
    }
  });

  it('should break when the player draws it too soon, and cost nothing', () => {
    afterWaking();
    seatGods(2, FULL_SCORE);
    const { fixture, button } = show(WakingPanel);
    expect(button('although it’s too soon')).toBeUndefined();
    seatGods(3, 65);
    fixture.detectChanges();
    const story = TestBed.inject(StoryService);
    story.load(CHAPTERS.length - 5);
    const before = game.amounts();
    button('although it’s too soon')!.click();
    fixture.detectChanges();
    expect(waking.endingOpen()).toBe(false);
    button('Draw it all the same')!.click();
    expect([waking.endingOpen(), waking.ending()]).toEqual([true, 'disaster']);
    waking.closeEnding();
    expect(game.amounts()).toEqual(before);
    expect(waking.tenth()).toBe(false);
    expect(waking.woken()).toBe(true);
    expect(waking.hasEnded()).toBe(false);
    expect(story.finished()).toBe(CHAPTERS.length - 5);
    game['tick']();
    expect(titles.earned()).toContain('lastAwake');
    // Whoever is strong enough can still see it.
    seatGods(8, FULL_SCORE);
    fixture.detectChanges();
    expect(button('Draw it without the others')).toBeDefined();
  });

  it('should be drawn by all the gods at once', () => {
    withPantheon();
    const drawing = show(CircleDrawing);
    waking.drawing.set(true);
    drawing.fixture.detectChanges();
    drawing.fixture.componentInstance['draw'](0, 9);
    drawing.fixture.detectChanges();
    expect(waking.tenth()).toBe(true);
  });

  it('should only list the title for whoever has it', () => {
    for (const title of LAST_TITLES) expect(TITLES).not.toContain(title);
    expect(new Set(ALL_TITLES.map(({ id }) => id)).size).toBe(ALL_TITLES.length);
    expect(show(TitleList).page.textContent).not.toContain(GOOD_TITLE.name);
    titles.load({ earned: [GOOD_TITLE.id], seen: 0, worn: GOOD_TITLE.id });
    expect(titles.wornTitle()).toBe(GOOD_TITLE);
    const { page } = show(TitleList);
    expect(page.textContent).toContain(GOOD_TITLE.name);
    expect(page.textContent).toContain(`Titles: 0 of ${TITLES.length}`);
  });

  it('should come back in the next book, once the nine circles are there again', () => {
    withPantheon();
    game.drawCircle();
    expect(waking.tenth()).toBe(true);
    seeOff();
    game.passOn('name');
    expect(waking.tenth()).toBe(false);
    expect(game.toDraw()?.name).not.toBe(TENTH_CIRCLE.name);
    expect(dreams.isFirstBeaten()).toBe(true);
    withPantheon();
    game.drawCircle();
    expect(dreams.open()).toContain(FIRST_DREAM);
    expect(dreams.strengthOf(FIRST_DREAM)).toBe(FIRST_DREAM.strength);
  });

  it('should keep it in the save, and load older saves without it', () => {
    withPantheon();
    game.drawCircle();
    seeOff();
    game.save();
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    open(save);
    expect(waking.tenth()).toBe(true);
    expect(dreams.isFirstBeaten()).toBe(true);
    expect(waking.endings()).toEqual([]);

    // From when there was only one ending.
    delete save.waking.endings;
    open(save);
    expect(waking.endings()).toEqual(['good']);
    expect(waking.settled()).toBe(true);
    game['tick']();
    expect(titles.earned()).toContain(GOOD_TITLE.id);

    delete save.waking.tenth;
    open(save);
    expect(waking.tenth()).toBe(false);
    expect(game.toDraw()).toBe(TENTH_CIRCLE);
  });

  it('should say who holds up the world after each ending', () => {
    withPantheon();
    game.drawCircle();
    waking.settled.set(true);
    const panel = () => show(WakingPanel).page.textContent;
    waking.endings.set(['moderate']);
    expect(waking.standing()).toBe(AWAKE_STANDING);
    expect(panel()).toContain('look after the whole world');
    waking.endings.set(['moderate', 'good']);
    expect(waking.standing()).toBe(FREE_STANDING);
    expect(panel()).toContain('have let go of the world');
    expect(panel()).not.toContain('look after the whole world');
  });

  it('should stay open for whoever had lit the five lamps, until the next book', () => {
    afterWaking();
    game.save();
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    save.divinity.lodge = { lamps: 5 };
    save.divinity.past = [100, 100].map((score) => ({ name: '', score }));
    open(save);
    expect(game.toDraw()).toBe(TENTH_CIRCLE);
    expect(show(WakingPanel).button('Draw the Tenth Circle')!.disabled).toBe(false);
    game.takeSeat('breath', '');
    game.takeSeat('shadow', '');
    game.passOn('names');
    afterWaking();
    expect(game.toDraw()).toBeNull();
  });
});

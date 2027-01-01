import { TestBed } from '@angular/core/testing';
import { BookService } from './book.service';
import { Explore } from './explore';
import { FestivalDecorations } from './festival-decorations';
import { FestivalGround } from './festival-ground';
import { FestivalPlanner, keepShare } from './festival-planner.service';
import { FESTIVAL_TEXTS, FIND_TEXTS } from './festival-texts.data';
import { FestivalService } from './festival.service';
import {
  DAY_MS,
  FESTIVALS,
  FESTIVAL_FINDS,
  FIND_SECONDS,
  Festival,
  datesOf,
  festivalOf,
  nextStart,
  onCalendar,
} from './festivals.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { WispService } from './wisp.service';

const MIDSUMMER = new Date(2027, 5, 20, 8);

describe('Festivals', () => {
  let game: GameService;
  let festivals: FestivalService;
  let planner: FestivalPlanner;
  let prestige: PrestigeService;

  const start = (time?: Date) => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Explore, FestivalDecorations, FestivalGround],
    });
    if (time) vi.setSystemTime(time);
    game = TestBed.inject(GameService);
    festivals = TestBed.inject(FestivalService);
    prestige = TestBed.inject(PrestigeService);
    planner = TestBed.inject(FestivalPlanner);
  };
  /** Lets the valleys hear about the player. */
  const getKnown = () => {
    TestBed.inject(TotalsService).count('crafted');
    planner.update();
  };
  const go = (time: Date) => {
    vi.setSystemTime(time);
    planner.update();
  };
  const haveRewritten = () => {
    prestige.rewrites.set(1);
    prestige.candles.set(3);
  };
  /** Does everything that a quest of the festival asks for. */
  const doQuest = (index: number) => {
    const round = festivals.round()!;
    const quests = round.quests.map((quest, each) =>
      each === index
        ? { ...quest, goals: quest.goals.map((goal) => ({ ...goal, done: goal.amount })) }
        : quest,
    );
    festivals.setRound(festivals.current()!.festival, { ...round, quests });
  };
  const show = () => {
    const fixture = TestBed.createComponent(FestivalGround);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const tap = (name: string) => {
      const button = [...page.querySelectorAll('button')].find(
        (each) => each.textContent!.includes(name) && !each.disabled,
      );
      if (!button) throw new Error(`There is no button "${name}"`);
      button.click();
      fixture.detectChanges();
    };
    return { fixture, page, tap };
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('the calendar', () => {
    it('should have five festivals that don’t overlap', () => {
      const days = Array.from({ length: 365 }, (_, day) => new Date(2027, 0, 1 + day, 12));
      const isOn = ({ days: length }: Festival) => length;
      expect(FESTIVALS).toHaveLength(5);
      expect(days.filter((day) => onCalendar(day.getTime()))).toHaveLength(
        FESTIVALS.reduce((sum, festival) => sum + isOn(festival), 0),
      );
    });

    it('should start and end at midnight, also across the new year', () => {
      const midwinter = festivalOf('midwinter');
      const { from, to } = datesOf(midwinter, 2026);
      expect(onCalendar(from.getTime() - 1)).toBeNull();
      expect(onCalendar(from.getTime())?.festival).toBe(midwinter);
      expect(onCalendar(new Date(2027, 0, 1, 23, 59).getTime())?.from).toEqual(from);
      expect(onCalendar(to.getTime())).toBeNull();
    });

    it('should know when each one comes round again', () => {
      const midsummer = festivalOf('midsummer');
      expect(nextStart(midsummer, MORNING.getTime())).toEqual(new Date(2027, 5, 19));
      expect(nextStart(midsummer, MIDSUMMER.getTime())).toEqual(new Date(2028, 5, 19));
    });

    it('should have words and a drawing for everything', () => {
      for (const { id, quests } of FESTIVALS) {
        expect(FESTIVAL_TEXTS[id].quests).toHaveLength(quests.length);
      }
      expect(Object.keys(FIND_TEXTS).sort()).toEqual([...FESTIVAL_FINDS].sort());
      expect(new Set(FESTIVAL_FINDS).size).toBe(FESTIVAL_FINDS.length);
    });

    it('should only ask for things that a new player can do', () => {
      const quests = TestBed.inject(QuestPlanner);
      for (const { needs } of FESTIVALS.flatMap((festival) => festival.quests)) {
        for (const need of needs) expect(quests.canDo(need)).toBe(true);
        for (const { amount } of quests.goalsOf({ needs })) expect(amount).toBeGreaterThan(0);
      }
      for (const quest of FESTIVALS.flatMap((festival) => festival.quests)) {
        expect(quests.rewardFor(quest).text).toMatch(/^\+/);
      }
    });
  });

  it('should not reward one quest with what another one asks for', () => {
    for (const { quests } of FESTIVALS) {
      const asksForMana = quests.some(({ needs }) => needs.some(({ kind }) => kind === 'mana'));
      if (!asksForMana) continue;
      const others = quests.filter(({ needs }) => !needs.some(({ kind }) => kind === 'mana'));
      expect(others.map(({ reward }) => reward)).not.toContain('mana');
    }
  });

  describe('taking part', () => {
    it('should wait until people know the player, and tell them once', () => {
      go(MIDSUMMER);
      expect(festivals.round()).toBeNull();
      getKnown();
      expect(festivals.round()?.quests).toHaveLength(3);
      const told = () => game.log().filter((line) => line.includes('is celebrating')).length;
      expect(told()).toBe(1);
      planner.update();
      expect(told()).toBe(1);
      game.save();
      start();
      planner.update();
      expect(told()).toBe(0);
    });

    it('should count what the player does and give something for it', () => {
      start(MIDSUMMER);
      getKnown();
      expect(planner.finish(1)).toBeNull();
      festivals.count({ kind: 'wisps' }, 3);
      expect(planner.ready()).toEqual([false, false, false]);
      festivals.count({ kind: 'wisps' });
      expect(planner.ready()).toEqual([false, true, false]);
      expect(planner.hasNew()).toBe(true);
      expect(planner.finish(1)).toMatch(/XP$/); // there is no familiar to teach yet
      expect(festivals.round()!.quests[1].isDone).toBe(true);
      expect(planner.finish(1)).toBeNull();
      expect(planner.hasNew()).toBe(false);
    });

    it('should count a wisp that the player really catches', () => {
      start(MIDSUMMER);
      getKnown();
      TestBed.inject(WispService).call();
      expect(game.catchWisp()).not.toBeNull();
      expect(festivals.round()!.quests[1].goals[0].done).toBe(1);
    });

    it('should bring something every 40 minutes, up to all four', () => {
      start(MIDSUMMER);
      getKnown();
      expect(festivals.pass(FIND_SECONDS - 60)).toEqual([]);
      const [first] = festivals.pass(60);
      expect(festivals.finds()).toEqual([first]);
      expect(festivals.hasAll(festivalOf('midsummer'))).toBe(false);
      vi.setSystemTime(Date.now() + 3 * FIND_SECONDS * 1_000);
      expect(festivals.pass(3 * FIND_SECONDS)).toHaveLength(3);
      expect(festivals.pass(10 * FIND_SECONDS)).toEqual([]);
      expect(festivals.hasAll(festivalOf('midsummer'))).toBe(true);
      expect(prestige.effectSources().map(({ name }) => name)).toContain(
        'The long light, everything collected',
      );
    });

    it('should not bring anything for the time before it started', () => {
      const { from } = datesOf(festivalOf('midsummer'), 2027);
      start(new Date(from.getTime() + 60_000));
      getKnown();
      expect(festivals.pass(DAY_MS / 1_000)).toEqual([]);
    });

    it('should bring things while the game is closed, and tell the player', () => {
      start(MIDSUMMER);
      getKnown();
      game.save();
      start(new Date(MIDSUMMER.getTime() + 2 * 3_600_000));
      expect(festivals.finds()).toHaveLength(3);
      expect(game.log().some((line) => line.includes('From the festival'))).toBe(true);
      expect(planner.hasNew()).toBe(true);
    });

    it('should bring nothing on an ordinary day', () => {
      getKnown();
      expect(festivals.current()).toBeNull();
      expect(festivals.pass(DAY_MS / 1_000)).toEqual([]);
    });

    it('should fill a page of the collection book', () => {
      festivals.finds.set([...FESTIVAL_FINDS]);
      TestBed.inject(BookService).fill(game.bookState());
      expect(TestBed.inject(BookService).full()).toContain('festivals');
    });
  });

  describe('the next time', () => {
    it('should go on with an unfinished quest, and start a finished one again', () => {
      start(MIDSUMMER);
      getKnown();
      doQuest(0);
      planner.finish(0);
      festivals.count({ kind: 'wisps' }, 2);
      go(new Date(2027, 7, 1));
      expect(festivals.round()).toBeNull();
      go(new Date(2028, 5, 25));
      const [first, second] = festivals.round()!.quests;
      expect(first.isDone).toBe(false);
      expect(first.goals[0].done).toBe(0);
      expect(second.goals[0].done).toBe(2);
    });

    it('should work the goals out again after a rewrite, and keep what is done', () => {
      start(MIDSUMMER);
      getKnown();
      doQuest(1);
      planner.finish(1);
      const { festival } = festivals.current()!;
      const round = festivals.round()!;
      const [quest, ...others] = round.quests;
      const goals = [{ amount: 1_000_000, done: 500_000 }];
      festivals.setRound(festival, { ...round, quests: [{ ...quest, goals }, ...others] });
      festivals.startTelling();
      planner.update();
      const [first, second] = festivals.round()!.quests;
      expect(first.goals[0].amount).toBeLessThan(1_000_000);
      expect(first.goals[0].done).toBe(Math.floor(first.goals[0].amount / 2));
      expect(second.isDone).toBe(true);
      expect(festivals.round()!.isStale).toBeUndefined();
    });

    it('should keep the share of each goal', () => {
      const goals = [
        { amount: 10, done: 0 },
        { amount: 4, done: 0 },
      ];
      const before = [
        { amount: 100, done: 55 },
        { amount: 0, done: 0 },
      ];
      expect(keepShare(goals, before).map(({ done }) => done)).toEqual([5, 0]);
    });
  });

  describe('a candle', () => {
    it('should start any festival for ten days, after the first rewrite', () => {
      getKnown();
      const harvest = festivalOf('harvest');
      planner.light(harvest);
      expect(festivals.current()).toBeNull();
      haveRewritten();
      planner.light(harvest);
      expect(festivals.current()?.festival).toBe(harvest);
      expect(prestige.candles()).toBe(2);
      expect(festivals.round()?.quests).toHaveLength(3);
      planner.light(harvest); // one at a time
      expect(prestige.candles()).toBe(2);
      go(new Date(MORNING.getTime() + 9.9 * DAY_MS));
      expect(festivals.current()?.festival).toBe(harvest);
      go(new Date(MORNING.getTime() + 10 * DAY_MS));
      // 20 March, so the first flowers are out by now.
      expect(festivals.current()?.festival.id).toBe('flowers');
    });

    it('should not make the player wait longer after the clock is set back', () => {
      getKnown();
      haveRewritten();
      planner.light(festivalOf('lanterns'));
      vi.setSystemTime(MORNING.getTime() - 5 * 3_600_000);
      expect(festivals.pass(60)).toEqual([]);
      expect(festivals.secondsToFind()).toBeLessThanOrEqual(FIND_SECONDS);
    });

    it('should be there after the page loads again, and go out when the player likes', () => {
      getKnown();
      haveRewritten();
      planner.light(festivalOf('lanterns'));
      festivals.count({ kind: 'dig', ruin: 'cellar' });
      const saved = festivals.save();
      game.save();
      start();
      expect(festivals.save()).toEqual({ ...saved, secondsToFind: expect.any(Number) });
      planner.putOut();
      expect(festivals.current()).toBeNull();
    });
  });

  it('should ignore nonsense in a save', () => {
    festivals.load({
      finds: ['egg', 'egg', 'sword'],
      secondsToFind: -5,
      lit: { id: 'harvest', until: Date.now() + 400 * DAY_MS },
      rounds: { harvest: { key: 3 }, flowers: { key: 'x', quests: [null] } },
      heard: 7,
    } as never);
    expect(festivals.finds()).toEqual(['egg']);
    expect(festivals.secondsToFind()).toBe(FIND_SECONDS);
    expect(festivals.lit()).toBeNull();
    expect(festivals.heard()).toBe('');
    expect(festivals.rounds().harvest).toBeUndefined();
    expect(festivals.rounds().flowers?.quests).toHaveLength(3);
  });

  describe('the screen', () => {
    it('should invite a new player, and then show the next festival', () => {
      const { fixture, page } = show();
      expect(page.textContent).toContain('You’ll be invited once people know you');
      getKnown();
      fixture.detectChanges();
      expect(page.textContent).toContain('The next festival is First flowers, on 20 March');
      expect(page.textContent).toContain('Once you’ve rewritten the myth');
      expect(page.querySelectorAll('button')).toHaveLength(0);
    });

    it('should light a candle, hand in a quest and blow it out', () => {
      getKnown();
      haveRewritten();
      const { fixture, page, tap } = show();
      tap('Light a candle for it'); // the next one: the first flowers
      expect(page.querySelector('h2')!.textContent).toBe('First flowers');
      expect(page.textContent).toContain('Your candle burns until Saturday 20 March');
      expect(page.textContent).toContain('Quests (0 of 3)');
      doQuest(2);
      fixture.detectChanges();
      tap('Hand it in');
      expect(page.textContent).toContain('Quests (1 of 3)');
      expect(page.textContent).toContain('Mind the third step');
      festivals.finds.set(['egg']);
      fixture.detectChanges();
      expect(page.textContent).toContain('What you’ve collected (1 of 4)');
      expect(page.textContent).toContain('Your house is on it, with smoke');
      tap('Blow the candle out early');
      tap('Blow it out');
      expect(page.querySelector('h2')!.textContent).toBe('Festival');
    });

    it('should forget the dot once the player has seen what turned up', () => {
      start(MIDSUMMER);
      getKnown();
      festivals.pass(FIND_SECONDS);
      expect(planner.hasNew()).toBe(true);
      show().fixture.destroy();
      expect(planner.hasNew()).toBe(false);
    });

    it('should have an area on the Explore tab, with a dot', () => {
      start(MIDSUMMER);
      getKnown();
      festivals.pass(FIND_SECONDS);
      TestBed.inject(ViewState).exploreArea.set('quests');
      const fixture = TestBed.createComponent(Explore);
      fixture.detectChanges();
      const areas = [...fixture.nativeElement.querySelectorAll('.areas button')];
      expect(areas.map((each) => each.textContent.trim())).toContain('Festival •');
    });

    it('should hang something over the title for each festival', () => {
      for (const { id } of FESTIVALS) {
        const fixture = TestBed.createComponent(FestivalDecorations);
        fixture.componentRef.setInput('of', id);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('pattern path')).toHaveLength(4);
      }
    });
  });
});

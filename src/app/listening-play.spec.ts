import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CHAPTER_TEXTS } from './chapter-texts.data';
import { SEAT_IDS } from './divinity.data';
import { DivinityService } from './divinity.service';
import { FamiliarService } from './familiar.service';
import { SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { ListeningHouse } from './listening-house';
import { ListeningPlanner } from './listening-planner.service';
import { ListeningSite } from './listening-site.service';
import { STAGES } from './listening-stages.data';
import {
  EL_IS_AWAY,
  FIND_TEXTS,
  PAGE_TEXTS,
  PLACE_TEXTS,
  SCENES,
  STAGE_TEXTS,
  greet,
} from './listening-texts.data';
import { withTemple } from './listening-world.data';
import { STAGE_COUNT, placeOf } from './listening.data';
import { ListeningService } from './listening.service';
import { PrestigeService } from './prestige.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { WakingService } from './waking.service';

/** Every stage as players of all kinds meet it, and one long life at the Temple in a random order. */
describe('Playing at the Listening Temple', () => {
  let house: ListeningService;
  let planner: ListeningPlanner;
  let prestige: PrestigeService;
  let site: ListeningSite;
  let story: StoryService;
  let divinity: DivinityService;
  let waking: WakingService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    house = TestBed.inject(ListeningService);
    planner = TestBed.inject(ListeningPlanner);
    prestige = TestBed.inject(PrestigeService);
    site = TestBed.inject(ListeningSite);
    story = TestBed.inject(StoryService);
    divinity = TestBed.inject(DivinityService);
    waking = TestBed.inject(WakingService);
  });
  afterEach(() => vi.useRealTimers());

  const setLevels = (level: number) => {
    const xp = SKILLS.map(({ id }) => [id, xpForLevel(level)]);
    TestBed.inject(GameService).xp.set(Object.fromEntries(xp) as Record<SkillId, number>);
  };
  const passBooks = (books: number) =>
    divinity.past.set(SEAT_IDS.slice(0, books).map((seat) => ({ seat, name: '', score: 70 })));

  it('should ask every player for something that fits in their stores, and keep what is done', () => {
    const game = TestBed.inject(GameService);
    story.load(38);
    prestige.seals.set(8);
    waking.woken.set(true);
    const bad: string[] = [];
    for (const [books, level, isAlone] of [
      [0, 1, false],
      [0, 250, true],
      [8, 5, true],
      [8, 120, false],
      [9, 40, false],
      [9, 250, true],
    ] as const) {
      passBooks(books);
      TestBed.inject(FamiliarService).resting.set(isAlone);
      for (let stage = 0; stage < STAGE_COUNT && placeOf(stage).room <= books; stage++) {
        const where = `Stage ${stage + 1}, level ${level}, ${books} books`;
        setLevels(level);
        house.load({ finished: stage });
        site.update();
        const { goals, needs } = house.work()!;
        goals.forEach(({ amount, resource }, index) => {
          if (!(amount > 0) || !Number.isInteger(amount)) bad.push(`${where}: ${amount}`);
          const isGoods = needs[index]?.kind === 'give';
          if (isGoods && amount > game.caps()[resource!]) bad.push(`${where}: too many`);
          house.advance(index, Infinity);
        });
        // The next telling has other levels, and so other goods and amounts.
        setLevels(level > 100 ? 1 : 100);
        house.startTelling();
        site.update();
        if (!site.canFinish()) bad.push(`${where}: something was done, and now it isn’t`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('should start a stage again when the save has other jobs for it', () => {
    story.load(38);
    setLevels(30);
    for (let stage = 0; stage < 20; stage++) {
      for (const seals of [0, 8]) {
        prestige.seals.set(seals);
        // Fewer jobs than there are now, and the right number of the wrong kind.
        for (const count of [1, STAGES[stage].jobs.length]) {
          const all = Array.from({ length: count }, () => 0);
          house.load({
            finished: stage,
            work: {
              stage,
              needs: all.map(() => null),
              instead: all.map(() => false),
              goals: all.map(() => ({ amount: 5, done: 5 })),
              clearing: null,
              helper: null,
            },
          });
          const fixture = TestBed.createComponent(ListeningHouse);
          fixture.detectChanges();
          TestBed.tick();
          if (planner.stage() !== null) expect(site.fits(house.work()!)).toBe(true);
          fixture.destroy();
        }
      }
    }
  });

  it('should start a stage again when one of its jobs has become another one', () => {
    story.load(38);
    setLevels(30);
    house.load({ finished: 0 });
    site.update();
    const { needs, ...work } = house.work()!;
    house.advance(1, 1);
    const kept = house.work()!;
    // The same jobs, for less of everything, are still the same.
    const less = needs.map((need) => (need && 'minutes' in need ? { ...need, minutes: 1 } : need));
    expect(site.fits({ ...work, needs: less })).toBe(true);
    for (const other of [
      { kind: 'mana', minutes: 5 },
      { kind: 'dig', count: 1 },
    ] as const) {
      expect(site.fits({ ...work, needs: [null, other] })).toBe(false);
    }

    // It also starts again if that save is loaded while the player looks at the Temple.
    const fixture = TestBed.createComponent(ListeningHouse);
    house.load({ finished: 0, work: { ...kept, needs: [null, { kind: 'mana', minutes: 5 }] } });
    fixture.detectChanges();
    TestBed.tick();
    expect(house.work()!.needs).toEqual(needs);
  });

  it('should keep a finished job finished, also with the huge numbers of a late book', () => {
    story.load(38);
    setLevels(200);
    const stage = STAGES.findIndex(({ jobs }) =>
      jobs.some((job) => 'need' in job && job.need.kind === 'mana'),
    );
    passBooks(9);
    house.load({ finished: stage });
    site.update();
    const work = house.work()!;
    const index = work.needs.findIndex((need) => need?.kind === 'mana');
    for (let amount = 1.1e10; amount < 1e30; amount *= 7.3) {
      const goals = work.goals.map((goal, at) => (at === index ? { amount, done: amount } : goal));
      house.work.set({ ...work, goals });
      house.startTelling();
      site.update();
      const { amount: asked, done } = house.work()!.goals[index];
      expect(done).toBe(asked);
    }
  });

  it('should write everything with the right quotes and spaces, whatever the player has chosen', () => {
    const bad = new Set<string>();
    const check = (text: string) => {
      const isInside = /“[^”]*“|”[^“]*”/.test(text);
      const isUneven = text.split('“').length !== text.split('”').length;
      if (isInside || isUneven || /["']| {2}|^ | $|undefined|NaN/.test(text)) bad.add(text);
    };
    // What El asks for is in quotes on the screen.
    for (const { ask, done, found = '', heard = '' } of STAGE_TEXTS) {
      for (const text of [`“${ask}”`, done, found, heard]) check(text);
    }
    for (const page of Object.values(PAGE_TEXTS)) {
      check(page.map((part) => (typeof part === 'string' ? part : 'word')).join(''));
    }
    for (const { found, signs } of Object.values(FIND_TEXTS)) [found, ...signs].forEach(check);
    const things = Object.entries(PLACE_TEXTS);
    for (let turn = 0; turn < 3; turn++) {
      const choices = Object.fromEntries(
        things.map(([thing, { options }]) => [thing, options[turn % options.length].id]),
      );
      things.forEach(([, { options }]) => options.forEach(({ text }) => check(text)));
      for (const { text } of SCENES) text({ finished: STAGE_COUNT, choices }).forEach(check);
      for (let finished = 1; finished <= STAGE_COUNT; finished++) {
        for (const books of [0, 1, 5]) {
          const met = { rewritten: turn, books: 0 };
          greet({ finished, choices }, met, { rewritten: turn + 1, books }).forEach(check);
        }
      }
    }
    expect([...bad]).toEqual([]);
  });

  it('should know that El goes away in the good ending, and only in that one', () => {
    story.load(38);
    house.load({ finished: STAGE_COUNT, heard: SCENES.map(({ id }) => id) });
    const title = 'What everybody knows';
    const read = () => {
      const fixture = TestBed.createComponent(ListeningHouse);
      fixture.detectChanges();
      return (fixture.nativeElement as HTMLElement).textContent;
    };
    for (const ending of ['moderate', 'good', 'utopian'] as const) {
      const isAway = ending === 'good';
      waking.endings.set([ending]);
      const [, page] = withTemple(title, CHAPTER_TEXTS[title], STAGE_COUNT, {}, ending);
      expect(page.includes('whenever she’s home')).toBe(isAway);
      waking.settled.set(true);
      expect(read()!.includes(EL_IS_AWAY)).toBe(isAway);
      // She is there again when the player starts another book.
      waking.settled.set(false);
      expect(read()).not.toContain(EL_IS_AWAY);
    }
  });

  it('should get from the ruin to the great lamp through a long life in a random order', () => {
    // The "random" numbers come from a seed, so it's always the same life.
    let state = 7;
    const roll = () => (state = (state * 48_271) % 2_147_483_647) / 2_147_483_647;
    const totals = TestBed.inject(TotalsService);
    const fixture = TestBed.createComponent(ListeningHouse);
    const page = fixture.nativeElement as HTMLElement;
    const beginAgain = () => {
      totals.count('rewritten');
      house.startTelling();
      setLevels(1 + Math.floor(roll() * 200));
    };
    const live = () => {
      const luck = roll();
      if (luck < 0.01) return story.load(story.finished() + 3);
      if (luck < 0.03) return prestige.seals.update((seals) => Math.min(8, seals + 1));
      if (luck < 0.04) return beginAgain();
      if (luck < 0.05) {
        if (!waking.woken() || divinity.past().length > 8) return;
        passBooks(divinity.past().length + 1);
        prestige.seals.set(0);
        waking.woken.set(false);
        return beginAgain();
      }
      if (luck < 0.06) return waking.woken.set(prestige.seals() === 8);
      if (luck < 0.1) {
        const saved = JSON.stringify(house.save());
        house.load(JSON.parse(saved));
        return expect(JSON.stringify(house.save())).toBe(saved);
      }
      if (luck < 0.2) return house.pass(roll() < 0.1 ? 1e6 : roll() * 400);
      const work = house.work();
      if (luck < 0.35) {
        return work?.goals.forEach(({ amount }, index) => {
          if (work.needs[index]) house.advance(index, Math.ceil(amount * roll()));
        });
      }
      const buttons = [...page.querySelectorAll('button')].filter(
        (each) => !each.disabled && !each.closest('app-gain-text'),
      );
      buttons[Math.floor(roll() * buttons.length)]?.click();
    };

    let before = house.save();
    for (let step = 0; step < 9_000 && !house.isWhole(); step++) {
      live();
      fixture.detectChanges();
      TestBed.tick();
      fixture.detectChanges();
      const now = house.save();
      expect(now.finished).toBeGreaterThanOrEqual(before.finished);
      // Nobody takes away what the player has chosen or read.
      expect(now.choices).toMatchObject(before.choices);
      expect(now.heard.slice(0, before.heard.length)).toEqual(before.heard);
      expect(page.textContent).not.toMatch(/undefined|NaN|Infinity|\[object/);
      expect(page.querySelector('article, .hint')).toBeTruthy();
      before = now;
    }
    expect(house.isWhole()).toBe(true);
  }, 60_000);
});

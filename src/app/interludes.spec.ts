import { TestBed } from '@angular/core/testing';
import { CelebrationService } from './celebration.service';
import { DreamService } from './dream.service';
import { INTERLUDE_TEXTS } from './interlude-texts.data';
import { InterludeService } from './interlude.service';
import { INTERLUDES } from './interludes.data';
import { SKILLS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { RITUALS } from './rituals.data';
import { Story } from './story';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { CIRCLES, GIFTS, GIFT_SEALS } from './waking.data';
import { WakingService } from './waking.service';

describe('The scenes between the chapters', () => {
  let game: GameService;
  let interludes: InterludeService;
  const ids = () => interludes.save().shown.map(({ id }) => id);
  const reachLevel = (level: number) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(level)])) as ReturnType<
        typeof game.xp
      >,
    );
  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Story] });
    game = TestBed.inject(GameService);
    interludes = TestBed.inject(InterludeService);
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    start();
  });
  afterEach(() => vi.useRealTimers());

  it('should come before the circle that ends the wait, in the order of the list', () => {
    for (const [index, { id, after, before, level, asks }] of INTERLUDES.entries()) {
      expect(INTERLUDE_TEXTS[id].length, id).toBeGreaterThan(2);
      expect(after, id).toBeLessThan(before);
      if (asks) continue; // these wait for something else
      const { goal } = CHAPTERS[before - 1];
      expect(goal.total, id).toBe('drawn');
      expect(level, id).toBeLessThan(SKILLS.length * CIRCLES[goal.amount - 1].level);
      expect(level, id).toBeGreaterThan(INTERLUDES[index - 1]?.level ?? 0);
    }
  });

  it('should turn up while the player works towards the next chapter', () => {
    expect(interludes.notice(3, 100)).toEqual([]);
    expect(interludes.notice(4, INTERLUDES[0].level - 1)).toEqual([]);
    expect(interludes.notice(4, INTERLUDES[0].level).map(({ id }) => id)).toEqual(['bees']);
    expect(interludes.notice(4, INTERLUDES[0].level)).toEqual([]);
    expect(interludes.hasNew()).toBe(true);
    interludes.markRead('bees');
    expect(interludes.hasNew()).toBe(false);
  });

  it('should bring the ones that an older save has missed quietly, in their own place', () => {
    expect(interludes.notice(6, INTERLUDES[2].level).map(({ id }) => id)).toEqual(['candles']);
    expect(ids()).toEqual(['bees', 'broom', 'candles']);
    expect(interludes.afterChapter(4).map(({ id }) => id)).toEqual(['bees', 'broom']);
    expect(interludes.hasNew()).toBe(true);

    interludes.load(null);
    expect(interludes.notice(31, 7)).toEqual([]);
    expect(ids()).toHaveLength(INTERLUDES.filter(({ asks }) => !asks).length);
    expect(interludes.hasNew()).toBe(false);
  });

  it('should show them on the Story tab, between the chapters', async () => {
    TestBed.inject(StoryService).load(4);
    reachLevel(11);
    vi.advanceTimersByTime(1_000);
    expect(game.log().join(' ')).toContain('There’s a new page in the story: The neighbour’s bees');
    TestBed.inject(StoryService).load(5);
    vi.useRealTimers();
    const fixture = TestBed.createComponent(Story);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const turnTo = async (title: string) => {
      while (page.querySelector('article h2')!.textContent !== title) {
        page.querySelector<HTMLButtonElement>('article button')!.click();
        await fixture.whenStable();
      }
    };
    // Everything is new, so it begins with the oldest and keeps quiet about the others.
    expect(page.querySelector('article h2')!.textContent).toBe('Chapter 1: The first word');
    expect(page.textContent).not.toContain('A swept floor');
    await turnTo('Chapter 5: A swept floor');
    const titles = [...page.querySelectorAll('summary')].map((each) => each.textContent!.trim());
    expect(titles.slice(0, 2)).toEqual(['The neighbour’s bees', 'Chapter 4: Lights on the hill']);
    expect(page.querySelector('article button')).toBeNull();
    expect(interludes.hasNew()).toBe(false);

    interludes.notice(6, INTERLUDES[2].level);
    TestBed.inject(StoryService).load(6);
    await fixture.whenStable();
    // Nobody takes a page away from the player while they read it.
    expect(page.querySelector('article h2')!.textContent).toBe('Chapter 5: A swept floor');
    expect(interludes.hasNew()).toBe(true);
    await turnTo('Four small candles');
    // The words load late, and the chapter's own words are there until then.
    const article = page.querySelector('article')!;
    await vi.waitUntil(() => article.textContent.includes('Each of them shows a candle'), 10_000);
    expect(article.querySelector('h2')!.textContent).toBe('Four small candles');
  });

  it('should not lose an unread scene when an older one turns up quietly', () => {
    interludes.notice(6, INTERLUDES[2].level); // the bees and the broom come quietly
    expect(interludes.isNew('candles')).toBe(true);
    interludes.notice(9, 0, ['tools']);
    expect(ids().at(-1)).toBe('candles');
    expect(interludes.isNew('candles')).toBe(true);
    expect(interludes.isNew('tools')).toBe(false);
  });

  it('should open a telling with the page that belongs to it', () => {
    const tellings = INTERLUDES.map(({ id }) => id).filter((id) => id.startsWith('telling.'));
    expect(tellings).toHaveLength(6);
    expect(interludes.notice(14, 0, tellings)).toEqual([]);
    expect(interludes.notice(15, 0, tellings).map(({ id }) => id)).toEqual(['telling.3']);
    // The next one waits for the next seal, and one that was missed comes quietly.
    expect(interludes.notice(17, 0, tellings)).toEqual([]);
    expect(interludes.notice(21, 0, tellings).map(({ id }) => id)).toEqual(['telling.5']);
    expect(interludes.has('telling.4')).toBe(true);
    expect(interludes.isNew('telling.4')).toBe(false);
  });

  it('should have a scene for each gift, before the night before the Waking', () => {
    const waking = TestBed.inject(WakingService);
    const story = TestBed.inject(StoryService);
    story.load(33);
    TestBed.inject(PrestigeService).seals.set(GIFT_SEALS);
    vi.advanceTimersByTime(1_000);
    const gifts = GIFTS.map(({ id }) => id).reverse(); // any order will do
    for (const id of gifts) {
      waking.given.update((given) => [...given, id]);
      vi.advanceTimersByTime(1_000);
      expect(ids().at(-1)).toBe(`gift.${id}`);
    }
    expect(story.finished()).toBe(35);
    expect(interludes.afterChapter(35)).toEqual([]);
    expect(interludes.afterChapter(34).at(-1)!.id).toBe('gift.cloth');
  });

  it('should tell of every chapter when several are finished at once', () => {
    vi.advanceTimersByTime(1_000);
    TestBed.inject(TotalsService).count('gathered', 20);
    TestBed.inject(TotalsService).count('processed', 30);
    TestBed.inject(TotalsService).count('dug', 5);
    vi.advanceTimersByTime(1_000);
    for (const chapter of [1, 2, 3]) {
      expect(game.log().join(' ')).toContain(`Chapter ${chapter} is written`);
    }
    const shown = TestBed.inject(CelebrationService).shown();
    expect(shown.map(({ title }) => title)).toContain('Chapters 1 to 3 are written');
  });

  it('should find Moonwell Pass between the seventh circle and the eighth', () => {
    interludes.notice(24, 0);
    expect(interludes.has('moonwell')).toBe(false);
    expect(interludes.notice(25, 1_000).map(({ id }) => id)).toEqual(['moonwell']);
    expect(interludes.afterChapter(25).map(({ id }) => id)).toEqual(['moonwell']);
  });

  it('should wake the bad dreams, but not send away the ones that the player has met', () => {
    const dreams = TestBed.inject(DreamService);
    TestBed.inject(TotalsService).count('dug', 3);
    expect(dreams.open()).toEqual([]);
    dreams.load({ tried: { hive: ['glow'] } });
    expect(dreams.open()).toHaveLength(1);
    dreams.load(null);
    interludes.notice(4, INTERLUDES[0].level);
    expect(dreams.open()).toHaveLength(1);
  });

  it('should bring the rituals in the first telling', () => {
    const prestige = TestBed.inject(PrestigeService);
    game.perform(RITUALS[0]);
    expect(prestige.ritualSeconds()[RITUALS[0].id]).toBe(0);
    interludes.notice(6, INTERLUDES[2].level);
    game.perform(RITUALS[0]);
    expect(prestige.ritualSeconds()[RITUALS[0].id]).toBeGreaterThan(0);
    expect(prestige.candles()).toBe(2);
  });

  it('should only tell Arden about the old maker once the others have heard of it', () => {
    interludes.notice(28, 1_000);
    expect(interludes.has('watch')).toBe(false);
    expect(interludes.notice(29, 1_000).map(({ id }) => id)).toEqual(['watch']);
    expect(interludes.afterChapter(29).map(({ id }) => id)).toEqual(['watch']);
  });

  it('should keep a scene that has moved to a later chapter since the player read it', () => {
    const shown = [
      { id: 'bees', chapter: 4 },
      { id: 'watch', chapter: 28 },
    ] as const;
    interludes.load({ shown: [...shown], read: 2 });
    expect(interludes.save()).toEqual({
      shown: [
        { id: 'bees', chapter: 4 },
        { id: 'watch', chapter: 29 },
      ],
      read: 2,
    });
    // Nobody has to look for a new page that isn’t there yet.
    interludes.load({ shown: [...shown], read: 1 });
    expect(ids()).toEqual(['bees']);
    expect(interludes.hasNew()).toBe(false);
  });

  it('should save them, and survive a bad save', () => {
    interludes.notice(4, INTERLUDES[1].level);
    interludes.markRead('broom');
    const saved = JSON.parse(JSON.stringify(interludes.save()));
    start();
    interludes.load(saved);
    expect(interludes.save()).toEqual(saved);
    interludes.load({
      shown: [
        { id: 'x', chapter: 4 },
        null,
        { id: 'bees', chapter: 4 },
        { id: 'bees', chapter: 4 },
      ],
      read: 9,
    } as never);
    expect(interludes.save()).toEqual({ shown: [{ id: 'bees', chapter: 4 }], read: 1 });
    interludes.load({ shown: 'x', read: 'y' } as never);
    expect(interludes.save()).toEqual({ shown: [], read: 0 });
  });
});

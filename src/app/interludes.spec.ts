import { TestBed } from '@angular/core/testing';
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
import { CIRCLES } from './waking.data';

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
    interludes.markRead();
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
    const titles = [...page.querySelectorAll('summary')].map((each) => each.textContent!.trim());
    expect(page.querySelector('article h2')!.textContent).toBe('Chapter 5: A swept floor');
    expect(titles.slice(0, 2)).toEqual(['The neighbour’s bees', 'Chapter 4: Lights on the hill']);
    expect(interludes.hasNew()).toBe(false);

    interludes.notice(6, INTERLUDES[2].level);
    TestBed.inject(StoryService).load(6);
    // The words load late, and the chapter's own words are there until then.
    const article = page.querySelector('article')!;
    await vi.waitUntil(() => article.textContent.includes('Each of them shows a candle'), 10_000);
    expect(article.querySelector('h2')!.textContent).toBe('Four small candles');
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

  it('should save them, and survive a bad save', () => {
    interludes.notice(4, INTERLUDES[1].level);
    interludes.markRead();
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

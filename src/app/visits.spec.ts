import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchaeologyService } from './archaeology.service';
import { CelebrationService } from './celebration.service';
import { CharacterService } from './character.service';
import { GameService } from './game.service';
import { MORNING } from './test-time';
import { TitleService } from './title.service';
import { VISIT_TITLES } from './titles.data';
import { MOST_VISIT_BONUS, VISIT_STEP, VisitService, dayNumber } from './visit.service';
import { DAY_REWARDS } from './void.data';
import { VisitWeek } from './visit-week';
import { WelcomeBack } from './welcome-back';

describe('Coming back every day', () => {
  let game: GameService;
  let visits: VisitService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    open();
  });

  afterEach(() => vi.useRealTimers());

  function open(): void {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    visits = TestBed.inject(VisitService);
    vi.advanceTimersByTime(200);
  }

  /** Closes the game, and opens it again some days later at the same time. */
  function comeBackAfter(days: number): void {
    game.save();
    const date = new Date();
    date.setDate(date.getDate() + days);
    TestBed.resetTestingModule();
    vi.setSystemTime(date);
    open();
  }

  it('should count each day once, and say nothing about it in a new game', () => {
    expect(visits.streak()).toBe(1);
    expect(visits.bonus()).toBe(0);
    expect(game.awayReport()).toBeNull();
    expect(TestBed.inject(CelebrationService).shown()).toEqual([]);
    vi.advanceTimersByTime(600_000);
    comeBackAfter(0);
    expect(visits.streak()).toBe(1);
  });

  it('should make tasks faster with every day in a row, up to a limit', () => {
    const { taskSpeed } = game.multipliers();
    comeBackAfter(1);
    expect(game.multipliers().taskSpeed).toBeCloseTo(taskSpeed * (1 + VISIT_STEP));
    expect(game.awayReport()?.visit).toEqual({
      gift: null,
      reward: expect.stringMatching(/XP$/),
      title: null,
    });
    const speed = TestBed.inject(CharacterService)
      .groups()
      .flatMap(({ stats }) => stats)
      .find(({ name }) => name === 'Task speed')!;
    expect(speed.sources).toContainEqual({
      name: 'Coming back every day',
      text: '×1.02',
      bad: false,
    });
    // This goes past the day that the clocks change, which is 23 hours long in many places.
    for (let day = 3; day <= 25; day++) {
      comeBackAfter(1);
      expect(visits.streak()).toBe(day);
    }
    expect(visits.bonus()).toBe(MOST_VISIT_BONUS);
  });

  it('should start again after a missed day, and keep the best', () => {
    comeBackAfter(1);
    comeBackAfter(1);
    comeBackAfter(2);
    expect(visits.save()).toEqual({ day: dayNumber(Date.now()), streak: 1, best: 3, days: 4 });
    expect(visits.bonus()).toBe(0);
    expect(game.awayReport()?.visit).toMatchObject({ gift: null, title: null });
  });

  it('should give a gift each week, and a title only the first time', () => {
    const titles = TestBed.inject(TitleService);
    for (let day = 2; day <= 6; day++) comeBackAfter(1);
    expect(titles.earned()).toEqual([]);
    const { shards, amber } = game.amounts();
    const { leads } = TestBed.inject(ArchaeologyService);
    comeBackAfter(1);
    const { gift, title } = game.awayReport()!.visit!;
    expect(gift).toMatch(/Fey dew.*Amber.*shards and 5 leads$/);
    expect(title?.name).toBe(VISIT_TITLES[0].name);
    expect(game.awayReport()!.materials).toEqual([]); // the gift isn't something that they made
    expect(TestBed.inject(TitleService).earned()).toEqual(['days7']);
    expect(game.amounts().shards).toBeGreaterThan(shards);
    expect(game.amounts().amber).toBeGreaterThan(amber);
    expect(TestBed.inject(ArchaeologyService).leads()).toBeGreaterThanOrEqual(leads() + 5);

    const welcome = TestBed.createComponent(WelcomeBack);
    welcome.detectChanges();
    const text = welcome.nativeElement.textContent;
    expect(text).toContain('Day 7 in a row');
    expect(text).toContain(`Your gift: ${gift}.`);
    expect(text).toContain(`New title: ${title!.name}`);

    comeBackAfter(2);
    for (let day = 2; day <= 7; day++) comeBackAfter(1);
    expect(game.awayReport()!.visit).toEqual({
      gift: expect.any(String),
      reward: null,
      title: null,
    });
  });

  it('should celebrate a day that begins while the player is playing', () => {
    vi.setSystemTime(new Date('2027-03-10T23:59:50'));
    open(); // the old game is gone without a save, so this is a new one
    vi.advanceTimersByTime(11_000);
    expect(visits.streak()).toBe(2);
    expect(game.awayReport()).toBeNull();
    const shown = TestBed.inject(CelebrationService)
      .shown()
      .find(({ key }) => key === 'visit')!;
    expect(shown).toMatchObject({ title: 'Day 2 in a row', big: false });
    expect(shown.text).toMatch(/^\+2% task speed. Today’s reward: \+.* XP\.$/);
  });

  it('should wait until the player looks at the page', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
    document.dispatchEvent(new Event('visibilitychange'));
    vi.setSystemTime(new Date('2027-03-11T08:00:00'));
    vi.advanceTimersByTime(1_000);
    expect(visits.streak()).toBe(1);
    visibility.mockReturnValue('visible');
    document.dispatchEvent(new Event('visibilitychange'));
    expect(visits.streak()).toBe(2);
    expect(game.awayReport()?.visit).not.toBeNull();
    visibility.mockRestore();
  });

  it('should not count or lose a day when the clock is set back', () => {
    comeBackAfter(1);
    comeBackAfter(-1);
    expect(visits.streak()).toBe(2);
    comeBackAfter(1);
    expect(visits.streak()).toBe(3);
  });

  it('should start from day 1 with an older save, or a broken one', () => {
    const save = JSON.parse(game.backup());
    delete save.visits;
    save.savedAt -= 3_600_000;
    expect(game.restore(JSON.stringify(save))).toBe(true);
    expect(visits.streak()).toBe(1);
    expect(game.awayReport()?.visit).toEqual({ gift: null, reward: null, title: null });
    visits.load({ day: 'x', streak: 9, best: -2 } as never);
    expect(visits.save()).toEqual({ day: null, streak: 0, best: 0, days: 0 });
    visits.load({ day: 5, streak: 1.5, best: 4 });
    expect(visits.save()).toEqual({ day: 5, streak: 0, best: 4, days: 0 });
  });

  it('should show the days of this week', () => {
    visits.load({ day: dayNumber(Date.now()), streak: 9, best: 9 });
    const week = TestBed.createComponent(VisitWeek);
    week.detectChanges();
    const page: HTMLElement = week.nativeElement;
    const days = [...page.querySelectorAll('li')].map((each) => each.textContent?.trim());
    expect(days).toEqual(DAY_REWARDS.map(({ name }) => name));
    expect(page.querySelectorAll('.lit').length).toBe(2);
    expect(page.textContent).toContain('That’s the most you can get.');
  });
});

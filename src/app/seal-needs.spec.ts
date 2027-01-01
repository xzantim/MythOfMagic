import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SKILLS, SkillId, TIER_LEVELS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { FIRST_LEVEL_CAP, SEALS, sealsForChapter } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { Rewrite } from './rewrite';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { StoryGoal } from './story-goal';
import { TotalsService } from './totals.service';
import { CIRCLES, GIFT_SEALS } from './waking.data';

const [FIRST] = SEALS;

describe('Rewriting on the average skill level', () => {
  let game: GameService;
  let prestige: PrestigeService;

  /** Gives each skill a level, in the order of SKILLS. */
  function setLevels(...levels: number[]): void {
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }, index) => [id, xpForLevel(levels[index])])) as Record<
        SkillId,
        number
      >,
    );
  }
  const all = (level: number) => SKILLS.map(() => level);
  /** The lines of the first list of requirements on the Rewrite screen. */
  function lines(): string[] {
    const fixture = TestBed.createComponent(Rewrite);
    fixture.detectChanges();
    const items: Element[] = [...fixture.nativeElement.querySelectorAll('app-seal-needs li')];
    return items.map((item) => item.textContent!.replace(/\s+/g, ' ').trim());
  }

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    game = TestBed.inject(GameService);
    prestige = TestBed.inject(PrestigeService);
    TestBed.inject(StoryService).load(FIRST.chapter);
  });
  afterEach(() => vi.useRealTimers());

  it('should let strong skills make up for weak ones', () => {
    setLevels(47, 47, 41, 41, 41, 35, 35); // 41 on average
    expect(game.canRewrite()).toBe(true);
    expect(game.sealsReady()).toBe(1);
    game.rewrite();
    expect(prestige.seals()).toBe(1);
  });

  it('should not round the average up', () => {
    setLevels(47, 47, 41, 41, 41, 35, 35);
    expect(game.skillLevels().average).toBe(41);
    setLevels(46, 47, 41, 41, 41, 35, 35);
    expect(game.canRewrite()).toBe(false);
    expect(lines()[0]).toBe('Average skill level Level 40.8 / 41');
  });

  it('should not let the player leave a skill out', () => {
    setLevels(90, 90, 90, 90, 90, 90, 34);
    expect(game.canRewrite()).toBe(false);
    game.rewrite();
    expect(prestige.rewrites()).toBe(0);
  });

  it('should list every skill below the minimum, and no others', () => {
    setLevels(50, 50, 50, 50, 50, 20, 34);
    expect(lines()).toEqual([
      'Average skill level ✓ Level 41',
      'Chapters written ✓ 9',
      'Alchemy Level 20 / 35',
      'Runecrafting Level 34 / 35',
    ]);
    setLevels(...all(41));
    prestige.seals.set(0);
    expect(lines()).toContain('Every skill ✓ Level 35');
  });

  it('should show the next seal once the player can rewrite', () => {
    prestige.seals.set(1);
    setLevels(95, 95, 95, 95, 95, 95, 79);
    expect(game.sealsReady()).toBe(0);
    expect(lines()).toContain('Runecrafting Level 79 / 80');
  });

  it('should keep each chapter for its own telling', () => {
    // A circle or a gift belongs to the same telling as the chapter that waits for it.
    for (const [index, { goal }] of CHAPTERS.entries()) {
      if (goal.total === 'drawn') {
        expect(sealsForChapter(index + 1)).toBe(CIRCLES[goal.amount - 1].seals);
      }
      if (goal.total === 'given') expect(sealsForChapter(index + 1)).toBe(GIFT_SEALS);
    }
    // No seal asks for a chapter that waits for that same seal.
    SEALS.forEach(({ chapter }, index) => {
      expect(sealsForChapter(chapter)).toBe(index);
      expect(sealsForChapter(chapter + 1)).toBe(index + 1);
    });
  });

  it('should say that the next chapter waits, and go on with it after the rewrite', () => {
    const story = TestBed.inject(StoryService);
    const text = () => {
      const fixture = TestBed.createComponent(StoryGoal);
      fixture.detectChanges();
      return fixture.nativeElement.textContent.replace(/\s+/g, ' ').trim();
    };
    prestige.seals.set(1);
    story.load(15);
    TestBed.inject(TotalsService).count('gathered', 1e12);
    expect(story.finished()).toBe(15);
    expect(story.next()?.waitsFor).toBe(2);
    expect(text()).toBe('Chapter 16 belongs to a later telling. Rewrite the myth to open seal 2.');
    prestige.seals.set(2);
    expect(story.finished()).toBe(16);
    expect(text()).toContain('Chapter 17: ');
    // Whoever was further already stays there.
    prestige.seals.set(0);
    story.load(30);
    expect(story.finished()).toBe(30);
  });

  it('should ask for no less than the circles that the story needs', () => {
    for (const { lowest, level, chapter } of SEALS) {
      const drawn = CHAPTERS.slice(0, chapter).map(({ goal }) =>
        goal.total === 'drawn' ? goal.amount : 0,
      );
      expect(lowest).toBeGreaterThanOrEqual(CIRCLES[Math.max(...drawn) - 1].level);
      expect(lowest).toBeLessThan(level);
    }
  });

  it('should leave room above each goal, but never enough for a tier that isn’t open', () => {
    let cap = FIRST_LEVEL_CAP;
    for (const { level, levelCap, maxTier, opens } of SEALS) {
      expect(cap).toBeGreaterThan(level);
      cap = levelCap;
      expect(TIER_LEVELS.filter((each) => each <= levelCap)).toHaveLength(maxTier);
      if (opens.includes('level limit')) expect(opens).toContain(`level limit to ${levelCap}`);
    }
  });
});

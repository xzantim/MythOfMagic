import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  MOST_LEVELS,
  MOST_VOID_LEVELS,
  SkillId,
  levelProgress,
  xpForLevel,
  xpForLevels,
} from './game.data';
import { GameService } from './game.service';
import { VoidCaller } from './void-caller.service';
import { GOLD, PRIZES, Prize } from './void.data';

describe('The most levels that a reward teaches', () => {
  let game: GameService;

  beforeEach(() => {
    localStorage.clear();
    game = TestBed.inject(GameService);
  });

  const level = (skill: SkillId) => game.levels()[skill].level;
  const setXp = (xp: number) =>
    game.xp.set(Object.fromEntries(game.skills.map(({ id }) => [id, xp])) as never);

  it('should lead to the same point some levels further on', () => {
    for (const at of [1, 40, 98, 99, 130, 180]) {
      const half = (xpForLevel(at) + xpForLevel(at + 1)) / 2;
      const after = levelProgress(half + xpForLevels(half, 5), 300);
      expect(after.level).toBe(at + 5);
      expect(after.xpIntoLevel / after.xpNeeded!).toBeCloseTo(0.5, 1);
    }
  });

  it('should leave a small lesson as it is, and bring mana for most of a large one', () => {
    expect(game.lessonFor('mining', 10, 60)).toEqual({ skill: 'mining', xp: 10, mana: 0 });
    game.owned.update((owned) => ({ ...owned, wisp: 1 }));
    const lesson = game.lessonFor('mining', 1e9, 600);
    expect(lesson.xp).toBe(xpForLevels(0, MOST_LEVELS));
    expect(lesson.mana).toBeGreaterThan(0);
    const mana = game.amounts().mana;
    game.teach(lesson);
    expect(level('mining')).toBe(1 + MOST_LEVELS);
    expect(game.amounts().mana).toBe(mana + lesson.mana);
  });

  it('should hold for a day’s reward, however long it is worth', () => {
    game.teachLowest(7, 1e9);
    for (const { id } of game.skills) expect(level(id)).toBe(1 + MOST_LEVELS);
  });

  describe('from the void', () => {
    const give = (prize: Prize) =>
      (TestBed.inject(VoidCaller) as unknown as { give(prize: Prize): string }).give(prize);

    it('should be ten, for every boat that isn’t gold', () => {
      const teaching = PRIZES.filter(({ gives }) => ['work', 'xp', 'levels'].includes(gives.kind));
      expect(teaching.length).toBeGreaterThan(10);
      for (const prize of teaching.filter(({ tier }) => tier < GOLD)) {
        for (const start of [1, 50]) {
          setXp(xpForLevel(start));
          give(prize);
          for (const { id } of game.skills) {
            expect(level(id)).toBeLessThanOrEqual(start + MOST_VOID_LEVELS);
          }
        }
      }
    });

    it('should have no end for a gold one', () => {
      give(PRIZES.find(({ tier, gives }) => tier === GOLD && gives.kind === 'work')!);
      expect(Math.max(...game.skills.map(({ id }) => level(id)))).toBeGreaterThan(
        1 + MOST_VOID_LEVELS,
      );
    });
  });
});

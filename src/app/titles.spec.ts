import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { BONUS_NAMES } from './game.data';
import { GameService } from './game.service';
import { NO_EFFECTS } from './paths.data';
import { LATER_DRAWINGS, LaterShape } from './later-pictures.data';
import { partsOf, pictureOf, PictureId } from './pictures.data';
import { PrestigeService } from './prestige.service';
import { TitleList } from './title-list';
import { TitleService } from './title.service';
import { TITLES } from './titles.data';
import { TotalsService } from './totals.service';

describe('Titles', () => {
  let game: GameService;
  let titles: TitleService;

  beforeEach(() => {
    localStorage.clear();
    game = TestBed.inject(GameService);
    titles = TestBed.inject(TitleService);
  });

  /** Lets the game look round once, as it does ten times a second. */
  const tick = () => (game as unknown as { tick: () => void }).tick();

  it('should each have a name, a reward and a drawing of their own', () => {
    expect(new Set(TITLES.map(({ id }) => id)).size).toBe(TITLES.length);
    expect(new Set(TITLES.map(({ name }) => name)).size).toBe(TITLES.length);
    for (const { id, effects, have, goal } of TITLES) {
      const [first] = Object.keys(effects) as PictureId[];
      expect(first in NO_EFFECTS || first in BONUS_NAMES, id).toBe(true);
      const { shape } = pictureOf(first);
      expect(partsOf(shape) ?? LATER_DRAWINGS[shape as LaterShape], id).toBeTruthy();
      expect(have(game.titleState()), id).toBeLessThan(goal);
    }
  });

  it('should say how much each effect really is', () => {
    for (const { id, effects, rewardText } of TITLES) {
      for (const factor of Object.values(effects)) {
        expect(rewardText, id).toContain(`${Math.round(Math.abs(factor - 1) * 100)}%`);
      }
    }
  });

  it('should come once, add a bonus and stay through a rewrite', () => {
    const { effects } = TestBed.inject(PrestigeService);
    tick();
    expect(titles.earned()).toEqual([]);
    const before = effects().gathering;
    TestBed.inject(TotalsService).count('helped', 150);
    tick();
    tick();
    expect(titles.earned()).toEqual(['valleys', 'everyValley']);
    expect(titles.hasNew()).toBe(true);
    // The 150 quests bring the thanks of the valleys too.
    const thanks = effects().gathering / 1.05 / 1.03 / before;
    expect(thanks).toBeCloseTo(1.06);
    expect(game.log().filter((line) => line.includes('Pride of the Valleys')).length).toBe(1);

    const saved = game.backup();
    game.reset();
    expect(titles.earned()).toEqual([]);
    game.restore(saved);
    expect(titles.earned()).toEqual(['valleys', 'everyValley']);
    expect(titles.worn()).toBe('valleys');
  });

  it('should read an older save, and leave out what is broken', () => {
    const save = JSON.parse(game.backup());
    delete save.titles;
    delete save.guilds;
    save.totals.refined = 1e6;
    expect(game.restore(JSON.stringify(save))).toBe(true);
    tick();
    expect(titles.earned()).toEqual(['crucible']);
    titles.load({ earned: ['waker', 'nonsense', 'waker', 3], seen: 9, worn: 'teller' } as never);
    expect(titles.save()).toEqual({ earned: ['waker'], seen: 1, worn: null });
  });

  it('should let the player choose which one to go by', () => {
    titles.load({ earned: ['waker', 'teller'], seen: 0, worn: 'waker' });
    const list = TestBed.createComponent(TitleList);
    const page: HTMLElement = list.nativeElement;
    list.detectChanges();
    expect(page.textContent).toContain(`Titles: 2 of ${TITLES.length}`);
    expect(titles.hasNew()).toBe(false);
    const buttons = () => [...page.querySelectorAll<HTMLButtonElement>('li button')];
    expect(buttons().map((each) => each.textContent?.trim())).toEqual([
      'Go by this',
      'You go by this',
    ]);
    buttons()[0].click();
    expect(titles.wornTitle()?.name).toBe('Teller of the Tale');
    list.detectChanges();
    buttons()[0].click();
    expect(titles.worn()).toBeNull();
  });
});

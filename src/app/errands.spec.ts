import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ERRAND_TEXTS } from './errand-texts.data';
import { ErrandService } from './errand.service';
import { ERRANDS, ERRAND_BY_ID, ERRAND_SHARE, ERRAND_WAIT } from './errands.data';
import { RESOURCES, SKILLS, TIER_LEVELS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { QuestBoard } from './quest-board';
import { QuestPlanner } from './quest-planner.service';
import { QuestService } from './quest.service';
import { STORES } from './storage.data';
import { MORNING } from './test-time';

const LONGEST_WAIT = ERRAND_WAIT[1] * 60_000;

describe('Errands', () => {
  let game: GameService;
  let planner: QuestPlanner;
  let errands: ErrandService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    game = TestBed.inject(GameService);
    planner = TestBed.inject(QuestPlanner);
    errands = TestBed.inject(ErrandService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Starts from a save of somebody at this level in every skill, who has finished some quests. */
  function reach(level: number, helped = 5): void {
    const save = JSON.parse(game.backup());
    for (const { id } of SKILLS) save.xp[id] = xpForLevel(level);
    Object.assign(save.prestige, { rewrites: 1, seals: 1 });
    Object.assign(save.totals, { crafted: 1, helped });
    save.storage = { levels: Object.fromEntries(STORES.map(({ id }) => [id, 9])), wardSeconds: 0 };
    expect(game.restore(JSON.stringify(save))).toBe(true);
    planner.update();
  }

  /** Lets the wait go by without all the seconds in between. */
  function waitForOne(): void {
    vi.setSystemTime(Date.now() + LONGEST_WAIT);
    planner.update();
  }

  const tierOf = (id: string) => RESOURCES.find((each) => each.id === id)!.tier!;

  it('should have words for every errand', () => {
    expect(Object.keys(ERRAND_TEXTS).sort()).toEqual([...ERRAND_BY_ID.keys()].sort());
    expect(ERRAND_BY_ID.size).toBe(ERRANDS.length);
    for (const { person } of ERRANDS) expect(person).toBeDefined();
  });

  it('should bring one after a wait, for goods one or two tiers below the best', () => {
    reach(TIER_LEVELS[4]);
    expect(planner.errand()).toBeNull();
    const below = new Set<number>();
    for (let count = 0; count < 60; count++) {
      waitForOne();
      const { quest, goals } = planner.errand()!;
      const [{ family, form }] = quest.needs;
      if (form === 'raw') {
        below.add(5 - tierOf(goals[0].resource!));
        expect(goals[0].resource).toMatch({ plants: /plant/, wood: /log/, metals: /ore/ }[family]);
      }
      expect(goals[0].amount).toBeGreaterThan(0);
      expect(goals[0].amount).toBeLessThan(game.caps()[goals[0].resource!]);
      planner.refuseErrand();
      expect(planner.errand()).toBeNull();
    }
    expect([...below].sort()).toEqual([1, 2]);
  });

  it('should wait until the player knows quests, and has something older to give', () => {
    reach(TIER_LEVELS[4], 2);
    waitForOne();
    waitForOne();
    expect(planner.errand()).toBeNull();
    reach(1);
    waitForOne();
    waitForOne();
    expect(planner.errand()).toBeNull();
  });

  it('should take the goods and give a little, without counting as a quest', () => {
    reach(TIER_LEVELS[4]);
    waitForOne();
    const { goals, quest } = planner.errand()!;
    const { resource, amount } = goals[0];
    expect(planner.finishErrand()).toBeNull();
    game.amounts.update((amounts) => ({ ...amounts, [resource!]: amount + 1 }));
    const before = game.deedState().totals;
    expect(planner.finishErrand()!.quest).toBe(quest);
    expect(game.deedState().totals).toMatchObject({ errands: 1, helped: before.helped });
    expect(planner.errand()).toBeNull();
    planner.update();
    expect(planner.errand()).toBeNull(); // the next one takes a while
    if (quest.reward !== `goods.${quest.needs[0].family}`)
      expect(game.amounts()[resource!]).toBe(1);
  });

  it('should give a share of what a quick quest gives', () => {
    reach(TIER_LEVELS[4]);
    const numberIn = (text: string) => Number(text.replaceAll(',', '').match(/[\d.]+/)![0]);
    const errand = ERRANDS.find(({ reward }) => reward === 'mana')!;
    game.owned.update((owned) => ({ ...owned, wisp: 400 }));
    errands.bring({ id: errand.id, resource: 'plant1', amount: 1 });
    const share =
      numberIn(planner.errand()!.reward) /
      numberIn(planner.rewardFor({ title: '', reward: 'mana', needs: errand.needs }).text);
    expect(share).toBeGreaterThan(ERRAND_SHARE - 0.05);
    expect(share).toBeLessThan(ERRAND_SHARE + 0.05);
  });

  it('should stay in the save, and go when a new telling starts', () => {
    reach(TIER_LEVELS[4]);
    waitForOne();
    const now = errands.now();
    expect(now).not.toBeNull();
    const save = game.backup();
    planner.refuseErrand();
    game.restore(save);
    expect(errands.now()).toEqual(now);
    TestBed.inject(QuestService).startTelling();
    expect(errands.now()).toBeNull();

    errands.load({ now: { id: 'errand.nobody', resource: 'plant1', amount: 3 } });
    expect(errands.now()).toBeNull();
    errands.load({ now: { ...now!, amount: NaN }, next: Infinity });
    expect(errands.now()).toBeNull();
  });

  it('should be on the board, beside the quests', () => {
    reach(TIER_LEVELS[4]);
    waitForOne();
    const { quest, goals } = planner.errand()!;
    const fixture = TestBed.createComponent(QuestBoard);
    const page: HTMLElement = fixture.nativeElement;
    fixture.detectChanges();
    expect(page.querySelectorAll('[data-tour="quest-offers"] article').length).toBe(5);
    expect(page.textContent).toContain(ERRAND_TEXTS[quest.id].ask);
    const button = () =>
      [...page.querySelectorAll('button')].find((each) =>
        each.textContent?.includes('Hand it over'),
      );
    expect(button()!.disabled).toBe(true);
    game.amounts.update((amounts) => ({ ...amounts, [goals[0].resource!]: goals[0].amount }));
    fixture.detectChanges();
    button()!.click();
    fixture.detectChanges();
    expect(page.textContent).toContain(ERRAND_TEXTS[quest.id].thanks);
    expect(button()).toBeUndefined();
  });
});

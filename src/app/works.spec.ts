import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUILDING_LINES, TIERS, listAmounts } from './game.data';
import { GameService } from './game.service';
import { SAVE_KEY } from './save.service';
import { MORNING } from './test-time';
import { WakingService } from './waking.service';
import { WorkCard } from './work-card';
import { WORKS, WORK_FOR, WORK_WORTH, workNeed } from './works.data';
import { WorksService } from './works.service';

describe('Works', () => {
  let game: GameService;
  let works: WorksService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    game = TestBed.inject(GameService);
    works = TestBed.inject(WorksService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const wood = WORKS.find(({ id }) => id === 'wood')!;
  const own = (id: string, count: number) => game.owned.update((all) => ({ ...all, [id]: count }));
  const wait = (seconds: number) => vi.advanceTimersByTime(seconds * 1000);

  it('takes only what the store has no room for', () => {
    own('camp1', 10);
    wait(60);
    expect(game.amounts().log1).toBeGreaterThan(0);
    expect(works.done().wood).toBe(0);

    game.amounts.update((all) => ({ ...all, log1: game.caps().log1 }));
    const made = game.rate('log1') * 60;
    wait(60);
    expect(game.amounts().log1).toBe(game.caps().log1);
    expect(works.done().wood).toBeCloseTo(made);
    expect(works.done().plants).toBe(0);
  });

  it('counts a higher tier for more', () => {
    expect(WORK_WORTH[0]).toBe(1);
    for (const tier of TIERS.slice(1)) {
      expect(WORK_WORTH[tier - 1]).toBeGreaterThan(WORK_WORTH[tier - 2]);
    }
    expect(WORK_FOR.ore3).toEqual({ work: 'metals', worth: WORK_WORTH[2] });
    expect(WORK_FOR.bar3).toBeUndefined();
  });

  it('finishes several levels at once and gives their bonus', () => {
    const speed = game.multipliers().taskSpeed;
    expect(works.bring('wood', workNeed(0) + workNeed(1) + 5)).toBe(2);
    expect(works.levels().wood).toBe(2);
    expect(works.done().wood).toBeCloseTo(5);
    expect(game.multipliers().taskSpeed).toBeCloseTo(speed * 1.02);
  });

  it('takes half of what the player has when they ask for it', () => {
    game.amounts.update((all) => ({ ...all, log1: 101, log2: 1, plank1: 50, ore1: 40 }));
    game.bringHalf(wood);
    expect(game.amounts()).toMatchObject({ log1: 51, log2: 1, plank1: 50, ore1: 40 });
    expect(works.done().wood).toBe(50);
  });

  it('shows a work from five buildings on, or once it has something', () => {
    expect(game.knowsWork(wood)).toBe(false);
    own('camp1', 5);
    expect(game.knowsWork(wood)).toBe(true);
    own('camp1', 0);
    works.bring('wood', 1);
    expect(game.knowsWork(wood)).toBe(true);
  });

  it('keeps the works in a save, and copes with a damaged one', () => {
    works.bring('metals', workNeed(0) + 7);
    const saved = works.save();
    game.save();
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).works).toEqual(saved);
    works.load(null);
    expect(works.levels().metals).toBe(0);
    works.load(saved);
    expect(works.save()).toEqual(saved);
    works.load({ levels: { plants: -1, wood: NaN, metals: 1e9 }, done: null } as never);
    expect(works.levels()).toEqual({ plants: 0, wood: 0, metals: 200 });
  });

  it('starts again in a new telling, but the story remembers what the player helped with', () => {
    works.bring('wood', workNeed(0));
    works.startTelling();
    expect(works.levels().wood).toBe(0);
    expect(works.known()).toEqual(['wood']);
    const saved = works.save();
    works.load(null);
    expect(works.known()).toEqual([]);
    works.load(saved);
    expect(works.known()).toEqual(['wood']);
    // A save from before the story knew about the works.
    works.load({ levels: { plants: 2, wood: 0, metals: 0 }, done: saved.done });
    expect(works.known()).toEqual(['plants']);
  });

  it('only talks about people who can’t be woken until the Waking', () => {
    const waking = TestBed.inject(WakingService);
    const card = TestBed.createComponent(WorkCard);
    card.componentRef.setInput(
      'work',
      WORKS.find(({ id }) => id === 'plants'),
    );
    card.detectChanges();
    expect(card.nativeElement.textContent).toContain('can’t be woken');
    waking.woken.set(true);
    card.detectChanges();
    expect(card.nativeElement.textContent).not.toContain('can’t be woken');
  });

  it('asks for older raw materials for every building from tier 3 on', () => {
    for (const { tiers } of BUILDING_LINES) {
      for (const { tier, baseCost } of tiers) {
        const raw = listAmounts(baseCost).filter(({ id }) => WORK_FOR[id]);
        expect(raw.length).toBe(tier < 3 ? 0 : 1);
        if (raw.length) expect(Number(raw[0].id.match(/\d+$/)![0])).toBeLessThan(tier);
      }
    }
  });
});

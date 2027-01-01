import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BUILDING_LINES, FAMILIES, RESOURCES, ResourceId, TIERS, listAmounts } from './game.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { MOST_OF_STORE } from './quests.data';
import { SAVE_KEY } from './save.service';
import { MORNING } from './test-time';
import { WakingService } from './waking.service';
import { WorkCard } from './work-card';
import { CART_SHARE, WORKS, WORK_FOR, WORK_WORTH, workNeed } from './works.data';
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
    expect(WORK_FOR.ore3).toEqual({ work: 'metals', worth: WORK_WORTH[2], isRaw: true });
  });

  it('takes everything in the stores but mana and rare finds, and counts what went into it', () => {
    for (const { id, group } of RESOURCES) {
      const isFamily = FAMILIES.some((family) => family.id === group);
      expect(WORK_FOR[id]?.work, id).toBe(isFamily ? group : undefined);
      if (isFamily) expect(WORK_FOR[id]!.worth, id).toBeGreaterThan(0);
    }
    expect(WORK_FOR.bar1!.worth).toBeCloseTo(2 * 1.25); // two ore each
    expect(WORK_FOR.metalRune1!.worth).toBeGreaterThan(WORK_FOR.metalEssence1!.worth);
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

  it('takes half of made goods as well once they are full', () => {
    const cap = game.caps().plank1;
    game.amounts.update((all) => ({ ...all, log1: 0, plank1: cap }));
    game.bringHalf(wood);
    expect(game.amounts().plank1).toBe(cap / 2);
    expect(works.levels().wood).toBe(1); // 200 planks are worth 500 logs, and the first level takes 300
    expect(works.done().wood).toBe(200);
  });

  it('can take half of just one thing', () => {
    game.amounts.update((all) => ({ ...all, log1: 101, plank1: 40, shards: 9, mana: 500 }));
    game.sendToValley('plank1');
    expect(game.amounts()).toMatchObject({ log1: 101, plank1: 20 });
    expect(works.done().wood).toBe(50);
    game.sendToValley('shards');
    game.sendToValley('mana');
    expect(game.amounts().shards).toBe(9);
    expect(game.amounts().mana).toBe(500);
  });

  it('celebrates every fifth level with something that people notice, and some mana', () => {
    own('wisp', 1);
    const mana = game.amounts().mana;
    const celebrated = vi.spyOn(game, 'celebrate');
    game.amounts.update((all) => ({ ...all, log1: 2_500 * 2 }));
    game.bringHalf(wood); // not enough for five levels
    expect(works.levels().wood).toBeLessThan(5);
    expect(celebrated).not.toHaveBeenCalledWith('work.wood', expect.anything(), expect.anything());
    game.amounts.update((all) => ({ ...all, log1: 5_000 * 2 }));
    game.bringHalf(wood);
    expect(works.levels().wood).toBeGreaterThanOrEqual(5);
    expect(celebrated).toHaveBeenCalledWith(
      'work.wood',
      expect.anything(),
      expect.stringContaining(wood.marks[0]),
    );
    expect(game.amounts().mana).toBeGreaterThan(mana);
  });

  describe('the carts', () => {
    const cap = () => game.caps().plant1;
    const fill = (id: ResourceId) =>
      game.amounts.update((all) => ({ ...all, [id]: game.caps()[id] }));

    it('come after the first gift, and then with seals', () => {
      fill('plant1');
      game.toggleTask(game.tasks[0]);
      wait(60);
      expect(works.carts()).toEqual([]);
      game.sendToValley('plant1');
      expect(game.cartPlaces()).toBe(1);
      TestBed.inject(PrestigeService).seals.set(3);
      expect(game.cartPlaces()).toBe(2);
      TestBed.inject(PrestigeService).seals.set(6);
      expect(game.cartPlaces()).toBe(3);
    });

    it('take a quarter of what the player is making once it’s full, and come back after an hour', () => {
      works.hasGiven.set(true);
      fill('plant1');
      fill('log1');
      wait(1);
      expect(works.carts()).toEqual([]); // nobody is making anything
      game.toggleTask(game.tasks[0]);
      wait(0.2);
      expect(works.carts().length).toBe(1);
      expect(game.amounts().plant1).toBe(cap() * 0.75);
      expect(game.amounts().log1).toBe(game.caps().log1);
      fill('plant1');
      wait(3_500);
      expect(game.amounts().plant1).toBe(cap());
      wait(120);
      expect(game.amounts().plant1).toBeLessThan(cap());
    });

    it('stay away from a work that the player has closed', () => {
      works.hasGiven.set(true);
      works.toggleCarts('plants');
      game.toggleTask(game.tasks[0]);
      fill('plant1');
      wait(5);
      expect(works.carts()).toEqual([]);
      works.toggleCarts('plants');
      wait(5);
      expect(works.carts().length).toBe(1);
    });

    it('leave more in the store than a quest ever asks for', () => {
      expect(1 - CART_SHARE).toBeGreaterThan(MOST_OF_STORE);
    });

    it('are in the save, and survive a damaged one', () => {
      works.hasGiven.set(true);
      works.sendCart();
      works.toggleCarts('wood');
      const saved = works.save();
      works.load(null);
      expect([works.hasGiven(), works.carts(), works.closed()]).toEqual([false, [], []]);
      works.load(saved);
      expect(works.save()).toEqual(saved);
      works.load({
        ...saved,
        carts: [NaN, -4, 1e9, 'x', 5, 6, 7] as never,
        closed: ['x'] as never,
      });
      expect(works.carts()).toEqual([3_600, 5, 6]);
      expect(works.closed()).toEqual([]);
    });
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
        const raw = listAmounts(baseCost).filter(({ id }) => WORK_FOR[id]?.isRaw);
        expect(raw.length).toBe(tier < 3 ? 0 : 1);
        if (raw.length) expect(Number(raw[0].id.match(/\d+$/)![0])).toBeLessThan(tier);
      }
    }
  });

  it('should bring the carts home after the work has stopped for the night', () => {
    const game = TestBed.inject(GameService);
    const works = TestBed.inject(WorksService);
    works.hasGiven.set(true);
    // Longer than the working hours, so this only comes home if the time after them counts too.
    works.carts.set([20 * 3_600]);
    vi.setSystemTime(Date.now() + 15 * 3_600_000);
    vi.advanceTimersByTime(200);
    while (game.catchUp()) vi.advanceTimersByTime(200);
    expect(works.carts().length).toBe(1);
    expect(works.carts()[0]).toBeLessThan(5 * 3_600 + 1);
    vi.setSystemTime(Date.now() + 15 * 3_600_000);
    vi.advanceTimersByTime(200);
    while (game.catchUp()) vi.advanceTimersByTime(200);
    expect(works.carts()).toEqual([]);
  });
});

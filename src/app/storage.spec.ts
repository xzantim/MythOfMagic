import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  Amounts,
  ENCHANTMENTS,
  ITEMS,
  RESEARCH,
  RESOURCES,
  ResourceId,
  SkillId,
  TASKS,
  UPGRADES,
  listAmounts,
  xpForLevel,
} from './game.data';
import { GameService } from './game.service';
import { UNLOCKS } from './index.data';
import { PerkService } from './perk.service';
import { PrestigeService } from './prestige.service';
import { SAVE_KEY } from './save.service';
import { STORES, StoreId, WARD_SECONDS, storePrice, storeSpace } from './storage.data';
import { StorageService } from './storage.service';
import { SpellCaster } from './spell-caster.service';
import { SPELLS } from './spells.data';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { WakingService } from './waking.service';
import { WispService } from './wisp.service';

/** How long a slow test may take. The usual 5 seconds can be too short on a busy computer. */
const SLOW_TEST_MS = 60_000;

describe('Storage', () => {
  let game: GameService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    game = TestBed.inject(GameService);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const storage = () => TestBed.inject(StorageService);
  const totals = () => TestBed.inject(TotalsService).totals();
  const store = (id: StoreId) => STORES.find((each) => each.id === id)!;
  const task = (id: string) => TASKS.find((each) => each.id === id)!;
  const give = (amounts: Amounts) => game.amounts.update((have) => ({ ...have, ...amounts }));
  const reach = (level: number) =>
    game.xp.set(
      Object.fromEntries(game.skills.map(({ id }) => [id, xpForLevel(level)])) as Record<
        SkillId,
        number
      >,
    );

  function reopenAfter(seconds: number): void {
    game.save();
    TestBed.resetTestingModule();
    vi.advanceTimersByTime(seconds * 1_000);
    game = TestBed.inject(GameService);
  }

  it('should have a cap for every resource', () => {
    for (const { id } of RESOURCES) expect(game.caps()[id]).toBeGreaterThanOrEqual(100);
  });

  it('should stop at the cap, but still count what was made and teach the skill', () => {
    game.owned.update((owned) => ({ ...owned, wisp: 10 }));
    give({ mana: 990, plant1: 399 });
    game.toggleTask(task('gather.plant1'));
    vi.advanceTimersByTime(60_500);
    expect(game.amounts().mana).toBe(1_000);
    expect(game.amounts().plant1).toBe(400);
    expect(game.isFull('plant1')).toBe(true);
    expect(totals().mana).toBeGreaterThan(290);
    expect(totals().gathered).toBe(6);
    expect(game.xp().foraging).toBeGreaterThanOrEqual(60);
    expect(game.activeTaskId()).toBe('gather.plant1');
  });

  it(
    'should keep what is over the cap until the player spends it',
    () => {
      game.owned.update((owned) => ({ ...owned, wisp: 10, garden1: 5 }));
      give({ mana: 50_000, plant1: 9_000 });
      vi.advanceTimersByTime(60_000);
      expect(game.amounts()).toMatchObject({ mana: 50_000, plant1: 9_000 });
      game.buy(UPGRADES[0]);
      const left = game.amounts().mana;
      vi.advanceTimersByTime(60_000);
      expect(left).toBeLessThan(50_000);
      expect(game.amounts().mana).toBe(left);
    },
    SLOW_TEST_MS,
  );

  it('should not let what the player is given go over the cap', () => {
    give({ mana: 990, plant1: 395 });
    expect(game.roomNote({ mana: 10 })).toBe('');
    expect(game.roomNote({ mana: 25 })).toBe(' (no room for 15 Mana)');
    expect(game.receive({ mana: 25, plant1: 5, shards: 1e6 })).toEqual({
      mana: 10,
      plant1: 5,
      shards: 1e6,
    });
    expect(game.amounts()).toMatchObject({ mana: 1_000, plant1: 400, shards: 1e6 });
    expect(game.roomNote({ mana: 25 })).toBe(' (no room for any of it)');
    expect(totals().mana).toBe(25); // the quests and the story count all of it
  });

  it('should let a wisp bring something that fits', () => {
    const catchWisp = () => {
      TestBed.inject(WispService).call();
      return game.catchWisp();
    };
    give({ mana: 1_000 });
    expect(catchWisp()).toMatch(/^\+\d+ Herbs$/);
    expect(game.amounts().mana).toBe(1_000);
    give({ plant1: 400 });
    expect(catchWisp()).toBe('+25 Mana (no room for any of it)');
    expect(game.amounts()).toMatchObject({ mana: 1_000, plant1: 400 });
  });

  it('should not waste runes on a spell that brings what is full', () => {
    const caster = TestBed.inject(SpellCaster);
    const overflow = SPELLS.find(({ id }) => id === 'overflow')!;
    expect(caster.isBlocked(overflow)).toBe(false);
    give({ mana: 1_000 });
    expect(caster.isBlocked(overflow)).toBe(true);
  });

  it('should not go over the cap while the game is closed', () => {
    game.owned.update((owned) => ({ ...owned, wisp: 50, garden1: 5 }));
    give({ mana: 900, plant1: 390 });
    game.toggleTask(task('gather.plant1'));
    for (let visit = 0; visit < 3; visit++) {
      reopenAfter(8 * 3_600);
      // Mastery of the herbs makes more room for them.
      expect(game.amounts()).toMatchObject({ mana: 1_000, plant1: game.caps().plant1 });
    }
    give({ mana: 2_641 }); // more than fits, such as after a ward
    reopenAfter(8 * 3_600);
    expect(game.amounts().mana).toBe(2_641);
  });

  it('should let a task use what the buildings make while the game is closed', () => {
    reach(5);
    game.owned.update((owned) => ({ ...owned, garden1: 40 })); // 2 herbs a second
    give({ plant1: 400, mana: 1_000 });
    game.toggleTask(task('refine.plant1'));
    const xp = game.xp().refining;
    reopenAfter(3_600);
    expect(game.xp().refining - xp).toBeGreaterThan(500 * 6); // far more loops than 400 herbs allow
    expect(game.amounts().plant1).toBeLessThanOrEqual(game.caps().plant1);
    expect(game.amounts().plantEssence1).toBeLessThanOrEqual(game.caps().plantEssence1);
  });

  it('should not let a queued task use more than the task before it could store', () => {
    game.toggleTask(task('gather.plant1'));
    game.toggleTask(task('gather.plant1'));
    game.addToQueue(task('gather.plant1'), 1_000);
    game.addToQueue(task('refine.plant1'), null);
    reopenAfter(40_000);
    // 400 herbs, and the failed loops use them as well.
    expect(game.xp().refining).toBeLessThan(200 * 12 * 1.5);
    expect(game.activeTask()).toBeNull();
  });

  it('should not waste herbs on mana that does not fit', () => {
    give({ plant1: 400, mana: 988 });
    game.do(game.actions[0], Infinity);
    expect(game.amounts()).toMatchObject({ mana: 1_000, plant1: 397 });
    game.do(game.actions[0]);
    expect(game.amounts().plant1).toBe(397);
  });

  it('should make a store bigger for something that it holds', () => {
    give({ mana: 300, plank1: 40 });
    game.expand(store('mana'));
    game.expand(store('wood'));
    expect(game.amounts()).toMatchObject({ mana: 0, plank1: 0 });
    expect(game.caps()).toMatchObject({ mana: 5_000, log1: 640, plank1: 640, ore1: 400 });
    game.expand(store('metals')); // nothing to pay with
    expect(game.caps().ore1).toBe(400);
  });

  it('should hold more with research, an enchantment, the perk and mastery', () => {
    game.ranks.update((ranks) => ({ ...ranks, storekeeping: 2 }));
    expect(game.caps().log1).toBe(480);
    game.crafted.set(['staff1']);
    game.equipped.update((equipped) => ({ ...equipped, hand: 'staff1' }));
    game.enchanted.set({ staff1: { id: 'holding', level: 3 } });
    expect(game.caps().log1).toBe(600);
    TestBed.inject(PerkService).learned.set(['fullShelves']);
    expect(game.caps().log1).toBe(900);
  });

  it('should hold twice as much under a ward, and take nothing away when it ends', () => {
    give({ woodEssence1: 40 });
    game.wardStores();
    game.wardStores();
    game.wardStores();
    game.wardStores(); // a day is the most
    expect(game.amounts().woodEssence1).toBe(10);
    expect(game.caps().mana).toBe(2_000);
    game.owned.update((owned) => ({ ...owned, wisp: 10 }));
    reopenAfter(3 * WARD_SECONDS + 60);
    expect(storage().wardSeconds()).toBe(0);
    expect(game.caps().mana).toBe(1_000);
    expect(game.amounts().mana).toBe(2_000);
  });

  it('should start again after a rewrite, apart from the foundations', () => {
    const prestige = TestBed.inject(PrestigeService);
    storage().raiseTo({ mana: 9, plants: 5, wood: 5, metals: 5, rare: 5 });
    reach(55);
    TestBed.inject(TotalsService).totals.update((all) => ({
      ...all,
      gathered: 1e9,
      processed: 1e9,
      refined: 1e9,
      brewed: 1e9,
      carved: 1e9,
      dug: 1e6,
      bought: 1e9,
      mana: 1e12,
      crafted: 1e6,
      enchanted: 1e6,
      improved: 1e6,
      researched: 1e6,
    }));
    TestBed.inject(WakingService).drawn.set(2); // the story needs these too
    prestige.foliosEarned.set(8);
    game.unlock(UNLOCKS.find(({ id }) => id === 'foundations')!);
    game.rewrite();
    expect(prestige.rewrites()).toBe(1);
    expect(storage().levels()).toEqual({ mana: 2, plants: 2, wood: 2, metals: 2, rare: 2 });
  });

  it('should give an older save stores that suit it, and take nothing away', () => {
    reach(60);
    game.owned.update((owned) => ({ ...owned, phoenixNest: 10, tower5: 12, camp5: 8 }));
    give({ mana: 5e12, log1: 80_000, amber: 3_000 });
    game.save();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    delete saved.storage;
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    expect(game.amounts()).toMatchObject({ mana: 5e12, log1: 80_000, amber: 3_000 });
    expect(storage().levels().wood).toBeGreaterThanOrEqual(6);
    for (const id of ['phoenixNest', 'tower5', 'camp5']) {
      const cost = game.cost(UPGRADES.find((each) => each.id === id)!);
      for (const { id, amount } of listAmounts(cost)) {
        expect(game.caps()[id]).toBeGreaterThanOrEqual(amount);
      }
    }
  });

  it('should ignore damaged storage in a save', () => {
    storage().load({ levels: { mana: -4, wood: 1e300, plants: 'x' } as never, wardSeconds: NaN });
    expect(storage().levels()).toMatchObject({ mana: 0, plants: 0, metals: 0 });
    expect(Number.isFinite(game.caps().log1)).toBe(true);
    expect(storage().wardSeconds()).toBe(0);
  });

  // The two tests below are what keeps a player from ever getting stuck.
  it('should always be able to hold the price of more space, at every level of skill', () => {
    for (const level of [1, 5, 30, 60, 89]) {
      reach(level);
      for (let size = 0; size <= 40; size++) {
        storage().levels.set({ mana: size, plants: size, wood: size, metals: size, rare: size });
        for (const each of STORES) {
          for (const { id, amount } of listAmounts(game.storeCost(each))) {
            expect(amount).toBeLessThanOrEqual(game.caps()[id]);
            // What it asks for is something that the player can make now.
            const maker = TASKS.find(({ produces }) => produces === id);
            if (maker) {
              expect(game.isUnlocked(maker)).toBe(true);
              const source = Object.keys(maker.cost!)[0];
              expect(game.isUnlocked(TASKS.find(({ produces }) => produces === source)!)).toBe(
                true,
              );
            }
          }
          expect(storeSpace(each, size + 1)).toBeGreaterThan(storeSpace(each, size));
          expect(storePrice(each, size)).toBeLessThan(storeSpace(each, size));
        }
      }
    }
  });

  it('should fit the price of everything new without any more space for materials', () => {
    const costs: Amounts[] = [
      ...UPGRADES.map(({ baseCost }) => baseCost),
      ...RESEARCH.flatMap(({ costs }) => costs),
      ...ITEMS.map(({ cost }) => cost),
      ...ENCHANTMENTS.flatMap(({ costs }) => costs),
      ...TASKS.map(({ cost }) => cost ?? {}),
      game.wardCost(),
    ];
    for (const { id, amount } of costs.flatMap(listAmounts)) {
      if (id !== 'mana') expect(amount).toBeLessThanOrEqual(game.caps()[id as ResourceId]);
    }
  });
});

import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { ArchaeologyService } from './archaeology.service';
import { RESOURCES, SKILLS, nameFor, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { FIRST_MOMENT_SECONDS, MOMENTS } from './moments.data';
import { MomentService } from './moment.service';
import { PrestigeService } from './prestige.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

/** How long a slow test may take. The usual 5 seconds can be too short on a busy computer. */
const SLOW_TEST_MS = 60_000;

describe('Shortcuts, moments and drawing', () => {
  let game: GameService;
  const start = () => {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
  };
  const task = (id: string) => game.tasks.find((each) => each.id === id)!;
  const item = (id: string) => game.items.find((each) => each.id === id)!;
  const giveEverything = (amount: number) =>
    game.amounts.set(
      Object.fromEntries(RESOURCES.map(({ id }) => [id, amount])) as ReturnType<
        typeof game.amounts
      >,
    );
  const reachLevel = (level: number) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(level)])) as ReturnType<
        typeof game.xp
      >,
    );

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    start();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should name one of something and several of it', () => {
    expect(nameFor('Pine logs', 1)).toBe('Pine log');
    expect(nameFor('Pine logs', 2)).toBe('Pine logs');
    expect(nameFor('Dewberries', 1)).toBe('Dewberry');
    expect(nameFor('Moonmoss', 1)).toBe('Moonmoss');
    expect(nameFor('Fey dew', 1)).toBe('Fey dew');
  });

  it('should offer the shortcuts only to a player who knows the game', () => {
    expect(game.knowsShortcuts()).toBe(false);
    TestBed.inject(PrestigeService).rewrites.set(1);
    expect(game.knowsShortcuts()).toBe(true);
  });

  it('should buy, learn, make, improve and strengthen as much as the player can pay for', () => {
    giveEverything(5_000);
    game.buyAll(game.upgrades);
    expect(game.owned().wisp).toBeGreaterThan(5);
    expect(game.upgrades.every((upgrade) => !game.canAfford(game.cost(upgrade)))).toBe(true);

    giveEverything(100_000);
    game.learnAll();
    expect(game.ranks().herbLore).toBeGreaterThan(1);
    expect(game.learnable()).toEqual([]);

    giveEverything(5_000);
    game.craftAll();
    expect(game.isCrafted(item('staff2'))).toBe(true);
    // Each better one has taken the place of the one before.
    expect(game.isEquipped(item('staff1'))).toBe(false);

    giveEverything(5_000);
    game.improveAll();
    expect(game.improvable()).toEqual([]);

    giveEverything(5_000);
    const worn = game.items.find((each) => each.slot === 'hand' && game.isEquipped(each))!;
    game.enchant(worn, game.enchantments[0]);
    game.raiseAll();
    expect(game.enchanted()[worn.id]!.level).toBeGreaterThan(1);
    expect(game.amounts().mana).toBeGreaterThanOrEqual(0);
  });

  it('should empower everything that is ready', () => {
    game.owned.update((all) => ({ ...all, wisp: 25, lantern: 10, runeCircle: 9 }));
    giveEverything(1e6);
    game.empowerAll(game.upgrades);
    expect(game.empowered()).toMatchObject({ wisp: 2, lantern: 1, runeCircle: 0 });
  });

  it('should let the player skip the tiers that they know from an earlier telling, but not for rings', () => {
    giveEverything(1e15);
    const next = (line: string) => game.nextItems().find((each) => each.line === line)!.tier;
    expect(next('staff')).toBe(1);
    TestBed.inject(PrestigeService).seals.set(1); // every skill was at 41, which is tier 6
    expect(next('staff')).toBe(6);
    expect(next('ring')).toBe(1);
    giveEverything(0);
    expect(next('staff')).toBe(1);
  });

  it('should keep an enchanted item on when a new one is made', () => {
    giveEverything(1e9);
    game.craft(item('staff1'));
    game.enchant(item('staff1'), game.enchantments[0]);
    game.craft(item('staff2'));
    expect(game.isEquipped(item('staff1'))).toBe(true);
  });

  it('should do a queued task until its store is full, and then go on', () => {
    const cap = game.caps().plant1;
    game.amounts.update((amounts) => ({ ...amounts, plant1: cap - 3 }));
    game.addToQueue(task('gather.plant1'), null, true);
    game.addToQueue(task('gather.log1'), null);
    expect(game.untilFull()).toBe(true);
    vi.advanceTimersByTime(20_500);
    expect(game.activeTaskId()).toBe('gather.plant1');
    vi.advanceTimersByTime(20_000);
    expect(game.amounts().plant1).toBe(cap);
    expect(game.activeTaskId()).toBe('gather.log1');
  });

  it('should not hang when a repeating queue has only full stores', () => {
    game.amounts.update((amounts) => ({ ...amounts, plant1: game.caps().plant1 }));
    game.repeatQueue.set(true);
    game.addToQueue(task('gather.plant1'), null, true);
    vi.advanceTimersByTime(1_000);
    expect(game.activeTask()).toBeNull();
    expect(game.queue()).toHaveLength(1);
    game.amounts.update((amounts) => ({ ...amounts, plant1: 0 }));
    vi.advanceTimersByTime(1_000);
    expect(game.activeTaskId()).toBe('gather.plant1');
  });

  it('should have two moments or more for each skill, with bad luck wherever luck counts', () => {
    for (const { id } of SKILLS) {
      expect(MOMENTS.filter(({ skill }) => skill === id).length).toBeGreaterThan(1);
    }
    for (const { choices } of MOMENTS) {
      for (const { reward, badLuck } of choices) expect(!!badLuck).toBe(reward === 'luck');
    }
  });

  it('should bring a moment while the player works, and keep it until they choose', () => {
    const moments = TestBed.inject(MomentService);
    vi.advanceTimersByTime(FIRST_MOMENT_SECONDS * 1_000);
    expect(moments.waiting()).toBeNull(); // nothing happens to someone who does nothing

    game.toggleTask(task('gather.plant1'));
    vi.advanceTimersByTime(FIRST_MOMENT_SECONDS * 1_000 + 500);
    expect(moments.waiting()?.skill).toBe('foraging');
    game.save();
    start();
    const again = TestBed.inject(MomentService);
    expect(again.waiting()?.id).toBe('hare');

    const { foraging } = game.xp();
    const result = game.chooseMoment(0);
    expect(result?.gained).toContain('Foraging XP');
    expect(game.xp().foraging).toBeGreaterThan(foraging);
    expect(again.waiting()).toBeNull();
    expect(game.chooseMoment(0)).toBeNull();
  });

  it('should give every kind of reward, also at the top level', () => {
    TestBed.inject(PrestigeService).seals.set(7);
    reachLevel(200);
    const moments = TestBed.inject(MomentService);
    for (const moment of MOMENTS) {
      for (const index of [0, 1]) {
        moments.load({ waiting: moment.id });
        const leads = TestBed.inject(ArchaeologyService).leads();
        const { gained } = game.chooseMoment(index)!;
        expect(gained).toBeTruthy();
        expect(gained).not.toMatch(/NaN|Infinity|undefined/);
        // With all the seals, a player gets what both choices give.
        const found = moment.choices.filter(({ reward }) => reward === 'lead').length;
        expect(TestBed.inject(ArchaeologyService).leads()).toBe(leads + found);
      }
    }
    // Without the sixth seal, only what the player chose counts.
    TestBed.inject(PrestigeService).seals.set(5);
    vi.mocked(Math.random).mockReturnValue(0.9);
    moments.load({ waiting: 'creak' });
    expect(game.chooseMoment(1)).toMatchObject({ gained: null });
  });

  it('should have no moments once the player turns them off', () => {
    TestBed.inject(ViewState).moments.set('off');
    game.toggleTask(task('gather.plant1'));
    vi.advanceTimersByTime(FIRST_MOMENT_SECONDS * 2_000);
    expect(TestBed.inject(MomentService).waiting()).toBeNull();
  });

  it(
    'should draw a circle by itself for whoever asks, and pay only at the end',
    async () => {
      const fixture = TestBed.createComponent(App);
      const waking = TestBed.inject(WakingService);
      reachLevel(15);
      giveEverything(1e6);
      waking.drawing.set(true);
      fixture.detectChanges();
      const page = fixture.nativeElement as HTMLElement;
      const button = (text: string) =>
        [...page.querySelectorAll<HTMLButtonElement>('app-circle-drawing button')].find((each) =>
          each.textContent?.includes(text),
        )!;
      await vi.waitUntil(() => button('Let your hand do it'), 10_000);
      button('Let your hand do it').click();
      vi.advanceTimersByTime(1_500);
      expect(waking.drawn()).toBe(0);
      vi.advanceTimersByTime(2_000);
      expect(waking.drawn()).toBe(1);
      fixture.detectChanges();
      expect(page.querySelector('app-circle-drawing')?.textContent).toContain('+2% task speed');
      button('Step out').click();
      fixture.detectChanges();
      expect(waking.drawing()).toBe(false);
    },
    SLOW_TEST_MS,
  );
});

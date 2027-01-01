import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { formatAmount } from './amount.pipe';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { FeedbackService } from './feedback.service';
import { RESOURCES, SKILLS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { StorageService } from './storage.service';
import { MORNING } from './test-time';
import { formatTime } from './time.pipe';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';
import { PLACES } from './wayfaring.data';

/** How long a slow test may take. The usual 5 seconds can be too short on a busy computer. */
const SLOW_TEST_MS = 60_000;

describe('Small things that make the game nicer', () => {
  let game: GameService;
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
  /** Does something as if the player had tapped a button for it. */
  const tap = (work: () => void) => {
    const button = document.body.appendChild(document.createElement('button'));
    button.addEventListener('click', work);
    button.click();
    button.remove();
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should count the same news on one line of the log', () => {
    game.addLog('A rare find: 1 Amber!');
    game.addLog('Something else.');
    game.addLog('A rare find: 1 Amber!');
    game.addLog('A rare find: 1 Amber!');
    expect(game.log().slice(0, 2)).toEqual(['A rare find: 1 Amber!', 'Something else.']);
    expect(game.logEntries()[0].count).toBe(3);
    expect(game.logEntries()[1].count).toBe(1);

    // After other news it is worth a line of its own again.
    for (const text of ['One.', 'Two.', 'Three.']) game.addLog(text);
    game.addLog('A rare find: 1 Amber!');
    expect(game.logEntries()[0].count).toBe(1);
  });

  it('should tell about a tap that does many things in one line and one small note', () => {
    const feedback = TestBed.inject(FeedbackService);
    giveEverything(5_000);
    const lines = game.log().length;
    tap(() => game.buyAll(game.upgrades));
    expect(game.log().length).toBe(lines + 1);
    expect(game.log()[0]).toContain('× Wisp');
    const note = feedback.notes().at(-1)!;
    expect(note.gained.length + note.more).toBe(
      game.upgrades.filter(({ id }) => game.owned()[id] > 0).length,
    );
    expect(note.gained.length).toBeLessThanOrEqual(3);
    // Everything that they cost, as one sum.
    expect(note.used).toHaveLength(1);
    expect(note.used[0]).toContain(formatAmount(5_000 - game.amounts().mana));

    giveEverything(1e6);
    tap(() => game.craftAll());
    expect(game.log()[1]).toMatch(/^Crafted: .+, .+\.$/);
    expect(game.log()[0]).toMatch(/^Equipped: /);

    giveEverything(5_000);
    const before = game.log().length;
    tap(() => game.improveAll());
    expect(game.log().length).toBe(before + 1);
    expect(game.log()[0]).toMatch(/^Improved: .+ \+\d+, /);

    const worn = item(game.equipped().hand!);
    giveEverything(5_000);
    game.enchant(worn, game.enchantments[0]);
    tap(() => game.raiseAll());
    expect(game.log()[0]).toBe(`Enchanted: ${worn.name} with ${game.enchantmentName(worn)}.`);

    game.owned.update((all) => ({ ...all, wisp: 25, lantern: 10 }));
    giveEverything(1e6);
    tap(() => game.empowerAll(game.upgrades));
    expect(game.log()[0]).toMatch(/^Empowered: Wisp ×4, .+ ×2\.$/);
    expect(feedback.notes().at(-1)!.gained).toContain('Wisp ×4');
  });

  it('should not say a word about a tap that could not do anything', () => {
    const lines = game.log().length;
    giveEverything(0);
    tap(() => {
      game.buyAll(game.upgrades);
      game.empowerAll(game.upgrades);
      game.learnAll();
      game.craftAll();
      game.improveAll();
      game.raiseAll();
      TestBed.inject(PrestigeService).raiseLowest();
    });
    expect(game.log().length).toBe(lines);
    expect(TestBed.inject(FeedbackService).notes()).toEqual([]);
  });

  it(
    'should not close a circle once something else has used up what it costs',
    async () => {
      const fixture = TestBed.createComponent(App);
      const waking = TestBed.inject(WakingService);
      const page = fixture.nativeElement as HTMLElement;
      const drawing = () => page.querySelector('app-circle-drawing')!;
      const byItself = () =>
        [...drawing().querySelectorAll('button')].find((each) =>
          each.textContent.includes('Let your hand do it'),
        )!;
      reachLevel(15);
      giveEverything(1e6);
      waking.drawing.set(true);
      fixture.detectChanges();
      await vi.waitUntil(() => drawing(), 10_000);
      byItself().click();
      vi.advanceTimersByTime(1_500);
      giveEverything(0);
      vi.advanceTimersByTime(2_500);
      fixture.detectChanges();
      expect(waking.drawn()).toBe(0);
      expect(drawing().textContent).toContain('used up what this circle needs');
      expect(drawing().textContent).not.toContain('Step out of the circle');

      // They can start again once they have enough.
      waking.drawing.set(false);
      fixture.detectChanges();
      giveEverything(1e6);
      waking.drawing.set(true);
      fixture.detectChanges();
      byItself().click();
      vi.advanceTimersByTime(4_000);
      expect(waking.drawn()).toBe(1);
    },
    SLOW_TEST_MS,
  );

  it('should go back to the chapters when the area on the Story tab is gone', () => {
    const view = TestBed.inject(ViewState);
    const prestige = TestBed.inject(PrestigeService);
    prestige.rewrites.set(1);
    view.activeTab.set('Story');
    view.storyArea.set('studies');
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(view.storyArea()).toBe('studies');
    prestige.rewrites.set(0);
    fixture.detectChanges();
    expect(view.storyArea()).toBe('chapters');
  });

  it('should help an Explorer until the familiars on trips are home, also while away', () => {
    /** The materials from some hours away, with a familiar on a trip of two hours or with nobody on the road. */
    const gatheredAfter = (hours: number, isTravelling: boolean): number => {
      localStorage.clear();
      TestBed.resetTestingModule();
      game = TestBed.inject(GameService);
      reachLevel(60);
      TestBed.inject(PrestigeService).path.set('explorer');
      TestBed.inject(FamiliarService).found.set(['hedgehog']); // it helps with gathering
      TestBed.inject(FamiliarService).learn('hedgehog', 1e7);
      if (isTravelling) game.sendOnTrip(FAMILIARS[0], PLACES[0], 2);
      game.toggleTask(task('gather.plant1'));
      TestBed.inject(StorageService).raise('plants', 30);
      vi.setSystemTime(Date.now() + hours * 3_600_000);
      vi.advanceTimersByTime(100);
      return TestBed.inject(TotalsService).totals().gathered;
    };
    const extra = (hours: number) => gatheredAfter(hours, true) - gatheredAfter(hours, false);
    expect(extra(1)).toBeGreaterThan(10);
    // The familiar is home before the player, so the second half brings nothing more.
    expect(extra(8) / extra(4)).toBeCloseTo(1, 1);
  });

  it('should show a material as soon as the player can get it', () => {
    const shown = () => RESOURCES.filter((each) => game.isShown(each)).length;
    const plant = RESOURCES.find(({ id }) => id === 'plant2')!;
    expect(game.isShown(plant)).toBe(false);
    const before = shown();
    reachLevel(20);
    expect(game.isShown(plant)).toBe(true);
    expect(shown()).toBeGreaterThan(before);
    reachLevel(1);
    expect(shown()).toBe(before);
  });

  it('should not work out the equipment again when nothing changes', () => {
    const prestige = TestBed.inject(PrestigeService);
    giveEverything(1e6);
    reachLevel(20);
    game.craft(item('staff1'));
    game.craft(item('tools1'));
    expect(prestige.autoEquip()).toBe(true);
    game.toggleTask(task('gather.plant1'));
    const { equipped, rings } = game;
    const [worn, onFingers] = [equipped(), rings()];
    game.toggleTask(task('gather.log1'));
    expect(equipped()).toBe(worn);
    expect(rings()).toBe(onFingers);
  });

  it('should write short and long times and amounts in words', () => {
    expect(formatTime(30)).toBe('less than a minute');
    expect(formatTime(60)).toBe('1m');
    expect(formatTime(47 * 3_600 + 300)).toBe('47h 5m');
    expect(formatTime(76 * 3_600)).toBe('3d 4h');
    expect(formatAmount(2.5e24)).toBe('2.50Sp');
    expect(formatAmount(2.5e30, 'round')).toBe('2.5No');
  });
});

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FIRST_TOOL_WAIT, FIRST_UPKEEP, LEAST_UPKEEP, canAnimate } from './animation.data';
import { AnimatedTool, AnimationService } from './animation.service';
import { ArchaeologyService } from './archaeology.service';
import { AWAY_SPEED } from './away.data';
import { DEEDS, isForTools, isNewer, isOnStair } from './deeds.data';
import { FamiliarService } from './familiar.service';
import { ResourceId, TASKS, TaskId, UPGRADES, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { InterludeService } from './interlude.service';
import { LoreService } from './lore.service';
import { MasteryService } from './mastery.service';
import { PerkService } from './perk.service';
import { PrestigeService } from './prestige.service';
import { QuestService } from './quest.service';
import { ReadinessService } from './readiness.service';
import { SAVE_KEY } from './save.service';
import { SHAPINGS, shapingFactor } from './shaping.data';
import { ShapingService } from './shaping.service';
import { STORES } from './storage.data';
import { StorageService } from './storage.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TitleService } from './title.service';
import { TOOLS_TITLE } from './titles.data';
import { TotalsService } from './totals.service';

describe('The animated tools', () => {
  let game: GameService;
  let animation: AnimationService;

  const start = () => {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    animation = TestBed.inject(AnimationService);
  };
  const task = (id: TaskId) => TASKS.find((each) => each.id === id)!;
  const saw = task('process.log1');
  const smelt = task('process.ore1');
  /** Opens the tools, as the scene does. */
  const open = () =>
    TestBed.inject(InterludeService).load({ shown: [{ id: 'tools', chapter: 4 }], read: 1 });
  const give = (amounts: Partial<Record<ResourceId, number>>) =>
    game.amounts.update((all) => ({ ...all, ...amounts }));
  /** Enough stores and mana that nothing gets in the way. */
  const settle = (wisps = 200) => {
    open();
    game.owned.update((all) => ({ ...all, wisp: wisps }));
    TestBed.inject(StorageService).raiseTo(
      Object.fromEntries(STORES.map(({ id }) => [id, 40])) as never,
    );
  };
  const tool = (at = 0): AnimatedTool => animation.tools()[at];
  const total = () => TestBed.inject(TotalsService).totals();
  const save = () => JSON.parse(localStorage.getItem(SAVE_KEY)!);

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Plays on with the page open. */
  const play = (seconds: number) => vi.advanceTimersByTime(seconds * 1_000);
  /** Saves, waits with the game closed, and opens it again. */
  const closeFor = (seconds: number) => {
    game.save();
    const text = localStorage.getItem(SAVE_KEY)!;
    TestBed.resetTestingModule();
    localStorage.setItem(SAVE_KEY, text);
    vi.setSystemTime(Date.now() + seconds * 1_000);
    start();
    play(1); // a long time away takes a few ticks
  };
  const setLevel = (level: number) =>
    game.xp.update((xp) => ({ ...xp, processing: xpForLevel(level) }));

  describe('what they may do', () => {
    it('should only be cloth, planks and bars', () => {
      settle();
      for (const each of TASKS) expect(canAnimate(each), each.id).toBe(/^process\./.test(each.id));
      for (const id of ['refine.log1', 'brew.plant1', 'carve.plant1', 'gather.log1'] as const) {
        game.toggleTool(task(id));
      }
      expect(animation.tools()).toEqual([]);
      game.toggleTool(saw);
      game.giveTool(tool(), task('refine.log1'));
      expect(tool().task).toBe(saw);
      animation.change(tool().id, { task: task('gather.log1') });
      expect(tool().task).toBe(saw);
    });

    it('should not start before the player knows how, or without the level', () => {
      game.toggleTool(saw);
      expect(animation.tools()).toEqual([]);
      settle();
      game.toggleTool(task('process.log5'));
      expect(animation.tools()).toEqual([]);
    });
  });

  describe('their work', () => {
    it('should be half of what the player does in the same time', () => {
      settle();
      setLevel(30); // nothing fails
      give({ mana: 5_000, log1: 5_000 });
      game.toggleTool(saw);
      play(600);
      const made = game.amounts().plank1;
      game.removeTool(tool());
      game.toggleTask(saw);
      const alone = game.rate('plank1');
      game.toggleTool(saw); // now both are at it
      expect(game.rate('plank1')).toBeCloseTo(alone * 1.5);
      game.removeTool(tool());
      const before = game.amounts().plank1;
      play(600);
      expect(made / (game.amounts().plank1 - before)).toBeCloseTo(0.5, 1);
    });

    it('should teach the player nothing, but count as goods', () => {
      settle();
      give({ mana: 5_000, log1: 5_000 });
      const quests = vi.spyOn(TestBed.inject(QuestService), 'count');
      const xp = game.xp();
      const travel = vi.spyOn(TestBed.inject(FamiliarService), 'travel');
      const search = vi.spyOn(TestBed.inject(FamiliarService), 'search');
      game.toggleTool(saw);
      play(300);
      const { plank1 } = game.amounts();
      expect(plank1).toBeGreaterThan(5);
      expect(total()).toMatchObject({ processed: plank1, animated: plank1 });
      expect(game.xp()).toEqual(xp);
      expect(TestBed.inject(MasteryService).total()).toBe(0);
      expect(travel).not.toHaveBeenCalled();
      expect(search).not.toHaveBeenCalled();
      const work = { kind: 'work', skill: 'processing', resource: 'plank1' };
      expect(quests).toHaveBeenCalledWith(work, expect.any(Number));
      expect(quests.mock.calls.every(([{ kind }]) => kind !== ('xp' as never))).toBe(true);
    });

    it('should keep back what the player wants to save', () => {
      settle();
      give({ mana: 50_000, log1: 130 });
      game.toggleTool(saw);
      play(1_200);
      expect(game.amounts().log1).toBeGreaterThanOrEqual(100);
      expect(game.amounts().log1).toBeLessThan(100 + saw.cost!.log1!);
      expect(game.toolProblem(tool())).toBe('kept');
      animation.change(tool().id, { keep: 'nothing' });
      play(1_200);
      expect(game.amounts().log1).toBeLessThan(saw.cost!.log1!);
      expect(game.toolProblem(tool())).toBe('materials');
      give({ log1: game.caps().log1 });
      animation.change(tool().id, { keep: 'half' });
      closeFor(12 * 3_600);
      expect(game.amounts().log1).toBeGreaterThanOrEqual(game.caps().log1 / 2);
    });

    it('should go on with its loop when it gets the same task again', () => {
      settle();
      give({ mana: 50_000, log1: 5_000 });
      game.toggleTool(saw);
      play(3);
      const elapsed = animation.elapsed()[tool().id];
      expect(elapsed).toBeGreaterThan(0);
      const lines = game.log().length;
      game.giveTool(tool(), saw);
      expect(animation.elapsed()[tool().id]).toBe(elapsed);
      expect(game.log()).toHaveLength(lines);
      animation.change(tool().id, { isResting: true });
      game.giveTool(tool(), saw);
      expect(tool().isResting).toBe(false);
      expect(animation.elapsed()[tool().id]).toBe(elapsed);
      game.giveTool(tool(), smelt);
      expect(animation.elapsed()[tool().id]).toBe(0);
    });

    it('should wait at a full store, unless the player wants it to go on', () => {
      settle();
      give({ mana: 50_000, log1: 5_000, plank1: game.caps().plank1 });
      game.toggleTool(saw);
      play(60);
      expect(game.amounts().log1).toBe(5_000);
      expect(game.toolProblem(tool())).toBe('full');
      animation.change(tool().id, { waitsWhenFull: false });
      play(60);
      expect(game.amounts().log1).toBeLessThan(5_000);
    });
  });

  describe('their mana', () => {
    it('should be a share of the income while they work, and all of it still counts', () => {
      settle();
      give({ mana: 1_000, log1: 5_000 });
      const income = game.rate('mana');
      expect(income).toBeGreaterThan(10);
      game.toggleTool(saw);
      expect(game.rate('mana')).toBe(income);
      const left = game.balance('mana');
      expect(left).toBeCloseTo(income * (1 - FIRST_UPKEEP) - game.toolLoopMana(saw));
      const { mana } = game.amounts();
      const made = total().mana;
      play(300);
      expect(total().mana - made).toBeCloseTo(income * 300, 0);
      expect((game.amounts().mana - mana) / 300 / left).toBeCloseTo(1, 1);
    });

    it('should be free while they wait or rest', () => {
      settle();
      game.toggleTool(saw);
      const income = game.rate('mana');
      expect(game.balance('mana')).toBe(income);
      play(100);
      expect(game.amounts().mana).toBeCloseTo(income * 100, 0);
      give({ log1: 5_000 });
      expect(game.balance('mana')).toBeLessThan(income);
      animation.change(tool().id, { isResting: true });
      expect(game.balance('mana')).toBe(income);
      play(100);
      expect(game.amounts().log1).toBe(5_000);
    });

    it('should never go below zero, whatever else needs mana', () => {
      settle(3);
      give({ mana: 0, log1: 5_000, ore1: 5_000 });
      game.toggleTool(saw);
      game.toggleTask(smelt);
      for (let n = 0; n < 200; n++) {
        play(1);
        expect(game.amounts().mana).toBeGreaterThanOrEqual(0);
        if (!game.activeTask()) game.toggleTask(smelt);
      }
      closeFor(3_600);
      expect(game.amounts().mana).toBeGreaterThanOrEqual(0);
    });

    it('should not take what was over the limit in a full store', () => {
      settle();
      const over = game.caps().mana + 500;
      give({ mana: over, log1: 5_000 });
      game.toggleTool(saw);
      const elapsed = 10;
      play(elapsed);
      const loops = Math.ceil((elapsed * 0.6) / game.toolSeconds(saw)) + 1;
      expect(game.amounts().mana).toBeGreaterThanOrEqual(over - loops * saw.cost!.mana!);
    });

    it('should wait without any income', () => {
      open();
      give({ mana: 40, log1: 200 });
      game.toggleTool(saw);
      expect(game.toolProblem(tool())).toBe('income');
      play(60);
      expect(game.amounts()).toMatchObject({ mana: 40, log1: 200 });
    });
  });

  describe('how many there can be', () => {
    it('should follow from the upkeep, and stop at five', () => {
      settle();
      expect(animation.places()).toBe(1);
      expect(animation.nextUpkeep()).toBeCloseTo(0.45);
      const { seals, deedsDone } = TestBed.inject(PrestigeService);
      game.ranks.update((ranks) => ({ ...ranks, lightHands: 8 }));
      deedsDone.set(['tools100', 'tools5000']);
      expect(animation.upkeep()).toBeCloseTo(0.6 * 0.88 * 0.97 * 0.96); // the end of the first telling
      expect(animation.places()).toBe(1);
      TestBed.inject(PerkService).learned.set(['lightTouch']);
      expect(animation.places()).toBe(2);
      seals.set(3);
      expect(animation.reach()).toBeCloseTo(0.95);
      seals.set(6);
      expect(animation.reach()).toBeCloseTo(1);
      game.ranks.update((ranks) => ({ ...ranks, lightHands: 27 }));
      TestBed.inject(ArchaeologyService).copies.set({ broom: 1 });
      expect(animation.places()).toBe(3);
      TestBed.inject(TitleService).earned.set([TOOLS_TITLE.id]);
      expect(animation.upkeep()).toBeCloseTo(0.6 * 0.595 * 0.85 * 0.97 * 0.96 * 0.92 * 0.9);
      expect(animation.places()).toBe(4);
      const helper = SHAPINGS.find(({ id }) => id === 'helper')!;
      expect(shapingFactor(helper, 8)).toBeCloseTo(0.84);
      TestBed.inject(ShapingService).active.set({
        shaping: helper,
        rounds: 8,
        seconds: 60,
      } as never);
      expect(animation.upkeep()).toBeCloseTo(0.1968, 3);
      expect(animation.places()).toBe(5);
      expect(animation.nextUpkeep()).toBeNull();
      expect(shapingFactor(helper, 200) * 0.6 * 0.5).toBeGreaterThan(0);
      animation.research = signal(0.99);
      TestBed.inject(TitleService).earned.set([]);
      expect(animation.upkeep()).toBe(LEAST_UPKEEP);
      expect(animation.places()).toBe(5);
    });

    it('should let the newest rest when the mana cannot carry them any more', () => {
      settle();
      TestBed.inject(PerkService).learned.set(['lightTouch']);
      game.ranks.update((ranks) => ({ ...ranks, lightHands: 27 }));
      give({ mana: 5_000, log1: 5_000, ore1: 5_000 });
      game.toggleTool(saw);
      game.toggleTool(smelt);
      play(20);
      expect(game.workingTools()).toHaveLength(2);
      game.ranks.update((ranks) => ({ ...ranks, lightHands: 0 }));
      expect(game.workingTools().map(({ task }) => task.id)).toEqual(['process.log1']);
      expect(game.toolProblem(tool(1))).toBe('place');
      expect(animation.tools()).toHaveLength(2);
    });

    it('should not take anything from somebody who had everything before', () => {
      const ready = TestBed.inject(ReadinessService);
      const goal = (name: string) => ready.lasting().find((each) => each.name === name)!.goal;
      expect(goal('Deeds')).toBe(
        DEEDS.filter((deed) => !isOnStair(deed) && !isForTools(deed) && !isNewer(deed)).length,
      );
      const lore = TestBed.inject(LoreService);
      const before = lore.count();
      TestBed.inject(TotalsService).count('animated', 20_000);
      expect(lore.found().map(({ id }) => id)).toEqual(['hook', 'cooper', 'chisel']);
      expect(lore.count()).toBe(before);
      const titles = TestBed.inject(TitleService);
      titles.earned.set([TOOLS_TITLE.id]);
      expect(titles.counted()).toBe(0);
    });

    it('should give a new task to the oldest tool when there is no place left', () => {
      settle();
      game.toggleTool(saw);
      game.toggleTool(smelt);
      expect(animation.tools().map(({ task }) => task.id)).toEqual(['process.ore1']);
      game.toggleTool(smelt);
      expect(animation.tools()).toEqual([]);
    });
  });

  describe('time away', () => {
    it('should give the same as playing for as long, but more slowly', () => {
      settle();
      setLevel(30);
      give({ mana: 5_000, log1: 9_000 });
      game.toggleTool(saw);
      const planks = game.rate('plank1');
      const mana = game.balance('mana');
      const before = game.amounts().mana;
      const seconds = 2 * 3_600;
      closeFor(seconds);
      const { plank1 } = game.amounts();
      // Mastery makes the later planks a little better.
      expect(Math.abs(plank1 / (planks * seconds * AWAY_SPEED) - 1)).toBeLessThan(0.1);
      if (!game.isFull('mana')) {
        const gained = game.amounts().mana - before;
        expect(gained / (mana * seconds * AWAY_SPEED)).toBeCloseTo(1, 1);
      }
      expect(game.awayReport()!.tools).toEqual([{ name: 'Pine planks', made: plank1 }]);
    });

    it('should wait for the materials that something else brings, as when the page is open', () => {
      settle();
      setLevel(30);
      give({ mana: 5_000 });
      game.toggleTool(saw);
      animation.change(tool().id, { keep: 'nothing' });
      game.toggleTask(task('gather.log1'));
      closeFor(4 * 3_600);
      const logs = total().gathered;
      const used = saw.cost!.log1!;
      expect(logs).toBeGreaterThan(100);
      expect(total().animated).toBeGreaterThan((logs / used) * 0.9);
    });
  });

  describe('a rewrite and a save', () => {
    it('should keep everything about a tool', () => {
      settle();
      give({ mana: 5_000, log1: game.caps().log1 });
      game.toggleTool(saw);
      animation.change(tool().id, { keep: 'half', waitsWhenFull: false });
      play(3);
      const saved = animation.save();
      expect(saved.tools[0].elapsed).toBeGreaterThan(0);
      closeFor(0);
      expect(tool()).toMatchObject({ task: saw, keep: 'half', waitsWhenFull: false });
      expect(animation.isOpen()).toBe(true);
    });

    it('should refuse other tasks and nonsense', () => {
      animation.load({
        tools: [
          { taskId: 'refine.log1' },
          { taskId: 'gather.log1' },
          null,
          { taskId: 'process.log1', keep: 'x', elapsed: -4 },
          ...Array(9).fill({ taskId: 'process.ore1', elapsed: 1e9 }),
        ],
        wait: 'x',
      } as never);
      expect(animation.tools()).toHaveLength(5);
      expect(animation.save().tools[0]).toEqual({
        taskId: 'process.log1',
        keep: 'hundred',
        waitsWhenFull: true,
        isResting: false,
        elapsed: 0,
      });
      expect(animation.wait()).toBe(FIRST_TOOL_WAIT);
      animation.load({ tools: 'x' } as never);
      expect(animation.tools()).toEqual([]);
    });
  });

  describe('how the player learns about them', () => {
    const doTheList = () => {
      const totals = TestBed.inject(TotalsService);
      for (const id of ['empowered', 'researched', 'helped', 'crafted'] as const) totals.count(id);
      totals.count('gathered', 20);
      game.owned.update((all) => ({ ...all, camp1: 1 }));
      const xp = xpForLevel(5);
      game.xp.update((all) => ({ ...all, foraging: xp, woodcutting: xp }));
    };

    it('should be three minutes after the whole list is done', () => {
      doTheList();
      play(FIRST_TOOL_WAIT + 5);
      expect(animation.isOpen()).toBe(false); // mining is still at level 1
      game.xp.update((all) => ({ ...all, mining: xpForLevel(5) }));
      play(FIRST_TOOL_WAIT - 5);
      expect(animation.isOpen()).toBe(false);
      play(10);
      expect(animation.isOpen()).toBe(true);
      expect(game.log().join(' ')).toContain('A spare pair of hands');
      expect(TestBed.inject(InterludeService).hasNew()).toBe(true);
    });

    it('should be at the end of chapter 4 too, but not on top of another scene', () => {
      TestBed.inject(StoryService).load(4);
      play(FIRST_TOOL_WAIT - 10);
      const xp = xpForLevel(11);
      game.xp.set(Object.fromEntries(game.skills.map(({ id }) => [id, xp])) as never);
      play(60);
      expect(TestBed.inject(InterludeService).has('bees')).toBe(true);
      expect(animation.isOpen()).toBe(false);
      play(FIRST_TOOL_WAIT);
      expect(animation.isOpen()).toBe(true);
    });

    it('should leave a save from the end of chapter 4 as it was until then', () => {
      TestBed.inject(StoryService).load(4);
      give({ mana: 900, log1: 60, plant3: 20 });
      game.owned.update((all) => ({ ...all, wisp: 20 }));
      game.save();
      const old = save();
      delete old.animation;
      delete old.totals.animated;
      TestBed.resetTestingModule();
      localStorage.setItem(SAVE_KEY, JSON.stringify(old));
      start();
      expect(game.amounts()).toMatchObject({ mana: 900, log1: 60, plant3: 20 });
      expect(game.balance('mana')).toBe(game.rate('mana'));
      expect(animation.tools()).toEqual([]);
      play(60);
      expect(animation.isOpen()).toBe(false);
      play(FIRST_TOOL_WAIT);
      expect(animation.isOpen()).toBe(true);
      expect(animation.tools()).toEqual([]);
      expect(total().animated).toBe(0);
    });

    it('should come at once for somebody who is far past it, and put the scene in its place', () => {
      TestBed.inject(StoryService).load(12);
      play(1);
      expect(animation.isOpen()).toBe(true);
      const interludes = TestBed.inject(InterludeService);
      expect(interludes.afterChapter(4).map(({ id }) => id)).toContain('tools');
      expect(interludes.hasNew()).toBe(false);
      expect(game.log().join(' ')).toContain('See Tools under Processing');
      expect(game.log().filter((line) => line.includes('See Tools')).length).toBe(1);
    });

    it('should only bring the last scene once a tool has made something', () => {
      TestBed.inject(StoryService).load(32);
      play(1);
      const interludes = TestBed.inject(InterludeService);
      expect(interludes.has('hook')).toBe(false);
      TestBed.inject(TotalsService).count('animated');
      play(1);
      // This player is past all of them, so they came without a word.
      expect(interludes.afterChapter(28).map(({ id }) => id)).toEqual(['telling.7']);
      expect(interludes.afterChapter(29).map(({ id }) => id)).toEqual(['watch', 'hook']);
    });
  });
});

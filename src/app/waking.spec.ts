import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { RESOURCES, SKILLS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { FIRST_MAX_TIER, SEALS, sealsForLevel } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { SAVE_KEY } from './save.service';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';
import { CIRCLES, GIFTS, OMENS, STANDINGS, WAKING_LEVEL } from './waking.data';
import { WakingPanel } from './waking-panel';
import { tellKeepsake } from './keepsake-story.data';
import { KeepsakeService } from './keepsake.service';
import { WAKING_SCENE } from './waking-scene.data';
import { WakingService } from './waking.service';

describe('The Waking', () => {
  let game: GameService;
  let waking: WakingService;

  const open = (save?: object) => {
    TestBed.resetTestingModule();
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    game = TestBed.inject(GameService);
    waking = TestBed.inject(WakingService);
  };
  const reachLevel = (level: number) => {
    const xp = xpForLevel(level);
    game.xp.set({
      foraging: xp,
      woodcutting: xp,
      mining: xp,
      refining: xp,
      processing: xp,
      alchemy: xp,
      runecrafting: xp,
    });
  };
  const giveEverything = (amount: number) =>
    game.amounts.set(
      Object.fromEntries(RESOURCES.map(({ id }) => [id, amount])) as ReturnType<
        typeof game.amounts
      >,
    );

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    open();
  });
  afterEach(() => vi.useRealTimers());

  it('should list every skill that a circle needs, and the seals when the level is out of reach', () => {
    const fixture = TestBed.createComponent(WakingPanel);
    const lines = () => {
      fixture.detectChanges();
      const items: Element[] = [...fixture.nativeElement.querySelectorAll('app-needs li')];
      return items.map((item) => item.textContent!.replace(/\s+/g, ' ').trim());
    };
    reachLevel(15);
    game.xp.update((xp) => ({ ...xp, mining: xpForLevel(12) }));
    expect(lines()).toHaveLength(SKILLS.length);
    expect(lines()).toContain('Foraging ✓ Level 15');
    expect(lines()).toContain('Mining Level 12 / 15');

    waking.drawn.set(8);
    TestBed.inject(PrestigeService).seals.set(1);
    expect(lines()).toHaveLength(SKILLS.length + 1);
    expect(lines().at(-1)).toMatch(/^Seals open 1 \/ 6 Your skills can’t go past level 99/);
    waking.drawn.set(4);
    expect(lines().at(-1)).toMatch(/^Seals open 1 \/ 2 This circle belongs to a later telling/);
    TestBed.inject(PrestigeService).seals.set(2);
    expect(lines().at(-1)).toBe('Seals open ✓ 2');
  });

  it('should need no more seals for the materials of a circle than for its level', () => {
    for (const { level, cost } of CIRCLES) {
      const tiers = Object.keys(cost).map((id) => Number(/\d+$/.exec(id)?.[0] ?? 0));
      const seals = sealsForLevel(level);
      const maxTier = seals > 0 ? SEALS[seals - 1].maxTier : FIRST_MAX_TIER;
      expect(Math.max(...tiers)).toBeLessThanOrEqual(maxTier);
    }
    expect(sealsForLevel(WAKING_LEVEL)).toBe(SEALS.length);
  });

  it('should draw a circle only with the level and the materials, and keep its bonus', () => {
    reachLevel(14);
    giveEverything(1e6);
    game.drawCircle();
    expect(waking.drawn()).toBe(0);

    reachLevel(15);
    giveEverything(39);
    game.drawCircle();
    expect(waking.drawn()).toBe(0);

    giveEverything(1e6);
    const speed = game.multipliers().taskSpeed;
    game.drawCircle();
    expect(waking.drawn()).toBe(1);
    expect(game.amounts().plant3).toBe(1e6 - 100);
    expect(game.multipliers().taskSpeed).toBeCloseTo(speed * 1.02);
    game.drawCircle(); // the second needs a higher level
    expect(waking.drawn()).toBe(1);

    open();
    expect(waking.drawn()).toBe(1);
    game.reset();
    expect(waking.save()).toEqual({
      drawn: 0,
      given: [],
      woken: false,
      omens: 0,
      name: '',
      thirdSide: false,
      wakings: 0,
      tenth: false,
      endings: [],
      settled: false,
    });
  });

  it('should keep each circle and the gifts for their own telling', () => {
    const { seals } = TestBed.inject(PrestigeService);
    const drawAll = () => {
      for (let i = 0; i < 20; i++) game.drawCircle();
      return waking.drawn();
    };
    seals.set(SEALS.length); // so that the levels are allowed
    reachLevel(WAKING_LEVEL - 1);
    giveEverything(1e21);
    const drawn = SEALS.map((_, open) => {
      seals.set(open);
      reachLevel(Math.min(WAKING_LEVEL, TestBed.inject(PrestigeService).levelCap()));
      return drawAll();
    });
    expect(drawn).toEqual([2, 4, 5, 6, 7, 8, 9]);
    // The same circles that the story needs before each seal, so nobody waits for one.
    expect(drawn).toEqual(
      SEALS.map(
        ({ chapter }) =>
          CHAPTERS.slice(0, chapter).filter(({ goal }) => goal.total === 'drawn').length,
      ),
    );
    game.give(GIFTS[0]);
    expect(waking.given()).toEqual([]);
    seals.set(SEALS.length);
    game.give(GIFTS[0]);
    expect(waking.given()).toEqual([GIFTS[0].id]);
  });

  it('should keep the circles through a rewrite', () => {
    waking.drawn.set(4);
    TestBed.inject(PrestigeService).collect({ average: 1, lowest: 1 }, 0);
    expect(waking.drawn()).toBe(4);
  });

  it('should take nine circles, nine gifts and the highest level to finish the story', () => {
    const prestige = TestBed.inject(PrestigeService);
    prestige.seals.set(SEALS.length);
    reachLevel(WAKING_LEVEL - 1);
    giveEverything(1e21);
    game.give(GIFTS[0]);
    expect(waking.given()).toEqual([]);
    for (let i = 0; i < 20; i++) game.drawCircle();
    expect(waking.circlesDone()).toBe(true);
    for (const gift of GIFTS) {
      game.wake();
      expect(waking.woken()).toBe(false);
      game.give(gift);
      game.give(gift); // only once
    }
    expect(waking.giftsDone()).toBe(true);
    game.wake();
    expect(waking.woken()).toBe(false);

    reachLevel(WAKING_LEVEL);
    const { magic } = game.multipliers();
    game.wake();
    expect(waking.woken()).toBe(true);
    expect(waking.sceneOpen()).toBe(true);
    expect(game.multipliers().magic).toBeCloseTo(magic * 2);
    open();
    expect(waking.woken()).toBe(true);
    expect(waking.sceneOpen()).toBe(false);
  });

  it('should never ask for more than a player can have by then', () => {
    let last = 0;
    for (const { level, cost } of CIRCLES) {
      expect(level).toBeGreaterThan(last);
      last = level;
      // The last seal before this circle says how high the tiers go.
      const maxTier = SEALS.filter((seal) => seal.level < level).at(-1)?.maxTier ?? 10;
      for (const id of Object.keys(cost)) {
        const tier = RESOURCES.find((resource) => resource.id === id)?.tier ?? 1;
        expect(tier).toBeLessThanOrEqual(maxTier);
      }
    }
    expect(STANDINGS.length).toBe(CIRCLES.length + 1);
    expect(WAKING_LEVEL).toBe(SEALS.at(-1)!.levelCap);

    // A seal must never wait for a circle that needs a higher level than the seal does.
    for (const { level, chapter } of SEALS) {
      for (const { goal } of CHAPTERS.slice(0, chapter)) {
        expect(['given', 'woken']).not.toContain(goal.total);
        if (goal.total === 'drawn') {
          expect(CIRCLES[goal.amount - 1].level).toBeLessThanOrEqual(level);
        }
      }
    }
  });

  it('should notice the omens one after another, and not again', () => {
    reachLevel(OMENS[1].level);
    vi.advanceTimersByTime(200);
    expect(waking.omens()).toBe(2);
    expect(game.log()).toContain(OMENS[0].text);
    reachLevel(1);
    vi.advanceTimersByTime(200);
    expect(waking.omens()).toBe(2);
  });

  it('should give an older save the circles of the tellings that it has finished', () => {
    const totals = { gathered: 2e7, processed: 1e5, refined: 2e4, bought: 2_000, crafted: 400 };
    const prestige = { rewrites: 5, seals: 5 };
    open({ version: 3, savedAt: Date.now(), amounts: {}, totals, prestige, chaptersRead: 13 });
    expect(waking.drawn()).toBe(7);
    // The story is as far as the old one was, with five chapters about newer skills, and all of it is
    // new. The next chapter asks for fewer items than this player has made, so it's finished too.
    expect(TestBed.inject(StoryService).finished()).toBe(26);
    expect(TestBed.inject(StoryService).hasNew()).toBe(true);
    expect(game.maxTier()).toBe(20);
    expect(game.log().join()).toContain('You have 7 of its nine circles already.');

    open({ version: 3, savedAt: Date.now(), amounts: {}, waking: { drawn: 99, given: ['x', 3] } });
    expect(waking.save()).toMatchObject({ drawn: 9, given: [], woken: false });
  });

  it('should show the ritual, and the scene one part at a time', async () => {
    vi.useRealTimers();
    open();
    const fixture = TestBed.createComponent(App);
    const page = fixture.nativeElement as HTMLElement;
    TestBed.inject(ViewState).storyArea.set('waking');
    await fixture.whenStable();
    await vi.waitUntil(() => page.querySelector('app-waking-panel .top'), 10_000); // it loads late
    await fixture.whenStable();
    expect(page.querySelector('app-waking-panel')?.textContent).toContain(
      'The other 8 are still too small to read.',
    );

    waking.drawn.set(9);
    await fixture.whenStable();
    expect(page.querySelectorAll('app-waking-panel .card').length).toBe(GIFTS.length);

    waking.sceneOpen.set(true);
    await fixture.whenStable();
    const scene = () => page.querySelector('app-waking-scene')!;
    await vi.waitUntil(() => scene(), 10_000);
    for (const text of WAKING_SCENE) {
      expect(scene().textContent).toContain(tellKeepsake(text, TestBed.inject(KeepsakeService)));
      scene().querySelector('button')!.click();
      await fixture.whenStable();
    }
    expect(waking.sceneOpen()).toBe(false);
  });
});

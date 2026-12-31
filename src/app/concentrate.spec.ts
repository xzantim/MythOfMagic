import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { FAMILIES, RESOURCES, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { PerkService } from './perk.service';
import { PotionService } from './potion.service';
import {
  CONCENTRATIONS,
  MOST_BOTTLES,
  POTIONS,
  STEPS_UP,
  Step,
  potionGains,
  potionText,
  stepCost,
  stepLevel,
  weakerBottles,
} from './potions.data';
import { SAVE_KEY } from './save.service';
import { ViewState } from './view-state';

describe('Concentrating potions', () => {
  let game: GameService;
  let potions: PotionService;
  const tonic = POTIONS[0];

  const open = () => {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    potions = TestBed.inject(PotionService);
  };
  /** The seals that let a skill get this far are open too. */
  const setAlchemy = (level: number) => {
    game.xp.update((xp) => ({ ...xp, alchemy: xpForLevel(level) }));
    expect(potions.alchemyLevel()).toBe(level);
  };
  const giveEverything = (amount: number) =>
    game.amounts.set(
      Object.fromEntries(RESOURCES.map(({ id }) => [id, amount])) as ReturnType<
        typeof game.amounts
      >,
    );

  beforeEach(() => {
    localStorage.clear();
    open();
  });

  it('should have potions that all do something different, and more at higher tiers', () => {
    for (const { id } of FAMILIES) {
      const family = POTIONS.filter((potion) => potion.family.id === id);
      const sets = family.map(({ effects }) => [...effects].sort().join());
      expect(new Set(sets).size).toBe(family.length);
      const mains = family.map(({ effects }) => effects.length);
      expect(mains).toEqual([...mains].sort());
      expect(mains[0]).toBe(1);
      expect(mains.at(-1)).toBe(5);
      for (const { effects, drawbacks } of family) {
        expect(new Set([...effects, ...drawbacks]).size).toBe(effects.length + 2);
      }
    }
  });

  it('should never make a tier simply better than the one before it', () => {
    for (const [index, potion] of POTIONS.entries()) {
      const next = POTIONS[index + 1];
      if (next?.family !== potion.family) continue;
      const gains = new Map(potionGains(next, 0).map(({ id, amount }) => [id, amount]));
      const isWorse = potionGains(potion, 0).some(
        ({ id, amount }) => amount > (gains.get(id) ?? 0),
      );
      expect(isWorse, next.id).toBe(true);
    }
  });

  it('should ask a higher level for every step, and give more', () => {
    for (const potion of POTIONS) {
      let last = { level: potion.level, main: potionGains(potion, 0)[0].amount };
      for (const { step } of STEPS_UP) {
        const now = {
          level: stepLevel(potion, step),
          main: potionGains(potion, step)[0].amount,
        };
        expect(now.level).toBeGreaterThanOrEqual(last.level);
        expect(now.main).toBeGreaterThan(last.main);
        last = now;
      }
      expect(last.level).toBeLessThanOrEqual(200);
    }
  });

  it('should make a stronger bottle from several, once the level is high enough', () => {
    giveEverything(10);
    game.concentrate(tonic, 1);
    expect(potions.count(tonic, 1)).toBe(0);
    setAlchemy(11);
    game.concentrate(tonic, 1, 2);
    expect(potions.count(tonic, 1)).toBe(2);
    expect(game.amounts()).toMatchObject({ tonic1: 4, plantEssence1: 8 });
    // There's only enough for one more, however many the player asks for.
    game.concentrate(tonic, 1, Infinity);
    expect(potions.count(tonic, 1)).toBe(3);

    const { xp } = game.multipliers();
    game.usePotion(tonic, 1);
    expect(potions.count(tonic, 1)).toBe(2);
    expect(game.multipliers().xp).toBeCloseTo(xp * (1 + 0.075 * 1.4));
    // The same tonic can't work in two strengths at once.
    game.usePotion(tonic);
    expect(potions.active()).toEqual([{ potion: tonic, step: 0 }]);
  });

  it('should not keep more bottles than fit on the shelf', () => {
    giveEverything(1e6);
    setAlchemy(11);
    game.concentrate(tonic, 1, Infinity);
    expect(potions.count(tonic, 1)).toBe(MOST_BOTTLES);
    game.concentrate(tonic, 1);
    expect(game.amounts().tonic1).toBe(1e6 - 3 * MOST_BOTTLES);
  });

  it('should only have drawbacks at the last steps, and make them smaller with levels and a perk', () => {
    const level = 90;
    potions.alchemyLevel = (() => shown) as typeof potions.alchemyLevel;
    let shown = level;
    const losses = (step: Step) => potions.losses(tonic, step).map(potionText);
    expect(losses(2)).toEqual([]);
    shown = stepLevel(tonic, 3);
    expect(losses(3)).toEqual(['−5% building output']);
    shown = stepLevel(tonic, 5);
    expect(losses(5)).toEqual(['−16% building output', '−8% mana from Magic upgrades']);
    shown += 25;
    expect(losses(5)).toEqual(['−12% building output', '−6% mana from Magic upgrades']);
    shown += 75; // more than 50 levels don't help
    expect(losses(5)).toEqual(['−8% building output', '−4% mana from Magic upgrades']);
    TestBed.inject(PerkService).learned.set(['fineFilter']);
    expect(losses(5)).toEqual([]);
    shown = stepLevel(tonic, 5);
    expect(losses(5)).toEqual(['−8% building output', '−4% mana from Magic upgrades']);
  });

  it('should really take away what a drawback says', () => {
    potions.change(tonic, 3, 1);
    const before = game.multipliers().buildings;
    game.usePotion(tonic, 3);
    expect(game.multipliers().buildings).toBeCloseTo(before * 0.95);
  });

  it('should make each step from the one before it, and take fewer bottles with Slow simmer', () => {
    const { rare } = tonic.family;
    const costs = () => STEPS_UP.map(({ step }) => potions.cost(tonic, step));
    const later = [
      { plantEssence1: 1 },
      { plantEssence1: 1, [rare]: 1 },
      { plantEssence1: 1, [rare]: 1 },
      { plantEssence1: 1, [rare]: 1 },
    ];
    expect(STEPS_UP.map(({ step }) => weakerBottles(step))).toEqual([0, 2, 2, 2, 2]);
    expect(costs()).toEqual([{ tonic1: 3, plantEssence1: 1 }, ...later]);
    TestBed.inject(PerkService).learned.set(['slowSimmer']);
    expect(costs()).toEqual([{ tonic1: 2, plantEssence1: 1 }, ...later]);
  });

  it('should not make a step without enough bottles of the one before it', () => {
    giveEverything(1000);
    setAlchemy(60);
    game.concentrate(tonic, 3);
    potions.change(tonic, 1, 10); // two steps down is too far
    potions.change(tonic, 2, 1);
    game.concentrate(tonic, 3, Infinity);
    expect([1, 2, 3].map((step) => potions.count(tonic, step as Step))).toEqual([10, 1, 0]);
    expect(game.amounts()).toMatchObject({ tonic1: 1000, plantEssence1: 1000 });
  });

  it('should take the bottles of the step before from the shelf', () => {
    giveEverything(1000);
    setAlchemy(60);
    potions.change(tonic, 1, 7);
    expect(game.bottlesToMake(tonic, 2, Infinity)).toBe(3);
    game.concentrate(tonic, 2, Infinity);
    expect([1, 2].map((step) => potions.count(tonic, step as Step))).toEqual([1, 3]);
    expect(game.amounts()).toMatchObject({ tonic1: 1000, plantEssence1: 997 });
  });

  it('should make Primal from ordinary bottles, one step at a time', () => {
    giveEverything(1000);
    potions.alchemyLevel = (() => stepLevel(tonic, 5)) as typeof potions.alchemyLevel;
    for (const [index, count] of [16, 8, 4, 2, 1].entries()) {
      game.concentrate(tonic, (index + 1) as Step, count);
    }
    expect(potions.bottles()).toEqual({ 'tonic1.5': 1 });
    expect(game.amounts()).toMatchObject({
      tonic1: 1000 - 48,
      plantEssence1: 1000 - 31,
      [tonic.family.rare]: 1000 - 7,
    });
  });

  it('should keep the bottles in the save, and lose them in a new run', () => {
    potions.change(tonic, 2, 7);
    potions.change(tonic, 4, 2);
    game.usePotion(tonic, 4);
    game.save();
    open();
    expect(potions.count(tonic, 2)).toBe(7);
    expect(potions.active()).toEqual([{ potion: tonic, step: 4 }]);
    game.reset();
    expect(potions.count(tonic, 2)).toBe(0);
    expect(potions.active()).toEqual([]);
  });

  it('should ignore bottles in a save that make no sense', () => {
    const save = JSON.parse((game.save(), localStorage.getItem(SAVE_KEY)!));
    save.potions = {
      working: [null, { potion: 'tonic1', step: 9, seconds: 5 }, { potion: 'oil1', step: 1 }],
      bottles: { 'tonic1.1': 1e9, 'tonic1.0': 5, 'tonic1.2': 'x', 'tonic99.1': 4, 'oil1.3': -2 },
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    open();
    expect(potions.active()).toEqual([]);
    expect(potions.bottles()).toEqual({ 'tonic1.1': MOST_BOTTLES });
  });

  it('should concentrate and use a potion on the screen', async () => {
    giveEverything(100);
    setAlchemy(60);
    const fixture = TestBed.createComponent(App);
    const page = fixture.nativeElement as HTMLElement;
    const view = TestBed.inject(ViewState);
    view.activeTab.set('Crafting');
    view.craftingArea.set('alchemy');
    view.alchemyArea.set('concentrate');
    await vi.waitUntil(() => page.querySelector('app-concentrate'), 10_000);
    await fixture.whenStable();
    const card = () => page.querySelector<HTMLButtonElement>('[data-tour="boil.tonic1"]')!;
    expect(card().textContent).toContain('Strong herb tonic');
    expect(card().textContent).toContain('+10.5% skill XP');
    view.step.set('3');
    await fixture.whenStable();
    expect(card().textContent).toContain('Fierce herb tonic');
    expect(card().textContent).toMatch(/−4\.3% building output/);
    expect(card().textContent).toMatch(/2 Potent herb tonic \(you have 0\)/);
    expect(card().disabled).toBe(true);
    potions.change(tonic, 2, 2);
    await fixture.whenStable();
    expect(card().disabled).toBe(false);
    // The last card is the next one to reach.
    const last = [...page.querySelectorAll('app-concentrate .card')].at(-1)!;
    expect(last.textContent).toContain('Needs Alchemy level');
    card().click();
    await fixture.whenStable();
    expect(potions.count(tonic, 3)).toBe(1);

    view.activeTab.set('Magic');
    view.magicArea.set('potions');
    await fixture.whenStable();
    page.querySelector<HTMLButtonElement>('[aria-label="Use Fierce herb tonic"]')!.click();
    await fixture.whenStable();
    expect(page.querySelector('.working')!.textContent).toContain('Fierce herb tonic');
    expect(potions.isActive(tonic, 3)).toBe(true);
    // Only the tonics, once the list is long.
    view.potionKind.set('wood');
    await fixture.whenStable();
    expect(page.querySelectorAll('app-potion-cards .potion').length).toBe(27);
  });

  it('should name every step', () => {
    expect(new Set(CONCENTRATIONS.map(({ name }) => name)).size).toBe(6);
  });
});

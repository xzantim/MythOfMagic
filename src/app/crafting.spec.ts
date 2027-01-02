import { TestBed } from '@angular/core/testing';
import { CharacterService } from './character.service';
import { Workbench } from './workbench';
import {
  MAX_CRAFTING,
  craftingLevel,
  craftingXp,
  enchantingXp,
  xpForCrafting,
} from './crafting.data';
import { CraftingService } from './crafting.service';
import { ENCHANTMENTS, Item, ItemId, ResourceId } from './game.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { QUALITIES, pickQuality } from './qualities.data';
import { SAVE_KEY } from './save.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';

const PLAIN = 0.5;

describe('Crafting', () => {
  let game: GameService;
  let crafting: CraftingService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Workbench] });
    game = TestBed.inject(GameService);
    crafting = TestBed.inject(CraftingService);
  };
  const item = (id: ItemId): Item => game.itemOf(id);
  const power = ENCHANTMENTS.find(({ id }) => id === 'power')!;
  const giveEverything = () =>
    game.amounts.set(
      Object.fromEntries(game.resources.map(({ id }) => [id, 1e12])) as Record<ResourceId, number>,
    );
  const xp = () => crafting.save().xp;
  const show = () => {
    const fixture = TestBed.createComponent(Workbench);
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent!.replace(/\s+/g, ' ');
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(PLAIN);
    start();
    giveEverything();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should give XP for items and enchantments, and more for higher tiers', () => {
    game.craft(item('staff1'));
    expect(xp()).toBe(craftingXp(1));
    game.craft(item('staff2'));
    expect(xp()).toBe(craftingXp(1) + craftingXp(2));
    game.improve(item('staff2'), 3); // only makes the item better
    expect(xp()).toBe(craftingXp(1) + craftingXp(2));

    const before = xp();
    game.enchant(item('staff2'), power, 3);
    expect(xp() - before).toBe(enchantingXp(1, 3));
    expect(enchantingXp(1, 3)).toBe(craftingXp(1) + craftingXp(2) + craftingXp(3));
    game.enchant(item('staff2'), power);
    expect(xp() - before).toBe(enchantingXp(1, 4));
  });

  it('should give no XP for something that the player can’t pay for', () => {
    game.amounts.update((amounts) => ({ ...amounts, mana: 0 }));
    game.craft(item('staff1'));
    game.enchant(item('staff1'), power);
    expect(xp()).toBe(0);
  });

  it('should go up level by level, and stop at the last one', () => {
    for (let level = 1; level <= MAX_CRAFTING; level++) {
      expect(craftingLevel(xpForCrafting(level))).toBe(level);
      if (level > 1) expect(craftingLevel(xpForCrafting(level) - 1)).toBe(level - 1);
    }
    crafting.learn(1e9);
    expect(crafting.level()).toBe(MAX_CRAFTING);
    expect(crafting.progress()).toBeNull();
    expect(show()).toContain('Highest level');
  });

  it('should make items and improvements cheaper, but not enchantments', () => {
    const plain = game.craftCost(item('staff9')).mana!;
    const improving = game.planImprovement(item('staff9'))!.cost.mana!;
    const enchanting = game.planEnchantment(item('staff9'), power)!.cost.mana!;
    crafting.learn(xpForCrafting(51));
    expect(game.craftCost(item('staff9')).mana! / plain).toBeCloseTo(0.9, 3);
    expect(game.planImprovement(item('staff9'))!.cost.mana! / improving).toBeCloseTo(0.9, 3);
    expect(game.planEnchantment(item('staff9'), power)!.cost.mana).toBe(enchanting);

    const costs = TestBed.inject(CharacterService)
      .groups()
      .flatMap(({ stats }) => stats)
      .find(({ name }) => name === 'Item costs')!;
    expect(costs.total).toBeCloseTo(-0.1);
    expect(costs.sources).toEqual([{ name: 'Crafting level 51', text: '×0.9', bad: false }]);
  });

  it('should make better items more likely, as the page says', () => {
    crafting.learn(xpForCrafting(51));
    expect(crafting.luck()).toBeCloseTo(2);
    const rolls = 100_000;
    const counts: Record<string, number> = {};
    for (let index = 0; index < rolls; index++) {
      const id = pickQuality((index + 0.5) / rolls, crafting.luck())?.id ?? 'plain';
      counts[id] = (counts[id] ?? 0) + 1;
    }
    for (const { id, oneIn } of Object.values(QUALITIES)) {
      expect(counts[id]).toBeCloseTo((2 * rolls) / oneIn, -1);
    }
    expect(show()).toContain('making and improving items costs 10% less');
    expect(show()).toContain(
      'fine (1 in 5, +10%), superb (1 in 50, +30%) or legendary (1 in 1,000',
    );

    vi.mocked(Math.random).mockReturnValue(0.85); // fine only with some luck
    game.craft(item('staff1'));
    expect(game.itemQuality(item('staff1'))?.id).toBe('fine');
  });

  it('should show what each thing teaches', () => {
    expect(show()).toContain('+10 Crafting XP');
  });

  it('should put what the player can make and improve under a heading for each slot', () => {
    const view = TestBed.inject(ViewState);
    /** The headings, and how many cards each one has. */
    const groups = () => {
      const fixture = TestBed.createComponent(Workbench);
      fixture.detectChanges();
      const page = fixture.nativeElement as HTMLElement;
      return [...page.querySelectorAll('h2 + .cards')].map((cards) => ({
        name: cards.previousElementSibling!.textContent,
        cards: cards.querySelectorAll('.card').length,
      }));
    };
    const slots = ['Hand', 'Head', 'Body', 'Back', 'Feet', 'Neck'];

    view.benchArea.set('make');
    expect(groups().map(({ name }) => name)).toEqual([...slots, 'Rings']);
    expect(groups().reduce((sum, { cards }) => sum + cards, 0)).toBe(game.nextItems().length);

    view.benchArea.set('improve');
    expect(groups()).toEqual([]);
    game.craft(item('staff1'));
    expect(groups()).toEqual([{ name: 'Hand', cards: 1 }]); // no headings for empty slots

    const ring = game.nextItems().find(({ slot }) => slot === 'finger')!;
    game.craft(ring);
    expect(groups().map(({ name }) => name)).toEqual(['Hand', 'Rings']);
    game.toggleEquipped(ring);
    expect(groups().map(({ name }) => name)).toEqual(['Hand', 'Rings in the box']);
  });

  it('should mark what the player is wearing where they improve, enchant and write', () => {
    const view = TestBed.inject(ViewState);
    game.craft(item('staff1'));
    game.craft(item('staff2')); // goes on in place of the first one
    const staffs = [item('staff1'), item('staff2')];
    /** What each of the elements says. */
    const texts = (selector: string) => {
      const fixture = TestBed.createComponent(Workbench);
      fixture.detectChanges();
      const page = fixture.nativeElement as HTMLElement;
      return [...page.querySelectorAll(selector)].map((each) =>
        each.textContent!.replace(/\s+/g, ' ').trim(),
      );
    };
    const expectMarked = (worn: Item | null) => {
      view.benchArea.set('improve');
      expect(texts('.card .tier')).toEqual(
        staffs.map((each) => `Tier ${each.tier}${each === worn ? ' · Wearing' : ''}`),
      );
      for (const area of ['enchant', 'write'] as const) {
        view.benchArea.set(area);
        expect(texts('.choice option')).toEqual(
          staffs.map((each) => game.itemName(each) + (each === worn ? ' (wearing)' : '')),
        );
      }
    };

    expectMarked(staffs[1]);
    game.toggleEquipped(staffs[0]);
    expectMarked(staffs[0]);
    game.toggleEquipped(staffs[0]);
    expectMarked(null);
  });

  it('should tell about a new level once, also after many items at once', () => {
    game.craftAll();
    vi.advanceTimersByTime(300);
    const told = game.log().filter((text) => text.startsWith('Crafting is now level'));
    expect(told).toEqual([`Crafting is now level ${crafting.level()}.`]);
    expect(crafting.level()).toBeGreaterThan(1);
  });

  it('should stay when the player rewrites the myth, unlike the items', () => {
    game.craft(item('staff1'));
    game.enchant(item('staff1'), power, 5);
    const before = xp();
    vi.spyOn(TestBed.inject(PrestigeService), 'canRewrite').mockReturnValue(true);
    game.rewrite();
    expect(game.crafted()).toEqual([]);
    expect(xp()).toBe(before);
  });

  it('should be saved, and be gone in a new game', () => {
    game.craft(item('staff1'));
    game.save();
    start();
    expect(xp()).toBe(craftingXp(1));
    expect(game.log().some((text) => text.includes('Crafting level'))).toBe(false);
    game.reset();
    expect(xp()).toBe(0);
  });

  it('should give an older save a level for what the player has made', () => {
    game.craftAll();
    game.save();
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    delete saved.crafting;
    localStorage.setItem(SAVE_KEY, JSON.stringify(saved));
    start();
    expect(crafting.level()).toBeGreaterThan(1);
    expect(game.log().some((text) => text.includes('Crafting level'))).toBe(true);
    // The next visit doesn't tell it again.
    const level = crafting.level();
    game.save();
    start();
    expect(crafting.level()).toBe(level);
    expect(game.log().some((text) => text.includes('Crafting level'))).toBe(false);
  });
});

import { TestBed } from '@angular/core/testing';
import { Equipment } from './equipment';
import { Workbench } from './workbench';
import { Item, ItemId, ITEM_LINES, ResourceId } from './game.data';
import { GameService } from './game.service';
import { PerkService } from './perk.service';
import { PrestigeService } from './prestige.service';
import { LEGENDARY_NAMES, pickQuality } from './qualities.data';
import { MORNING } from './test-time';
import { TitleService } from './title.service';
import { ViewState } from './view-state';

const PLAIN = 0.5;
const FINE = 0.95;
const SUPERB = 0.995;
const LEGENDARY = 0.9999;

describe('Qualities', () => {
  let game: GameService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Equipment, Workbench] });
    game = TestBed.inject(GameService);
  };
  const item = (id: ItemId): Item => game.items.find((each) => each.id === id)!;
  const giveEverything = () =>
    game.amounts.set(
      Object.fromEntries(game.resources.map(({ id }) => [id, 1e12])) as Record<ResourceId, number>,
    );
  /** Makes an item with a number for its luck. */
  const make = (id: ItemId, roll: number) => {
    vi.mocked(Math.random).mockReturnValue(roll);
    game.craft(item(id));
    vi.mocked(Math.random).mockReturnValue(PLAIN);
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

  it('should be as rare as the text says', () => {
    const counts: Record<string, number> = {};
    const rolls = 200_000;
    for (let index = 0; index < rolls; index++) {
      const id = pickQuality((index + 0.5) / rolls)?.id ?? 'plain';
      counts[id] = (counts[id] ?? 0) + 1;
    }
    expect(counts).toEqual({ fine: 20_000, superb: 2_000, legendary: 100, plain: 177_900 });
  });

  it('should have a different legendary name for every kind of item', () => {
    expect(new Set(Object.values(LEGENDARY_NAMES)).size).toBe(ITEM_LINES.length);
  });

  it('should make an item stronger and put its quality in its name', () => {
    make('staff1', PLAIN);
    expect(game.itemName(item('staff1'))).toBe('Pine staff');
    expect(game.itemBonus(item('staff1')).amount).toBeCloseTo(0.25);
    make('hood1', FINE);
    expect(game.itemName(item('hood1'))).toMatch(/^Fine [a-z]+ hood$/);
    expect(game.itemBonus(item('hood1')).amount).toBeCloseTo(0.25 * 1.1);
    make('staff2', SUPERB);
    game.improve(item('staff2'), 2);
    expect(game.itemName(item('staff2'))).toBe('Superb oak staff +2');
    expect(game.itemBonus(item('staff2')).amount).toBeCloseTo(0.6 * 1.3 * 1.2);
    make('staff3', LEGENDARY);
    expect(game.itemName(item('staff3'))).toBe('Lampwood');
    expect(game.itemBonus(item('staff3')).amount).toBeCloseTo(1.2 * 2);
    expect(game.log().some((text) => text.includes('a legendary willow staff'))).toBe(true);
  });

  it('should make both traits of ancient equipment stronger, but not what a signet takes away', () => {
    game.crafted.set(['crook1', 'signet1']);
    game.qualities.set({ crook1: 'legendary', signet1: 'legendary' });
    const { bonus, secondBonus } = item('crook1');
    expect(game.itemBonus(item('crook1')).amount).toBeCloseTo(bonus.amount * 2);
    expect(game.itemSecondBonus(item('crook1'))!.amount).toBeCloseTo(secondBonus!.amount * 2);
    expect(game.itemDrawback(item('signet1'))).toEqual(item('signet1').drawback);
  });

  it('should leave a better old item on when a weaker new one is made', () => {
    make('tools1', PLAIN); // takes the hand
    make('boots4', LEGENDARY);
    make('boots5', PLAIN);
    expect(game.isEquipped(item('boots4'))).toBe(true);
    for (const id of ['boots6', 'boots8', 'boots9'] as ItemId[]) make(id, PLAIN);
    expect(game.isEquipped(item('boots4'))).toBe(false);
    expect(game.usefulItems()).toContain(item('boots4')); // but it is never tidied away
  });

  it('should reward a superb item with a deed and a legendary one with a title', () => {
    const { deedsDone } = TestBed.inject(PrestigeService);
    make('staff1', SUPERB);
    vi.advanceTimersByTime(1_000);
    expect(deedsDone()).toContain('superb1');
    expect(TestBed.inject(TitleService).earned()).not.toContain('legend');
    make('staff2', LEGENDARY);
    vi.advanceTimersByTime(1_000);
    expect(TestBed.inject(TitleService).earned()).toContain('legend');
    expect(game.deedState().totals).toMatchObject({ crafted: 2, superb: 1, legendary: 1 });
  });

  it('should come back from a save, but not for an item that the player has not made', () => {
    make('staff1', SUPERB);
    game.save();
    const key = Object.keys(localStorage).find((each) =>
      localStorage.getItem(each)?.includes('"qualities"'),
    )!;
    const data = JSON.parse(localStorage.getItem(key)!);
    data.qualities = { ...data.qualities, staff2: 'fine', hood1: 'golden' };
    localStorage.setItem(key, JSON.stringify(data));
    start();
    expect(game.qualities()).toEqual({ staff1: 'superb' });
  });

  it('should go with an heirloom through a rewrite, and be lost with everything else', () => {
    make('staff1', LEGENDARY);
    make('hood1', FINE);
    vi.spyOn(TestBed.inject(PerkService), 'has').mockImplementation((id) => id === 'heirloom');
    TestBed.inject(PrestigeService).canRewrite = () => true;
    game.rewrite(null, null, 'staff1');
    expect(game.qualities()).toEqual({ staff1: 'legendary' });
  });

  it('should show the odds on the bench and the quality on the card', () => {
    make('staff1', LEGENDARY);
    const view = TestBed.inject(ViewState);
    view.equipmentArea.set('wearing');
    const fixture = TestBed.createComponent(Equipment);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.textContent).toContain('Legendary pine staff, twice as strong as usual');
    view.benchArea.set('make');
    const bench = TestBed.createComponent(Workbench);
    bench.detectChanges();
    expect(bench.nativeElement.textContent).toContain('legendary (1 in 2,000, +100%)');
  });
});

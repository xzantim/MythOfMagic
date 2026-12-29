import { TestBed } from '@angular/core/testing';
import { ATTRIBUTE_TEXTS, LUCK_SIGNS } from './attribute-texts.data';
import { AttributeService } from './attribute.service';
import {
  ATTRIBUTES,
  ATTRIBUTE_IDS,
  BOOK_ATTRIBUTE,
  FIRST_LIMIT,
  LUCK_PER_DAY,
  MOST_LUCK,
  attributeBonus,
  attributeLevel,
  attributeXp,
} from './attributes.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { MORNING } from './test-time';
import { TrainingPanel } from './training-panel';

describe('Attributes', () => {
  let game: GameService;
  let attributes: AttributeService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    TestBed.configureTestingModule({ imports: [TrainingPanel] });
    game = TestBed.inject(GameService);
    attributes = TestBed.inject(AttributeService);
  });
  afterEach(() => vi.useRealTimers());

  const open = () => attributes.isOpen.set(true);

  it('should give every level back that so much training makes', () => {
    for (let level = 1; level <= 200; level++) {
      expect(attributeLevel(attributeXp(level))).toBe(level);
    }
    for (const { id, gives } of ATTRIBUTES) {
      expect(ATTRIBUTE_TEXTS[id].gives.length, id).toBe(gives.length);
    }
  });

  it('should do nothing before the player has the map', () => {
    expect(attributes.train(10_000)).toEqual([]);
    attributes.bringLuck(1_000);
    expect(attributes.luck()).toBe(1);
    expect(attributes.effectSources()).toEqual([]);
  });

  it('should train one of them most, up to the limit', () => {
    open();
    attributes.choose('wits');
    attributes.train(1_000);
    const { wits, might, grace } = attributes.levels();
    expect(wits).toBeGreaterThan(might);
    expect(might).toBe(grace);
    attributes.train(1e9);
    expect(attributes.levels().wits).toBe(FIRST_LIMIT);
    expect(attributes.canPush()).toBe(false);
  });

  it('should train while the player works on something else, and rest', () => {
    open();
    attributes.stamina.set(0);
    vi.advanceTimersByTime(60_000);
    expect(attributes.levels().might).toBeGreaterThan(1);
    expect(attributes.stamina()).toBeCloseTo(0.05, 2);
  });

  it('should use up the stamina of a player who pushes themselves', () => {
    open();
    game.pushTraining();
    expect(attributes.stamina()).toBe(0);
    expect(attributes.levels().might).toBeGreaterThan(3);
    expect(attributes.canPush()).toBe(false);
  });

  it('should help everywhere, but only a little', () => {
    open();
    attributes.train(1e9);
    const { gathering, researchCost } = TestBed.inject(PrestigeService).effects();
    expect(gathering).toBeCloseTo(1.02);
    expect(researchCost).toBeCloseTo(0.98);
    // Past the soft cap, each point still adds something.
    expect(attributeBonus(400, 0.001)).toBeGreaterThan(attributeBonus(300, 0.001));
    expect(attributeBonus(400, 0.001)).toBeLessThan(0.4);
  });

  it('should keep half after a rewrite, and start a new book at ten', () => {
    open();
    attributes.train(1e9);
    attributes.startTelling();
    for (const id of ATTRIBUTE_IDS) expect(attributes.levels()[id]).toBe(FIRST_LIMIT / 2);
    attributes.train(1e9);
    attributes.startBook();
    for (const id of ATTRIBUTE_IDS) expect(attributes.levels()[id]).toBe(BOOK_ATTRIBUTE);
    expect(attributes.isOpen()).toBe(true);
  });

  it('should bring only so much luck in a day, and never much', () => {
    open();
    attributes.bringLuck(LUCK_PER_DAY * 5);
    const first = attributes.luck();
    attributes.bringLuck(LUCK_PER_DAY);
    expect(attributes.luck()).toBe(first);
    vi.setSystemTime(MORNING.valueOf() + 86_400_000);
    attributes.bringLuck(LUCK_PER_DAY);
    expect(attributes.luck()).toBeGreaterThan(first);
    attributes.load({ isOpen: true, luck: 1e12 });
    expect(attributes.luck()).toBeLessThanOrEqual(1 + MOST_LUCK);
    expect(LUCK_SIGNS[0].from).toBe(0);
  });

  it('should come back from a save, and survive a broken one', () => {
    open();
    attributes.choose('grace');
    attributes.train(5_000);
    attributes.bringLuck(100);
    const saved = JSON.parse(JSON.stringify(attributes.save()));
    attributes.load(null);
    expect(attributes.isOpen()).toBe(false);
    attributes.load(saved);
    expect(attributes.save()).toEqual(saved);
    attributes.load({ isOpen: true, xp: { might: NaN }, regimen: 'x', health: -4 } as never);
    expect(attributes.levels().might).toBe(1);
    expect(attributes.health()).toBe(1);
  });

  it('should let the player choose on the screen, without a number for luck', () => {
    open();
    const fixture = TestBed.createComponent(TrainingPanel);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    [...page.querySelectorAll('button')]
      .find((each) => each.textContent!.includes('Sitting still'))!
      .click();
    fixture.detectChanges();
    expect(attributes.regimen()).toBe('will');
    expect(page.textContent).toContain(LUCK_SIGNS[0].text);
  });
});

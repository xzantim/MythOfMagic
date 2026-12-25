import { TestBed } from '@angular/core/testing';
import { GameService } from './game.service';
import { BOOSTS, MAX_BOOST_RANK, boostCost, glyphsFor } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { TELLINGS } from './tellings.data';
import { MORNING } from './test-time';
import { DECORATIONS, DecorationId } from './valley.data';
import { GROUND, RIVER, VALLEY_DRAWINGS } from './valley-drawings';
import { ValleyService } from './valley.service';
import { ValleyShop } from './valley-shop';
import { ValleyView } from './valley-view';
import { WakingService } from './waking.service';

describe('The valley', () => {
  let prestige: PrestigeService;
  let valley: ValleyService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ValleyShop, ValleyView] });
    TestBed.inject(GameService);
    prestige = TestBed.inject(PrestigeService);
    valley = TestBed.inject(ValleyService);
  };
  const the = (id: DecorationId) => DECORATIONS.find((each) => each.id === id)!;
  const buy = (id: DecorationId) => prestige.decorate(the(id), VALLEY_DRAWINGS[id].name);
  const fillBoosts = () => {
    const full = { ...prestige.boosts() };
    for (const { id } of BOOSTS) full[id] = MAX_BOOST_RANK;
    prestige.boosts.set(full);
  };
  /** What all the boosts cost together. */
  const boosts =
    BOOSTS.length *
    Array.from({ length: MAX_BOOST_RANK }, (_, rank) => boostCost(rank)).reduce((a, b) => a + b, 0);

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    start();
  });
  afterEach(() => vi.useRealTimers());

  it('should cost no more than the Waking brings', () => {
    const all = DECORATIONS.reduce((sum, { cost }) => sum + cost, 0);
    expect(boosts + all).toBeLessThan(glyphsFor(1e20));
    // They come in the order of what they cost.
    const costs = DECORATIONS.map(({ cost }) => cost);
    expect(costs).toEqual([...costs].sort((a, b) => a - b));
    for (const { pages } of DECORATIONS) expect(pages ?? 0).toBeLessThanOrEqual(TELLINGS.length);
  });

  it('should only sell once no boost is left, and take the glyphs', () => {
    prestige.glyphsEarned.set(boosts + 100);
    expect(prestige.valleyOpen()).toBe(false);
    buy('lamps');
    expect(valley.owned()).toEqual([]);

    fillBoosts();
    const before = prestige.effects();
    buy('lamps');
    expect(valley.shown()).toEqual(['lamps']);
    expect(prestige.glyphs()).toBe(100 - the('lamps').cost);
    // Once is enough, and nothing goes below zero.
    buy('lamps');
    buy('hives');
    buy('bench');
    expect(valley.owned()).toEqual(['lamps', 'hives']);
    expect(prestige.glyphs()).toBe(0);
    expect(prestige.effects()).toEqual(before);
  });

  it('should keep some of it for those who play Linnet’s tellings', () => {
    prestige.glyphsEarned.set(boosts + 1_000);
    fillBoosts();
    buy('kite');
    expect(valley.owned()).toEqual([]);
    prestige.tellingsDone.set(TELLINGS.slice(0, 3).map(({ id }) => id));
    buy('kite');
    expect(valley.owned()).toEqual(['kite']);
  });

  it('should put things away and back, with one evening sky at a time', () => {
    valley.add(the('dusk'));
    valley.add(the('bench'));
    valley.add(the('dawn'));
    expect(valley.shown()).toEqual(['bench', 'dawn']);
    valley.toggle(the('dusk'));
    expect(valley.shown()).toEqual(['dusk', 'bench']);
    valley.toggle(the('dusk'));
    valley.toggle(the('bench'));
    expect(valley.shown()).toEqual([]);
    expect(valley.owned()).toHaveLength(3);
  });

  it('should save, and ignore what isn’t right in a save', () => {
    valley.add(the('dusk'));
    valley.add(the('dawn'));
    TestBed.inject(GameService).save();
    start();
    expect(valley.save()).toEqual({ owned: ['dusk', 'dawn'], away: ['dusk'] });
    valley.load({ owned: ['bench', 'pond', 'bench', 3], away: ['lamps', 'bench'] } as never);
    expect(valley.save()).toEqual({ owned: ['bench'], away: ['bench'] });
    valley.load(undefined);
    expect(valley.save()).toEqual({ owned: [], away: [] });
  });

  it('should draw everything with numbers that a browser understands', () => {
    const drawings = Object.values(VALLEY_DRAWINGS);
    const shapes = [...GROUND, ...RIVER, ...drawings.flatMap(({ strokes }) => strokes)]
      .map(([, shape]) => shape)
      .concat(drawings.map(({ light }) => light ?? ''));
    for (const shape of shapes) expect(shape).not.toMatch(/NaN|undefined|Infinity/);
    // The picture grows a meadow for what needs one, and nothing else.
    const fixture = TestBed.createComponent(ValleyView);
    const box = () =>
      (fixture.nativeElement as HTMLElement).querySelector('svg')!.getAttribute('viewBox');
    valley.add(the('dusk'));
    fixture.detectChanges();
    expect(box()).toBe('0 0 320 100');
    valley.add(the('bench'));
    fixture.detectChanges();
    expect(box()).toBe('0 0 320 156');
  });

  it('should have a shop with a card for each, and none about Linnet’s book too early', () => {
    prestige.glyphsEarned.set(boosts + 30);
    fillBoosts();
    const fixture = TestBed.createComponent(ValleyShop);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const cards = () => [...page.querySelectorAll<HTMLButtonElement>('.card')];
    expect(cards()).toHaveLength(DECORATIONS.filter(({ pages }) => !pages).length);
    expect(page.textContent).not.toContain('Linnet');

    const bench = () => cards().find((card) => card.textContent!.includes('bench'))!;
    expect(cards().filter((card) => !card.disabled)).toEqual([bench()]);
    bench().click();
    fixture.detectChanges();
    expect(bench().getAttribute('aria-pressed')).toBe('true');
    expect(page.textContent).toContain('You have 5 glyphs left');
    bench().click();
    fixture.detectChanges();
    expect(bench().getAttribute('aria-pressed')).toBe('false');

    TestBed.inject(WakingService).woken.set(true);
    fixture.detectChanges();
    expect(cards()).toHaveLength(DECORATIONS.length);
    expect(page.textContent).toContain('Needs 3 pages in Linnet’s book');
  });
});

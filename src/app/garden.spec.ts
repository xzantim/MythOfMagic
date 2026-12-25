import { TestBed } from '@angular/core/testing';
import { NO_EFFECTS } from './paths.data';
import { GardenBed } from './garden-bed';
import {
  CROSSES,
  CROSS_SECONDS,
  FAMILY_FACTOR,
  GARDEN_EFFECTS,
  GARDEN_PLANTS,
  GARDEN_SIZES,
  PLANT_BY_ID,
  PlantId,
  SEEDS,
  SEED_LEVEL,
  SEED_MINUTES,
  WIDEST,
  crossOf,
  plantText,
} from './garden.data';
import { PLANT_TEXTS } from './garden-texts.data';
import { GardenService } from './garden.service';
import { FAMILIES, SkillId, TASKS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { Gather } from './gather';
import { PrestigeService } from './prestige.service';
import { MORNING } from './test-time';

describe('The garden', () => {
  let game: GameService;
  let garden: GardenService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [GardenBed, Gather] });
    game = TestBed.inject(GameService);
    garden = TestBed.inject(GardenService);
  };
  /** Knows some plants, and every one with "all". */
  const know = (...known: PlantId[]) => garden.load({ known });
  const knowAll = () => know(...GARDEN_PLANTS.map(({ id }) => id));
  const names = () => garden.plots().map((plot) => plot?.plant);
  const sources = () => garden.effectSources();

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('plants', () => {
    it('should have 24 crosses, each from its own pair of plants that come before it', () => {
      expect(CROSSES).toHaveLength(24);
      const ids = GARDEN_PLANTS.map(({ id }) => id);
      expect(new Set(ids).size).toBe(32);
      const pairs = new Set<string>();
      for (const { id, parents } of CROSSES) {
        expect(parents![0]).not.toBe(parents![1]);
        for (const parent of parents!) expect(ids.indexOf(parent)).toBeLessThan(ids.indexOf(id));
        pairs.add([...parents!].sort().join());
        expect(crossOf(parents![1], parents![0])!.id).toBe(id);
      }
      expect(pairs.size).toBe(24);
    });

    it('should use every plant that the player finds, and give 1 to 3%', () => {
      const parents = CROSSES.flatMap((plant) => plant.parents!);
      for (const { id } of SEEDS) expect(parents, id).toContain(id);
      for (const { id, amount, effect, minutes } of GARDEN_PLANTS) {
        expect(amount, id).toBeGreaterThanOrEqual(0.01);
        expect(amount, id).toBeLessThanOrEqual(0.03);
        expect(NO_EFFECTS[effect]).toBe(1);
        expect(GARDEN_EFFECTS[effect]).toBeTruthy();
        expect(minutes).toBeGreaterThanOrEqual(10);
      }
      expect(plantText(PLANT_BY_ID.get('ironthistle')!)).toBe('−1% item costs');
      expect(plantText(PLANT_BY_ID.get('sundaisy')!, 1.5)).toBe('+2.3% building output');
    });

    it('should name the first parent in each clue, but not the second', () => {
      for (const { id, name, parents } of CROSSES) {
        const clue = PLANT_TEXTS[id].clue!.toLowerCase();
        const [first, second] = parents!.map((parent) => PLANT_BY_ID.get(parent)!.name);
        // A bluebell and mint have a clue that starts with the bluebell, and so on.
        expect(clue, id).toContain(first.toLowerCase());
        expect(clue, id).not.toContain(second.toLowerCase());
        expect(clue, id).not.toContain(name.toLowerCase());
      }
      for (const { id } of SEEDS) expect(PLANT_TEXTS[id].clue).toBeUndefined();
    });

    it('should have names that no herb has', () => {
      const herbs = FAMILIES.flatMap(({ tiers, seconds }) => [...tiers, ...seconds]);
      for (const { name } of GARDEN_PLANTS) expect(herbs).not.toContain(name);
    });
  });

  describe('seeds', () => {
    const forage = (level: number, minutes: number) => {
      game.xp.update((xp) => ({ ...xp, foraging: xpForLevel(level) }) as Record<SkillId, number>);
      if (!game.activeTask()) game.toggleTask(TASKS.find(({ skill }) => skill === 'foraging')!);
      for (let minute = 0; minute < minutes; minute++) {
        vi.setSystemTime(Date.now() + 60_000);
        vi.advanceTimersByTime(100);
      }
    };

    it('should come from foraging, from a certain level on', () => {
      forage(1, 4);
      expect(garden.isOpen()).toBe(false);
      forage(SEED_LEVEL, SEED_MINUTES[0] + 1);
      expect(garden.known().map(({ id }) => id)).toEqual(['daisy', 'sunflower']);
      expect(garden.hasNew()).toBe(true);
      const lines = game.log().join(' ');
      expect(lines).toContain('You found some seeds while foraging: daisy and sunflower.');
      forage(SEED_LEVEL, SEED_MINUTES.at(-1)!);
      expect(garden.known()).toHaveLength(SEEDS.length);
    });

    it('should not come from anything else', () => {
      expect(garden.pass(1e6, false)).toEqual({ found: [], crossed: [] });
      expect(garden.isOpen()).toBe(false);
    });
  });

  describe('plots', () => {
    it('should grow a plant, also while the player is away, and give its bonus', () => {
      know('daisy');
      garden.sow(0, 'daisy');
      garden.pass(9 * 60, false);
      expect(garden.isRipe(0)).toBe(false);
      expect(sources()).toEqual([]);
      garden.pass(3_600, false);
      expect(garden.isRipe(0)).toBe(true);
      expect(sources()).toEqual([{ name: 'Daisy in your garden', effects: { magic: 1.01 } }]);
      expect(TestBed.inject(PrestigeService).effects().magic).toBeCloseTo(1.01);
      garden.pass(1e6, false);
      expect(garden.isRipe(0)).toBe(true);
    });

    it('should only count the best one of each kind, and more next to family', () => {
      knowAll();
      garden.sow(0, 'daisy');
      garden.sow(5, 'daisy');
      garden.sow(4, 'sundaisy');
      garden.pass(3_600, false);
      const factors = garden.working().map(({ plant, plot, factor }) => [plant.id, plot, factor]);
      expect(factors).toEqual([
        ['daisy', 5, FAMILY_FACTOR],
        ['sundaisy', 4, FAMILY_FACTOR],
      ]);
      garden.digUp(5);
      expect(garden.working().every(({ factor }) => factor === 1)).toBe(true);
    });

    it('should not see the two ends of neighbouring rows as next to each other', () => {
      knowAll();
      garden.sow(WIDEST - 1, 'daisy');
      garden.sow(WIDEST, 'sundaisy');
      garden.pass(3_600, false);
      expect(garden.working().every(({ factor }) => factor === 1)).toBe(true);
    });

    it('should grow with the crosses that the player finds', () => {
      for (const { size, crosses } of GARDEN_SIZES) {
        know('daisy', ...CROSSES.slice(0, crosses).map(({ id }) => id));
        expect(garden.size()).toBe(size);
        expect(garden.open()).toHaveLength(size ** 2);
      }
      know('daisy');
      expect(garden.open()).toEqual([0, 1, 2, 6, 7, 8, 12, 13, 14]);
      garden.sow(3, 'daisy');
      garden.sow(0, 'poppy');
      expect(names().some(Boolean)).toBe(false);
    });

    it('should move plants without losing time', () => {
      know('daisy', 'poppy');
      garden.sow(0, 'daisy');
      garden.sow(1, 'poppy');
      garden.pass(300, false);
      garden.move(0, 1);
      expect(names().slice(0, 2)).toEqual(['poppy', 'daisy']);
      expect(garden.secondsLeft(1)).toBe(300);
      garden.move(1, 8);
      expect(names()[8]).toBe('daisy');
      garden.move(8, 35);
      expect(names()[8]).toBe('daisy');
    });
  });

  describe('crosses', () => {
    it('should come up between two grown plants, and be a surprise until they are grown', () => {
      know('daisy', 'sunflower');
      garden.sow(0, 'daisy');
      garden.sow(2, 'sunflower');
      expect(garden.promising()).toEqual([]);
      garden.pass(1_200, false);
      expect(names().filter((id) => id === 'sundaisy')).toHaveLength(1);
      expect(garden.isKnown('sundaisy')).toBe(false);
      expect(garden.pass(41 * 60, false).crossed.map(({ id }) => id)).toEqual(['sundaisy']);
      expect(garden.isKnown('sundaisy')).toBe(true);
      expect(garden.crosses()).toBe(1);
      // Nothing comes up that the player already knows.
      garden.pass(86_400, false);
      expect(names().filter(Boolean)).toHaveLength(3);
    });

    it('should need luck, and plants that go together', () => {
      vi.mocked(Math.random).mockReturnValue(0.9);
      know('daisy', 'sunflower', 'nettle');
      garden.sow(0, 'daisy');
      garden.sow(2, 'sunflower');
      garden.pass(10 * CROSS_SECONDS, false);
      expect(names().filter(Boolean)).toHaveLength(2);
      expect(garden.promising()).toEqual([1, 7]);
      garden.digUp(2);
      garden.sow(2, 'nettle');
      vi.mocked(Math.random).mockReturnValue(0);
      garden.pass(10 * CROSS_SECONDS, false);
      expect(names().filter(Boolean)).toHaveLength(2);
    });

    it('should let the player find all of them, starting from the seeds', () => {
      know(...SEEDS.map(({ id }) => id));
      for (const { id, parents } of CROSSES) {
        garden.open().forEach((plot) => garden.digUp(plot));
        garden.sow(0, parents![0]);
        garden.sow(2, parents![1]);
        garden.pass(86_400, false);
        expect(garden.isKnown(id), id).toBe(true);
      }
      expect(garden.crosses()).toBe(24);
      expect(garden.size()).toBe(6);
      expect(garden.hasNew()).toBe(true);
    });

    it('should get through a year away in no time', () => {
      know('daisy', 'sunflower');
      garden.sow(0, 'daisy');
      garden.sow(2, 'sunflower');
      vi.mocked(Math.random).mockReturnValue(0.99);
      const before = performance.now();
      garden.pass(365 * 86_400, false);
      expect(performance.now() - before).toBeLessThan(3_000);
    });

    it('should not get stuck on a time with a fraction', () => {
      garden.load({ known: ['daisy', 'sunflower'], clock: 1_199.9999999999998 });
      garden.sow(0, 'daisy');
      for (let count = 0; count < 20_000; count++) garden.pass(0.1, false);
      expect(garden.isRipe(0)).toBe(true);
    });
  });

  it('should tell the player about a new plant, and stay after a rewrite', () => {
    know('daisy', 'sunflower');
    garden.sow(0, 'daisy');
    garden.sow(2, 'sunflower');
    vi.setSystemTime(Date.now() + 3 * 3_600_000);
    vi.advanceTimersByTime(100);
    const text = 'Something new in your garden: Sundaisy. That makes 1 of 24 crosses.';
    expect(game.log().join(' ')).toContain(text);
    expect(game.awayReport()!.plants).toEqual(['Sundaisy']);
    vi.spyOn(game, 'canRewrite').mockReturnValue(true);
    const before = garden.save();
    game.rewrite();
    expect(garden.save()).toEqual(before);
  });

  it('should save the garden, and survive a bad save', () => {
    know('daisy', 'sunflower');
    garden.sow(0, 'daisy');
    garden.sow(8, 'sunflower');
    garden.pass(700, false);
    const saved = JSON.parse(JSON.stringify(garden.save()));
    start();
    garden.load(saved);
    expect(garden.save()).toEqual(saved);
    garden.load({
      known: ['daisy', 'x', 'daisy'],
      clock: -5,
      foraged: 'a',
      plots: [
        { plant: 'daisy', ripeAt: 1e12 },
        { plant: 'x', ripeAt: 0 },
        4,
        { plant: 'daisy', ripeAt: 0 },
      ],
    } as never);
    expect(garden.known().map(({ id }) => id)).toEqual(['daisy']);
    expect(names().filter(Boolean)).toEqual(['daisy']);
    expect(garden.secondsLeft(0)).toBe(600);
    expect(garden.clock()).toBe(0);
  });

  it('should let the player plant, move and dig up on the screen', () => {
    know('daisy', 'sunflower');
    const fixture = TestBed.createComponent(GardenBed);
    const page = fixture.nativeElement as HTMLElement;
    const plots = () => [...page.querySelectorAll<HTMLButtonElement>('.plot')];
    const tapPlot = (index: number) => {
      plots()[index].click();
      fixture.detectChanges();
    };
    const tap = (name: string) => {
      const buttons = [...page.querySelectorAll('button')];
      buttons.find((each) => each.textContent!.trim() === name)!.click();
      fixture.detectChanges();
    };
    fixture.detectChanges();
    expect(plots()).toHaveLength(9);
    expect(page.textContent).toContain('Plant a daisy beside the tallest flower');
    tapPlot(0);
    expect(names()[0]).toBe('daisy');
    tapPlot(0);
    expect(page.textContent).toContain('Fully grown in 10m');
    tap('Move');
    tapPlot(4);
    expect(names()[7]).toBe('daisy');
    garden.pass(600, false);
    fixture.detectChanges();
    expect(plots()[4].getAttribute('aria-label')).toBe('Row 2, plot 2: Daisy');
    expect(page.textContent).toContain('Your garden gives');
    tap('Dig up');
    expect(names().some(Boolean)).toBe(false);
    // Two plants with the same effect make one line.
    know('sunflower', 'sundaisy');
    garden.sow(0, 'sunflower');
    garden.sow(2, 'sundaisy');
    garden.pass(3_600, false);
    fixture.detectChanges();
    expect(page.querySelector('.gives')!.textContent).toContain('+2.5% building output');
  });

  it('should only show on the Gather tab once the player has seeds', () => {
    const fixture = TestBed.createComponent(Gather);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    const areas = () => page.querySelector('app-switch[areas]')?.textContent ?? '';
    expect(areas()).not.toContain('Garden');
    know('daisy', 'sunflower');
    fixture.detectChanges();
    expect(areas()).toContain('Garden');
  });
});

import { TestBed } from '@angular/core/testing';
import { EggNest } from './egg-nest';
import { RARE_NOTES, YOUNG_NOTES } from './egg-texts.data';
import { EggService } from './egg.service';
import {
  HATCH_SECONDS,
  NEST_SIZE,
  RARE_COLOURS,
  SURE_RARE,
  YOUNG_LEARNING,
  eggChance,
  pickFamiliar,
} from './eggs.data';
import { FamiliarService } from './familiar.service';
import { FAMILIARS, FamiliarId } from './familiars.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { MORNING } from './test-time';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';

describe('Eggs', () => {
  let game: GameService;
  let eggs: EggService;
  let familiars: FamiliarService;
  /** What Math.random gives. Just below 1 is no luck at all. */
  let luck = 0.999;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [EggNest] });
    game = TestBed.inject(GameService);
    eggs = TestBed.inject(EggService);
    familiars = TestBed.inject(FamiliarService);
  };
  const meet = (...ids: FamiliarId[]) => familiars.found.set(ids);
  /** Puts an egg in the nest that is ready to open, and opens it. */
  const open = () => {
    eggs.add('orchard');
    eggs.pass(HATCH_SECONDS);
    game.hatchEgg(eggs.nest()[0]);
    return game.lastHatched()!;
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    luck = 0.999;
    vi.spyOn(Math, 'random').mockImplementation(() => luck);
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should have one rare colour for every familiar, with a small bonus and its own words', () => {
    expect(RARE_COLOURS.map(({ familiar }) => familiar).sort()).toEqual(
      FAMILIARS.map(({ id }) => id).sort(),
    );
    for (const { familiar, effects, rewardText } of RARE_COLOURS) {
      const [factor, ...others] = Object.values(effects);
      expect(others).toEqual([]);
      const percent = Math.round((factor - 1) * 100);
      expect(Math.abs(percent)).toBeGreaterThan(0);
      expect(Math.abs(percent)).toBeLessThanOrEqual(2);
      expect(rewardText.startsWith(`${percent > 0 ? '+' : '−'}${Math.abs(percent)}%`)).toBe(true);
      expect(RARE_NOTES[familiar]).toBeTruthy();
      expect(YOUNG_NOTES[familiar]).toBeTruthy();
    }
  });

  it('should be likelier after a longer trip', () => {
    expect(eggChance(1)).toBeCloseTo(0.118, 2);
    expect(eggChance(8)).toBeCloseTo(0.632, 2);
  });

  it('should mostly pick a familiar that likes the place, and any other when none does', () => {
    const place = PLACES.find(({ likedBy }) => likedBy.length > 0)!;
    const [local] = place.likedBy;
    const other = FAMILIARS.find(({ id }) => !place.likedBy.includes(id))!.id;
    expect(pickFamiliar([other, local], place, 0, 0)).toBe(local);
    expect(pickFamiliar([other, local], place, 0.9, 0)).toBe(other);
    expect(pickFamiliar([other], place, 0, 0)).toBe(other);
    expect(pickFamiliar([], place, 0, 0)).toBeNull();
  });

  it('should come home with a familiar, unless the nest is full', () => {
    const trips = TestBed.inject(WayfaringService);
    const travel = () => {
      meet('hedgehog');
      game.sendOnTrip(FAMILIARS[0], PLACES[0], 8, null);
      game.passTrips(1e6);
      game.welcomeHome(trips.trips()[0]);
    };
    travel();
    expect(eggs.nest()).toHaveLength(0);
    luck = 0.5;
    for (let i = 1; i <= NEST_SIZE; i++) {
      travel();
      expect(eggs.nest()).toHaveLength(i);
      expect(game.lastTrip()!.extra).toContain('egg');
    }
    travel();
    expect(eggs.nest()).toHaveLength(NEST_SIZE);
    expect(game.lastTrip()!.extra ?? '').not.toContain('egg');
  });

  it('should hatch after four hours, when the player opens it', () => {
    meet('hedgehog');
    eggs.add('orchard');
    expect(eggs.pass(HATCH_SECONDS - 1)).toBe(0);
    game.hatchEgg(eggs.nest()[0]);
    expect(eggs.hatched()).toBe(0);
    expect(eggs.pass(5)).toBe(1);
    expect(eggs.pass(5)).toBe(0);
    game.hatchEgg(eggs.nest()[0]);
    expect(eggs.hatched()).toBe(1);
    expect(eggs.nest()).toEqual([]);
  });

  it('should teach a familiar something, or bring a lead when it knows everything', () => {
    meet('hedgehog');
    const learn = vi.spyOn(familiars, 'learn');
    expect(open()).toMatchObject({ familiar: 'hedgehog', rare: null, title: 'A young hedgehog' });
    expect(learn).toHaveBeenCalledWith('hedgehog', YOUNG_LEARNING);
    learn.mockRestore();
    familiars.learn('hedgehog', 1e12);
    expect(open().reward).toContain('lead');
  });

  it('should hold every rare colour once, the last of a run of eggs for certain', () => {
    meet('hedgehog', 'bat');
    for (let i = 1; i < SURE_RARE; i++) expect(open().rare).toBeNull();
    expect(open().rare).not.toBeNull();
    luck = 0;
    expect(open().rare).not.toBeNull();
    expect(eggs.rare().map(({ familiar }) => familiar)).toEqual(['hedgehog', 'bat']);
    expect(open().rare).toBeNull();
  });

  it('should give the bonus of a rare colour wherever the familiar is', () => {
    const prestige = TestBed.inject(PrestigeService);
    const before = prestige.effects().gathering;
    eggs.load({ rare: ['hedgehog'] });
    expect(prestige.effects().gathering).toBeCloseTo(before * 1.02);
  });

  it('should show the colour that the player likes best', () => {
    expect(eggs.look('bat')).toBe('bat');
    eggs.load({ rare: ['bat'] });
    expect(eggs.look('bat')).toMatchObject({ tint: '#f2876a' });
    eggs.toggleShown('bat');
    expect(eggs.look('bat')).toBe('bat');
    expect(eggs.effectSources()).toHaveLength(1);
  });

  it('should keep eggs warm while the player is away, and say so when they come back', () => {
    meet('hedgehog');
    eggs.add('orchard');
    game.save();
    vi.setSystemTime(Date.now() + HATCH_SECONDS * 1_000 + 60_000);
    start();
    expect(eggs.ready()).toBe(1);
    expect(game.awayReport()!.eggs).toBe(1);
  });

  it('should read back what it saved, and ignore what isn’t right', () => {
    eggs.load({ hatched: 9, sinceRare: 3, rare: ['bat'], plain: ['bat'] });
    eggs.add('orchard');
    const saved = JSON.parse(JSON.stringify(eggs.save()));
    eggs.load(null);
    expect(eggs.isKnown()).toBe(false);
    eggs.load(saved);
    expect(eggs.save()).toEqual(saved);
    eggs.load({
      nest: [{ place: 'nowhere' }, null, { place: 'orchard', secondsLeft: 1e99 }],
      hatched: -4,
      sinceRare: NaN,
      rare: ['unicorn', 'bat', 'bat'],
      plain: 'bat',
    } as never);
    expect(eggs.save()).toEqual({
      nest: [{ place: 'orchard', secondsLeft: HATCH_SECONDS }],
      hatched: 0,
      sinceRare: 0,
      rare: ['bat'],
      plain: [],
    });
  });

  it('should open an egg on the screen and show who was in it', () => {
    meet('hedgehog');
    luck = 0;
    eggs.add('orchard');
    const fixture = TestBed.createComponent(EggNest);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(page.textContent).toContain('Hatches in');
    eggs.pass(HATCH_SECONDS);
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('button.special')!.click();
    fixture.detectChanges();
    expect(page.querySelector('.hatched')!.textContent).toContain('Silver hedgehog');
    expect(page.textContent).toContain('Rare colours: 1 of 14');
  });
});

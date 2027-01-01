import { TestBed } from '@angular/core/testing';
import { ArchaeologyService } from './archaeology.service';
import { RUINS } from './archaeology.data';
import { FamiliarService } from './familiar.service';
import { ResourceId, SKILLS, Tier, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { MomentService } from './moment.service';
import { MomentumService } from './momentum.service';
import { pictureOf } from './pictures.data';
import { PotionService } from './potion.service';
import { MOST_POTION_SECONDS, POTIONS, potionKey } from './potions.data';
import { PrestigeService } from './prestige.service';
import { SpellBook } from './spell-book';
import { SpellCaster } from './spell-caster.service';
import { SpellService } from './spell.service';
import {
  LEAST_POWER,
  SELF_CASTING,
  SPELLS,
  SPELL_LENGTHS,
  SPELL_REST,
  SPELL_WORTH,
  Spell,
  SpellId,
} from './spells.data';
import { MORNING } from './test-time';
import { TitleService } from './title.service';
import { StorageService } from './storage.service';
import { TITLES } from './titles.data';
import { ViewState } from './view-state';
import { WispService } from './wisp.service';

describe('Spells', () => {
  let game: GameService;
  let caster: SpellCaster;
  let spells: SpellService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [SpellBook] });
    game = TestBed.inject(GameService);
    caster = TestBed.inject(SpellCaster);
    spells = TestBed.inject(SpellService);
  };
  const giveEverything = (amount = 1e6) =>
    game.amounts.set(
      Object.fromEntries(game.resources.map(({ id }) => [id, amount])) as Record<
        ResourceId,
        number
      >,
    );
  /** Makes room for all of that and more, because a spell never brings more than fits. */
  const buildStores = () =>
    TestBed.inject(StorageService).raiseTo({ mana: 7, plants: 20, wood: 20, metals: 20, rare: 16 });
  const reachLevel = (level: number) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(level)])) as ReturnType<
        typeof game.xp
      >,
    );
  const spell = (id: SpellId): Spell => SPELLS.find((each) => each.id === id)!;
  const knowAll = () => spells.load({ known: SPELLS.map(({ id }) => id) });

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    start();
    reachLevel(20);
    buildStores();
    giveEverything();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should spell every spell in a way of its own, with a picture', () => {
    expect(new Set(SPELLS.map(({ runes }) => runes)).size).toBe(SPELLS.length);
    expect(new Set(SPELLS.map(({ id }) => id)).size).toBe(SPELLS.length);
    for (const { runes, picture } of SPELLS) {
      expect(runes).toMatch(/^[PWM]{3,5}$/);
      expect(pictureOf(picture).tint).toMatch(/^#/);
    }
    // The player can always find enough shorter ones to get to the longer ones.
    for (const { length, known } of SPELL_LENGTHS) {
      expect(SPELLS.filter(({ runes }) => runes.length < length).length).toBeGreaterThan(known - 1);
    }
    expect(TITLES.find(({ id }) => id === 'spellbook')!.goal).toBe(SPELLS.length);
  });

  it('should say how close a wrong row is, and not take runes for it twice', () => {
    const before = game.amounts();
    const { runes } = spell('overflow'); // PPM
    const wrong = caster.attempt('PPP')!;
    expect(wrong.found).toBe(null);
    expect(wrong.text).toContain('only one rune is wrong');
    expect(game.amounts()).not.toEqual(before);

    const after = game.amounts();
    expect(caster.attempt('PPP')).toBe(null);
    expect(caster.whyNot('PPP')).toContain('You’ve tried that');
    expect(game.amounts()).toBe(after);

    expect(caster.attempt(runes)!.found).toBe(spell('overflow'));
    expect(caster.whyNot(runes)).toContain('you know already');
    expect(caster.attempt('PPPP')).toBe(null); // too long for now
  });

  it('should cast a new spell at once, and let the player rest only after casting it again', () => {
    game.amounts.update((all) => ({ ...all, mana: 0 }));
    caster.attempt(spell('overflow').runes);
    expect(game.amounts().mana).toBeGreaterThan(0);
    expect(spells.isRested()).toBe(true);
    caster.cast(spell('overflow'));
    expect(spells.isRested()).toBe(false);
    expect(game.deedState().totals.cast).toBe(2);
    const { mana } = game.amounts();
    caster.cast(spell('overflow'));
    expect(game.amounts().mana).toBe(mana);
    expect(TestBed.inject(MomentumService).left().spell).toBeGreaterThan(0);

    game.save();
    vi.setSystemTime(Date.now() + SPELL_REST * 1_000);
    start(); // resting also works while the game is closed
    expect(spells.isRested()).toBe(true);
    expect(spells.known()).toEqual([spell('overflow')]);
  });

  it('should be possible to discover all of them, from the shortest to the longest', () => {
    for (const each of SPELLS) {
      giveEverything();
      expect(caster.attempt(each.runes)?.found, each.name).toBe(each);
    }
    expect(spells.known().length).toBe(SPELLS.length);
    expect(spells.nextLength()).toBe(null);
    vi.advanceTimersByTime(1_000);
    expect(TestBed.inject(PrestigeService).deedsDone()).toContain('spell1');
    expect(TestBed.inject(TitleService).earned()).toContain('spellbook');
    expect(game.log().join()).not.toMatch(/NaN|undefined|Infinity/);
  });

  it('should do what each spell says', () => {
    const prestige = TestBed.inject(PrestigeService);
    const archaeology = TestBed.inject(ArchaeologyService);
    const familiars = TestBed.inject(FamiliarService);
    const wisps = TestBed.inject(WispService);
    const moments = TestBed.inject(MomentService);
    knowAll();
    const cast = (id: SpellId) => {
      spells.rest.set(0);
      expect(caster.canCast(spell(id)), id).toBe(true);
      caster.cast(spell(id));
    };
    const gains = (id: SpellId, resource: ResourceId) => {
      const before = game.amounts()[resource];
      cast(id);
      expect(game.amounts()[resource], id).toBeGreaterThan(before);
    };
    gains('goodSoil', 'plant4');
    gains('windfall', 'log4');
    gains('openSeam', 'ore4');
    gains('workshop', 'plank4');
    gains('clearDrops', 'woodEssence4');
    gains('cellar', 'oil4');
    gains('glint', 'amber');
    gains('brokenPots', 'shards');

    // Old for new pays two for one.
    const { log3, log4 } = game.amounts();
    cast('oldForNew');
    expect(log3 - game.amounts().log3).toBe(2 * (game.amounts().log4 - log4));

    expect(caster.isBlocked(spell('quickHands'))).toBe(true);
    game.toggleTask(game.tasks.find(({ id }) => id === 'process.log4')!);
    const { processed } = game.deedState().totals;
    const speed = game.loopSeconds(game.activeTask()!);
    cast('quickHands');
    const loops = Math.floor(SPELL_WORTH[3] / speed);
    expect(game.loopsDone()).toBe(loops);
    expect(game.deedState().totals.processed).toBeGreaterThan(processed);
    cast('allHands');
    expect(game.loopsDone()).toBeGreaterThan(2 * loops);

    const waiting = wisps.waiting();
    cast('littleLight');
    expect(wisps.waiting()).toBe(waiting + 1);
    cast('knock');
    expect(moments.waiting()).not.toBe(null);
    expect(caster.isBlocked(spell('knock'))).toBe(true);

    expect(caster.isBlocked(spell('softGround'))).toBe(true);
    game.startDig(RUINS[0], false);
    const known = game.dig()!.known.length;
    cast('softGround');
    expect(game.dig()!.known.length).toBe(known + 3);
    const leads = archaeology.leads();
    cast('pointer');
    expect(archaeology.leads()).toBe(leads + 1);

    expect(caster.isBlocked(spell('candleEnd'))).toBe(true);
    prestige.rewrites.set(1);
    prestige.candles.set(1);
    cast('candleEnd');
    expect(prestige.candles()).toBeCloseTo(1.25);

    game.owned.update((all) => ({ ...all, herbGarden: 0 }));
    expect(caster.isBlocked(spell('oneMoreBrick'))).toBe(true);
    game.addBuilding(game.buildingLines[0].tiers[0]);
    cast('oneMoreBrick');
    expect(game.owned()[game.buildingLines[0].tiers[0].id]).toBe(2);

    const foraging = game.xp().foraging;
    game.xp.update((xp) => ({ ...xp, foraging: foraging / 2 }));
    cast('secondLook');
    expect(game.xp().foraging).toBeGreaterThan(foraging / 2);
    const cap = game.caps().log1;
    cast('lockedDoor');
    expect(game.caps().log1).toBeCloseTo(cap * 2);
    expect(familiars.companion()).toBe(null);
    expect(caster.isBlocked(spell('fastFriends'))).toBe(true);
  });

  it('should cast two others with Surprise me, but never itself', () => {
    spells.load({ known: ['surprise', 'goodSoil', 'windfall'] });
    caster.cast(spell('surprise'));
    expect(game.deedState().totals.cast).toBe(3);
    const text = game.log().join();
    expect(text).toContain('Good soil');
    expect(text).toContain('Windfall');
  });

  it('should never take runes for a spell that would do nothing', () => {
    const refuses = (id: SpellId, reason: string) => {
      spells.rest.set(0);
      const before = game.amounts();
      caster.cast(spell(id));
      expect(game.amounts(), id).toEqual(before);
      expect(spells.rest(), id).toBe(0);
      expect(caster.describe(spell(id))).toContain(reason);
    };
    // There's no other spell, and then only one that can't be cast either.
    spells.load({ known: ['surprise'] });
    refuses('surprise', 'None of your other spells');
    spells.load({ known: ['surprise', 'quickHands'] });
    refuses('surprise', 'None of your other spells');

    knowAll();
    game.startDig(RUINS[0], false);
    TestBed.inject(ArchaeologyService).showFinds(1_000);
    refuses('softGround', 'everything in your dig');

    const potions = TestBed.inject(PotionService);
    const [potion] = POTIONS;
    potions.drink(potion, 0, 1);
    expect(caster.canCast(spell('deepBottle'))).toBe(true);
    // A second of room would be as much of a waste as none.
    for (const room of [0, 1]) {
      potions.secondsLeft.set({ [potionKey(potion, 0)]: MOST_POTION_SECONDS - room });
      refuses('deepBottle', 'any longer');
    }

    const view = TestBed.inject(ViewState);
    view.tutorial.set('on');
    refuses('knock', 'until the tutorial is over');
    view.tutorial.set('off');
    expect(caster.canCast(spell('knock'))).toBe(true);
  });

  it('should still let the player try a row when no spells are left, for the secrets', () => {
    knowAll();
    for (const row of ['PPP', 'PWMWP']) {
      expect(caster.attempt(row)).toMatchObject({ runes: row, found: null });
      expect(spells.tried()).toContain(row);
      expect(caster.attempt(row)).toBe(null);
    }
  });

  it('should let one spell cast itself once the player knows enough', () => {
    spells.load({ known: SPELLS.slice(0, SELF_CASTING - 1).map(({ id }) => id) });
    spells.chooseSelf('goodSoil');
    expect(spells.self()).toBe(null);
    spells.load({ known: SPELLS.slice(0, SELF_CASTING).map(({ id }) => id) });
    spells.chooseSelf('goodSoil');
    TestBed.tick();
    expect(game.deedState().totals.cast).toBe(1);
    TestBed.tick();
    expect(game.deedState().totals.cast).toBe(1);
    spells.rest.set(0);
    TestBed.tick();
    expect(game.deedState().totals.cast).toBe(2);
  });

  it('should keep the spells through a rewrite and forget them in a reset', () => {
    knowAll();
    TestBed.inject(PrestigeService).canRewrite = () => true;
    game.rewrite();
    expect(spells.known().length).toBe(SPELLS.length);
    // Everything costs only the first runes again.
    expect(caster.cost('PWM')).toEqual({ plantRune1: 1, woodRune1: 1, metalRune1: 1 });
    game.reset();
    expect(spells.known()).toEqual([]);
  });

  it('should read a broken save without trouble', () => {
    spells.load({
      known: ['nonsense', 'goodSoil'],
      tried: ['PPP', 'PPP', 'XYZ', 4],
      rest: 1e9,
    } as never);
    expect(spells.known()).toEqual([spell('goodSoil')]);
    expect(spells.tried()).toEqual(['PPP']);
    expect(spells.rest()).toBe(SPELL_REST / LEAST_POWER);
  });

  it('should cast in the best runes that the player has enough of', () => {
    knowAll();
    expect(caster.cost('PWP')).toEqual({ plantRune4: 4, woodRune4: 2 });
    game.amounts.update((all) => ({ ...all, plantRune4: 3, woodRune3: 0 }));
    expect(caster.tierFor('PWP')).toBe(2);
    expect(caster.cost('PWP')).toEqual({ plantRune2: 2, woodRune2: 1 });
    // Without enough of any, the price is that of the best ones.
    giveEverything(0);
    expect(caster.tierFor('PWP')).toBe(4);
    expect(caster.canCast(spell('goodSoil'))).toBe(false);
  });

  it('should bring what belongs to the tier of the runes that the player chose', () => {
    knowAll();
    spells.tier.set(2);
    const before = game.amounts();
    caster.cast(spell('goodSoil'));
    const after = game.amounts();
    expect(after.plant2).toBeGreaterThan(before.plant2);
    expect(after.plant4).toBe(before.plant4);
    expect(after.plantRune2).toBe(before.plantRune2 - 2);
    expect(after.plantRune4).toBe(before.plantRune4);

    // It never goes past what the player can carve, also after they start again.
    spells.tier.set(27);
    expect(caster.tierFor('PWP')).toBe(4);
    game.save();
    start();
    expect(spells.tier()).toBe(27);
    spells.load({ tier: 99 as never });
    expect(spells.tier()).toBe(null);
  });

  it('should do less in lower runes, or make the player rest for longer', () => {
    knowAll();
    game.toggleTask(game.tasks.find(({ id }) => id === 'process.log1')!);
    expect(caster.describe(spell('quickHands'))).toContain('2 minutes');
    expect(caster.restAfter(spell('littleLight'))).toBe(SPELL_REST);
    spells.tier.set(2); // two tiers below the best
    expect(caster.describe(spell('quickHands'))).toContain('1.6 minutes');
    expect(caster.restAfter(spell('quickHands'))).toBe(SPELL_REST);
    expect(caster.restAfter(spell('littleLight'))).toBeCloseTo(SPELL_REST / 0.8);
    caster.cast(spell('littleLight'));
    expect(spells.rest()).toBeCloseTo(SPELL_REST / 0.8);
    spells.tier.set(1);
    expect(caster.isBlocked(spell('oldForNew'))).toBe(true);
    // A rune far below the best one still does something.
    reachLevel(200);
    expect(caster.power('PWM', 1)).toBe(LEAST_POWER);
    spells.tier.set((caster.mostTier() - 5) as Tier);
    expect(caster.describe(spell('quickHands'))).toContain('Does 1 minute of');
  });

  it('should let the player choose the runes on the screen', () => {
    knowAll();
    const fixture = TestBed.createComponent(SpellBook);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    const picker = page.querySelector<HTMLSelectElement>('app-rune-tier select')!;
    expect([...picker.options].map(({ value }) => value)).toEqual(['', '4', '3', '2', '1']);
    picker.value = '2';
    picker.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(spells.tier()).toBe(2);
    expect(page.querySelector('.card .tier')!.textContent).toBe('Tier 2');
    expect(page.textContent).toContain('of rest after it');
  });

  it('should count the runes that a spell really takes when one kind lags behind', () => {
    knowAll();
    game.xp.update((xp) => ({ ...xp, woodcutting: xpForLevel(5) }));
    game.amounts.update((all) => ({ ...all, woodRune4: 0, woodRune2: 9 }));
    const fixture = TestBed.createComponent(SpellBook);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    const option = page.querySelector('app-rune-tier option[value="4"]')!;
    expect(option.textContent).toContain('9 wood (tier 2)');
    expect(caster.tierFor('PWP')).toBe(4);
    expect(caster.cost('PWP')).toEqual({ plantRune4: 4, woodRune2: 1 });
  });

  it('should say exactly how much of a candle a weak spell gives', () => {
    knowAll();
    const prestige = TestBed.inject(PrestigeService);
    prestige.rewrites.set(1);
    prestige.candles.set(1);
    spells.tier.set(3);
    expect(caster.describe(spell('candleEnd'))).toBe('22.5% of a candle');
    caster.cast(spell('candleEnd'));
    expect(prestige.candles()).toBeCloseTo(1.225);
  });

  it('should let the player try runes on the screen', () => {
    const fixture = TestBed.createComponent(SpellBook);
    const page = fixture.nativeElement as HTMLElement;
    const refresh = () => fixture.detectChanges();
    refresh();
    const runes = () => [...page.querySelectorAll<HTMLButtonElement>('.row button')];
    const tryIt = () => page.querySelector<HTMLButtonElement>('.bench .special')!;
    expect(runes().length).toBe(3);
    tryIt().click();
    refresh();
    expect(page.textContent).toContain('only one rune is wrong');
    expect(page.querySelectorAll('.tried li').length).toBe(1);
    expect(tryIt().disabled).toBe(true);
    runes()[2].click(); // wood
    runes()[2].click(); // metal
    refresh();
    expect(tryIt().disabled).toBe(false);
    tryIt().click();
    refresh();
    expect(page.textContent).toContain('You’ve discovered Overflow');
    expect(page.textContent).toContain('Your spells: 1 of 24');
    page.querySelector<HTMLButtonElement>('.cards .card')!.click();
    refresh();
    expect(page.textContent).toContain('You need to rest');
  });
});

import { TestBed } from '@angular/core/testing';
import { Character } from './character';
import { GameService } from './game.service';
import { DivinityService } from './divinity.service';
import { SEAT_IDS, SeatId } from './divinity.data';
import { MOMENTUM_SECONDS, MomentumService } from './momentum.service';
import { WakingService } from './waking.service';
import { STORES } from './storage.data';
import {
  FORM_IDS,
  MARK_IDS,
  MOST_STEPS,
  SIGN_BOOST,
  keepsakeEffects,
  signCost,
  stepCost,
} from './keepsake.data';
import { KeepsakeService } from './keepsake.service';
import { CHAPTER_TEXTS } from './chapter-texts.data';
import { ENDING_IDS, EndingId } from './endings.data';
import { KEEPSAKE_AFTER, tellKeepsake, withLegend } from './keepsake-story.data';
import { LAST_ENDINGS } from './last-ending.data';
import { TIMES } from './lodge-texts.data';
import { CHAPTERS } from './story.data';
import { laterScene } from './waking-scene.data';
import { SIGNS, awakeNote } from './keepsake-signs.data';
import { FORMS, MARKS, STEP_NOTES } from './keepsake-texts.data';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { SpellService } from './spell.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';
import { WaitingService } from './waiting.service';
import { WispService } from './wisp.service';

describe('The keepsake', () => {
  let game: GameService;
  let keepsake: KeepsakeService;
  let prestige: PrestigeService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [Character] });
    game = TestBed.inject(GameService);
    keepsake = TestBed.inject(KeepsakeService);
    prestige = TestBed.inject(PrestigeService);
  };
  /** Opens this many seals and pays for all the steps. */
  const workOn = (steps: number) => {
    prestige.seals.set(steps);
    for (let step = keepsake.steps(); step < steps; step++) {
      game.amounts.update((amounts) => ({ ...amounts, ...stepCost(step) }));
      game.workOnKeepsake();
    }
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should have a step and a note for each seal, and words for everything', () => {
    expect(MOST_STEPS).toBe(SEALS.length);
    expect(STEP_NOTES).toHaveLength(MOST_STEPS + 1);
    expect(FORMS.map(({ id }) => id)).toEqual([...FORM_IDS]);
    expect(MARKS.map(({ id }) => id).sort()).toEqual([...MARK_IDS].sort());
    // There are always three marks to choose from.
    expect(MARK_IDS.length - (MOST_STEPS - 1)).toBeGreaterThanOrEqual(3);
  });

  it('should fit in the smallest stores', () => {
    for (let step = 0; step < MOST_STEPS; step++) {
      for (const [id, amount] of Object.entries(stepCost(step))) {
        expect(amount).toBeLessThan(game.caps()[id as 'plank1']);
      }
    }
    expect(STORES.length).toBeGreaterThan(0);
  });

  it('should be one step for each open seal, and cost its materials', () => {
    expect(game.keepsakeCost()).toBeNull();
    prestige.seals.set(1);
    expect(game.keepsakeCost()).toEqual(stepCost(0));
    game.workOnKeepsake();
    expect(keepsake.steps()).toBe(0); // nothing to pay with

    game.amounts.update((amounts) => ({ ...amounts, ...stepCost(0) }));
    game.workOnKeepsake();
    expect(keepsake.steps()).toBe(1);
    expect(game.amounts().plank2).toBe(0);
    expect(game.keepsakeCost()).toBeNull();
  });

  it('should make everything a little better, and more of what its form is good at', () => {
    workOn(3);
    const speed = () => prestige.effects().taskSpeed;
    const base = prestige.effects().gathering;
    game.shapeKeepsake('sickle', 'a sickle');
    expect(prestige.effects().gathering / base).toBeCloseTo(1.09);
    expect(keepsakeEffects(3, 'sickle').taskSpeed).toBeCloseTo(1.03);
    expect(keepsakeEffects(7, 'pen').researchCost).toBeCloseTo(0.79);
    expect(speed()).toBeGreaterThanOrEqual(1.03);
  });

  it('should take another form once in each telling', () => {
    workOn(1);
    game.shapeKeepsake('pen', 'a pen');
    game.shapeKeepsake('spade', 'a spade');
    expect(keepsake.form()).toBe('spade');
    game.shapeKeepsake('pen', 'a pen');
    expect(keepsake.form()).toBe('spade');
    keepsake.startTelling();
    game.shapeKeepsake('pen', 'a pen');
    expect(keepsake.form()).toBe('pen');
  });

  it('should have room for one mark after each step, and offer the others again', () => {
    expect(keepsake.offer()).toEqual([]);
    workOn(2);
    const [first, second, third] = keepsake.offer();
    game.markKeepsake(second, '', '');
    expect(keepsake.offer()).toEqual(expect.arrayContaining([first, third]));
    game.markKeepsake(second, '', '');
    expect(keepsake.marks()).toEqual([second]);
    game.markKeepsake(first, '', '');
    expect(keepsake.offer()).toEqual([]);
  });

  it('should change a rule with each mark', () => {
    const has = (id: (typeof MARK_IDS)[number]) => {
      keepsake.steps.set(1);
      keepsake.marks.set([id]);
    };
    const rest = TestBed.inject(SpellService).restLength();
    has('groove');
    expect(TestBed.inject(SpellService).restLength()).toBeCloseTo(rest * 0.8);

    keepsake.marks.set([]);
    const space = game.spaceBonus();
    has('pocket');
    expect(game.spaceBonus()).toBeCloseTo(space * 1.1);

    const ritual = prestige.ritualLength();
    has('wick');
    expect(prestige.ritualLength()).toBe(ritual + 120);

    const words = prestige.shareWords(1e6);
    has('corner');
    expect(prestige.shareWords(1e6).folios).toBe(words.folios + 1);
    expect(prestige.shareWords(1e6).footnotes).toBe(words.footnotes);

    const trips = prestige.effects().trips;
    has('compass');
    expect(prestige.effects().trips).toBeCloseTo(trips * 1.1);

    const wisps = TestBed.inject(WispService);
    TestBed.inject(ViewState).tutorial.set('off');
    has('perch');
    wisps.load({ waiting: 0, secondsToNext: 100 });
    wisps.pass(49);
    expect(wisps.waiting()).toBe(0);
    wisps.pass(1);
    expect(wisps.waiting()).toBe(1);
  });

  it('should stay when the player rewrites, with the packed satchel', () => {
    workOn(1);
    game.shapeKeepsake('staff', 'a staff');
    keepsake.marks.set(['satchel']);
    vi.spyOn(prestige, 'canRewrite').mockReturnValue(true);
    game.rewrite();
    expect(keepsake.steps()).toBe(1);
    expect(keepsake.form()).toBe('staff');
    expect(game.amounts()).toMatchObject({ cloth1: 100, plank1: 100, bar1: 100 });
  });

  it('should be in the save', () => {
    workOn(2);
    game.shapeKeepsake('hammer', 'a hammer');
    game.markKeepsake(keepsake.offer()[0], '', '');
    keepsake.rename('  Old Faithful ');
    keepsake.wood.set(1);
    const saved = keepsake.save();
    game.save();
    start();
    expect(keepsake.save()).toEqual(saved);
    expect(keepsake.name()).toBe('Old Faithful');
  });

  it('should give an older save the steps of its seals', () => {
    prestige.seals.set(4);
    const data = JSON.parse(game.backup());
    delete data.keepsake;
    game.restore(JSON.stringify(data));
    expect(keepsake.steps()).toBe(4);
    expect(keepsake.form()).toBeNull();
    expect(keepsake.offer()).toHaveLength(3);
    expect(TestBed.inject(WaitingService).things()[0].text).toContain('form');
  });

  it('should leave out what can’t be right in a save', () => {
    keepsake.load({
      steps: 99,
      form: 'crown' as never,
      wood: 80 as never,
      metal: NaN as never,
      marks: ['perch', 'perch', 'nonsense'] as never,
      name: 'x'.repeat(200),
    });
    expect(keepsake.steps()).toBe(MOST_STEPS);
    expect(keepsake.form()).toBeNull();
    expect(keepsake.wood()).toBe(21);
    expect(keepsake.metal()).toBe(1);
    expect(keepsake.marks()).toEqual(['perch']);
    expect(keepsake.name()).toHaveLength(24);
  });

  /** A later book, with these gods, and a keepsake that is finished as far as the first book goes. */
  const laterBook = (...seats: SeatId[]) => {
    TestBed.inject(WakingService).wakings.set(seats.length);
    TestBed.inject(DivinityService).past.set(seats.map((seat) => ({ name: '', score: 65, seat })));
    keepsake.steps.set(MOST_STEPS);
    keepsake.form.set('staff');
    keepsake.isAwake.set(true);
  };
  const sign = (seat: SeatId) => {
    game.amounts.update((amounts) => ({ ...amounts, ...game.signCost() }));
    game.addSign(seat, '', '');
  };

  it('should have a sign for every seat, at a price that fits in the smallest stores', () => {
    expect(SIGNS.map(({ id }) => id)).toEqual([...SEAT_IDS]);
    for (let signs = 0; signs < SIGNS.length; signs++) {
      for (const [id, amount] of Object.entries(signCost(signs))) {
        expect(amount).toBeLessThan(game.caps()[id as 'plank1']);
      }
      expect(awakeNote(signs)).not.toBe(awakeNote(SIGNS.length));
    }
  });

  it('should wake up with the player, and get one more mark', () => {
    workOn(MOST_STEPS);
    keepsake.shape('staff');
    while (keepsake.offer().length > 0) keepsake.choose(keepsake.offer()[0]);
    const before = prestige.effects().xp;
    const waking = TestBed.inject(WakingService);
    vi.spyOn(game, 'canWake').mockReturnValue(true);
    vi.spyOn(game as unknown as { pay: () => boolean }, 'pay').mockReturnValue(true);
    vi.spyOn(waking, 'wake').mockImplementation(() => undefined);
    game.wake();
    expect(keepsake.isAwake()).toBe(true);
    expect(prestige.effects().xp / before).toBeCloseTo(1.08 / 1.07);
    expect(keepsake.offer().length).toBeGreaterThan(0);
  });

  it('should take one sign from each god, which makes everything faster', () => {
    laterBook('weather', 'bones');
    const before = prestige.effects();
    expect(game.newSigns()).toEqual(['weather', 'bones']);
    game.addSign('weather', '', '');
    expect(keepsake.signs()).toEqual([]); // nothing to pay with
    sign('breath');
    expect(keepsake.signs()).toEqual([]); // no such god
    sign('weather');
    sign('bones');
    expect(keepsake.signs()).toEqual(['weather', 'bones']);
    expect(game.signCost()).toBeNull();
    const after = prestige.effects();
    expect(after.xp / before.xp).toBeCloseTo(SIGN_BOOST ** 2);
    expect(after.trips / before.trips).toBeCloseTo(SIGN_BOOST ** 2);
    expect(after.rareFinds / before.rareFinds).toBeCloseTo(1.25);
    expect(after.itemCost / before.itemCost).toBeCloseTo(0.8);
  });

  it('should change a rule with the signs that have no numbers', () => {
    laterBook('hearth', 'shadow', 'breath');
    expect(game.mostAwaySeconds()).toBe(12 * 3_600);
    for (const seat of ['hearth', 'shadow', 'breath'] as const) sign(seat);
    expect(game.mostAwaySeconds()).toBe(24 * 3_600);
    const momentum = TestBed.inject(MomentumService);
    momentum.add('dig');
    expect(momentum.left()).toEqual({ dig: 2 * MOMENTUM_SECONDS });
    vi.spyOn(prestige, 'canRewrite').mockReturnValue(true);
    game.rewrite();
    expect(game.amounts().mana).toBe(game.caps().mana);
  });

  it('should let the player choose the marks again once in each book', () => {
    laterBook('sleep');
    keepsake.marks.set(['perch', 'hand']);
    game.clearKeepsakeMarks();
    expect(keepsake.marks()).toHaveLength(2);
    keepsake.startBook();
    game.clearKeepsakeMarks();
    expect(keepsake.marks()).toEqual([]);
    expect(keepsake.offer()).toHaveLength(3);
    game.clearKeepsakeMarks();
    expect(keepsake.canRemark()).toBe(false);
  });

  it('should keep its signs in the save, and give an older save those of all its gods', () => {
    laterBook('sleep', 'doors', 'name');
    sign('doors');
    const data = JSON.parse(game.backup());
    game.restore(JSON.stringify(data));
    expect(keepsake.signs()).toEqual(['doors']);
    expect(keepsake.isAwake()).toBe(true);
    delete data.keepsake.signs;
    game.restore(JSON.stringify(data));
    expect(keepsake.signs()).toEqual(['sleep', 'doors', 'name']);
  });

  it('should be in the story under its own name and form', () => {
    const tell = (text: string) => tellKeepsake(text, keepsake);
    expect(tell('{Keepsake} is {legend}')).toBe('The burnt stick is a burnt stick');
    keepsake.steps.set(2);
    keepsake.form.set('staff');
    expect(tell('{Keepsake} is {legend}')).toBe(
      'Your keepsake is a staff that was a burnt stick at first',
    );
    keepsake.rename('old Faithful');
    expect(tell('{Keepsake}, {keepsake}, {legend}')).toBe(
      'Old Faithful, old Faithful, a staff called old Faithful',
    );
    expect(tell('{guesses}')).toBe('a hammer, and others say a lantern');

    const night = { people: 7, gods: SEAT_IDS.slice(0, 6), name: '' };
    const all = [
      ...ENDING_IDS.flatMap((id) => LAST_ENDINGS[id](night).map(({ text }) => text)),
      ...ENDING_IDS.flatMap((id) =>
        CHAPTERS.flatMap(({ title }) => withLegend(title, CHAPTER_TEXTS[title], id)),
      ),
      ...laterScene('Wren'),
      ...TIMES.flatMap(({ text }) => text),
    ];
    expect(all.filter((text) => text.includes('{')).length).toBeGreaterThan(20);
    for (const text of all) expect(tell(text)).not.toMatch(/[{}]|undefined/);
  });

  it('should become part of the world in the better endings', () => {
    const night = { people: 9, gods: [...SEAT_IDS], name: '' };
    const words = (id: EndingId) =>
      LAST_ENDINGS[id](night)
        .map(({ text }) => text)
        .join(' ');
    expect(words('moderate')).toContain('will hold {keepsake}');
    expect(words('good')).toContain('The cycle is over');
    expect(words('utopian')).toContain('The cycle is over');
    expect(words('utopian')).toContain('So it was you');
    for (const id of ['moderate', 'good', 'utopian'] as const) {
      expect(withLegend('What everybody knows', ['a', 'b'], id)).toHaveLength(3);
      expect(KEEPSAKE_AFTER[id]).toBeTruthy();
    }
    expect(withLegend('What everybody knows', ['a', 'b'], null)).toHaveLength(2);
  });

  it('should have a screen after the first rewrite, and not before', async () => {
    vi.useRealTimers(); // the browser fetches this screen late
    start();
    const fixture = TestBed.createComponent(Character);
    const page: HTMLElement = fixture.nativeElement;
    await fixture.whenStable();
    expect(page.querySelector('[data-tour="area.keepsake"]')).toBeNull();
    workOn(1);
    TestBed.inject(ViewState).characterArea.set('keepsake');
    await fixture.whenStable();
    await vi.waitUntil(() => page.querySelector('app-keepsake-bench h2'), 10_000);
    const cards = [...page.querySelectorAll<HTMLButtonElement>('.cards button')];
    cards.find((card) => card.textContent!.includes('Lantern'))!.click();
    await fixture.whenStable();
    expect(keepsake.form()).toBe('lantern');
    expect(page.querySelectorAll('.colours')).toHaveLength(2);
  });
});

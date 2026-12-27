import { TestBed } from '@angular/core/testing';
import { Character } from './character';
import { GameService } from './game.service';
import { STORES } from './storage.data';
import { FORM_IDS, MARK_IDS, MOST_STEPS, keepsakeEffects, stepCost } from './keepsake.data';
import { KeepsakeService } from './keepsake.service';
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
    await vi.waitUntil(() => page.querySelector('app-keepsake-bench h2'));
    const cards = [...page.querySelectorAll<HTMLButtonElement>('.cards button')];
    cards.find((card) => card.textContent!.includes('Lantern'))!.click();
    await fixture.whenStable();
    expect(keepsake.form()).toBe('lantern');
    expect(page.querySelectorAll('.colours')).toHaveLength(2);
  });
});

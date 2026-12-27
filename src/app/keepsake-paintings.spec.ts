import { TestBed } from '@angular/core/testing';
import { Buildings } from './buildings';
import { CHAPTER_PAINTINGS } from './chapter-paintings.data';
import { SEAT_IDS } from './divinity.data';
import { DivinityService } from './divinity.service';
import { ENDING_IDS } from './endings.data';
import { FORM_IDS, KeepsakeLook, MOST_STEPS } from './keepsake.data';
import { BURNT_STICK, greatTree, keepsake, placed, youngTree } from './keepsake-props';
import { KeepsakeService } from './keepsake.service';
import { LAST_ENDINGS } from './last-ending.data';
import { kitchen, lodgePainting, lodgeRoom, passingOn } from './lodge-paintings.data';
import { MORNING } from './test-time';
import { ValleyView } from './valley-view';
import { WakingService } from './waking.service';
import { wakingHill } from './waking-hill.data';

describe('The keepsake in the paintings', () => {
  const drawn = (painting: unknown) => JSON.stringify(painting);
  const lantern: KeepsakeLook = {
    form: 'lantern',
    steps: MOST_STEPS,
    wood: 5,
    metal: 4,
    signs: [...SEAT_IDS],
    isAwake: true,
  };
  const pen: KeepsakeLook = { ...lantern, form: 'pen' };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    TestBed.configureTestingModule({ imports: [Buildings, ValleyView] });
  });
  afterEach(() => vi.useRealTimers());

  it('should look different in every form, colour and with every sign', () => {
    const looks: KeepsakeLook[] = [
      BURNT_STICK,
      ...FORM_IDS.map((form) => ({ ...lantern, form })),
      { ...lantern, wood: 6 },
      { ...lantern, metal: 6 },
      ...SEAT_IDS.map((seat) => ({ ...lantern, signs: [seat] })),
    ];
    const all = looks.map((look) => drawn(keepsake(look, 50)));
    expect(new Set(all).size).toBe(looks.length);
    for (const each of all) expect(each).not.toMatch(/NaN|undefined|null/);
  });

  it('should be in the Waking, in the lodge and in every ending', () => {
    const night = { people: 9, gods: SEAT_IDS.slice(0, 8), name: 'Wren' };
    const paintings: ((look: KeepsakeLook) => unknown)[] = [
      (look) => wakingHill(look, false),
      (look) => wakingHill(look, true),
      (look) => CHAPTER_PAINTINGS['What the others left'](look),
      (look) => CHAPTER_PAINTINGS['Mythwood'](look),
      (look) => CHAPTER_PAINTINGS['The night before'](look),
      (look) => CHAPTER_PAINTINGS['The Waking'](look),
      (look) => lodgePainting(1, look),
      (look) => lodgeRoom(3, ['breath'], { look }),
      (look) => passingOn(look),
      (look) => kitchen(true, look),
      ...ENDING_IDS.map((id) => (look: KeepsakeLook) => LAST_ENDINGS[id](night, look)),
    ];
    for (const paint of paintings) {
      expect(drawn(paint(lantern))).not.toBe(drawn(paint(pen)));
      expect(drawn(paint(lantern))).not.toMatch(/NaN|undefined/);
    }
    // Before the first Waking there are no signs on it, and it doesn't shine.
    const before = { ...lantern, signs: [], isAwake: false };
    expect(keepsake(before, 50).some(({ soft }) => soft)).toBe(false);
  });

  it('should give the tree the colour of its wood and its metal, and the signs of the gods', () => {
    for (const tree of [youngTree, greatTree]) {
      const looks = [lantern, { ...lantern, wood: 9 }, { ...lantern, metal: 9 }] as const;
      expect(new Set(looks.map((look) => drawn(tree(look)))).size).toBe(looks.length);
      const few = tree({ ...lantern, signs: ['breath'] }).length;
      expect(tree(lantern).length).toBeGreaterThan(few);
    }
    const epilogue = CHAPTER_PAINTINGS['What everybody knows'];
    const endings = [null, 'good', 'utopian'] as const;
    expect(new Set(endings.map((id) => drawn(epilogue(lantern, id)))).size).toBe(3);
    expect(drawn(epilogue(lantern, 'moderate'))).toBe(drawn(epilogue(lantern)));
  });

  it('should make the great tree a mythwood tree, which is violet and not green', () => {
    const leaves = (tree: typeof youngTree) =>
      tree(lantern)
        .filter(({ line, colour }) => line === undefined && /^#[0-9a-f]{6}$/.test(colour))
        .map(({ colour }) => [1, 3, 5].map((at) => parseInt(colour.slice(at, at + 2), 16)));
    const isGreen = ([red, green, blue]: number[]) => green > red + 10 && green > blue + 10;
    expect(leaves(youngTree).some(isGreen)).toBe(true);
    expect(leaves((look) => greatTree({ ...look, signs: [] })).some(isGreen)).toBe(false);
  });

  it('should move an outline to another place and size', () => {
    expect(placed('M1 2L-3 4H5V.5z', 10, 20, 2)).toBe('M12 24L4 28H20V21z');
    expect(placed('M0 0l1-2h-3a2 4 0 1 0 4 0z', 10, 20, 0.5)).toBe(
      'M10 20l0.5 -1h-1.5a1 2 0 1 0 2 0z',
    );
  });

  it('should stand in the valley as a tree after the two best endings', () => {
    const waking = TestBed.inject(WakingService);
    const item = TestBed.inject(KeepsakeService);
    item.steps.set(MOST_STEPS);
    item.form.set('lantern');
    item.rename('Old Faithful');
    TestBed.inject(DivinityService).past.set([{ seat: 'breath', name: 'Wren', score: 90 }]);
    const look = () => {
      const view = TestBed.createComponent(ValleyView);
      const page = TestBed.createComponent(Buildings);
      view.detectChanges();
      page.detectChanges();
      const picture = (view.nativeElement as HTMLElement).querySelector('svg')!;
      expect(picture.innerHTML).not.toMatch(/NaN|undefined/);
      return {
        shapes: picture.querySelectorAll('.tints path').length,
        box: picture.getAttribute('viewBox'),
        words: (page.nativeElement as HTMLElement).textContent!,
      };
    };
    const before = look();
    expect(before.words).not.toContain('tree on the hill');
    waking.endings.set(['moderate']);
    expect(look().shapes).toBe(before.shapes);
    waking.endings.set(['moderate', 'good']);
    const good = look();
    expect(good.shapes).toBeGreaterThan(before.shapes);
    expect(good.box).toBe(before.box);
    expect(good.words).toContain('The young tree on the hill grew out of Old Faithful.');
    waking.endings.set(['moderate', 'good', 'utopian']);
    const best = look();
    expect(best.shapes).toBeGreaterThan(good.shapes);
    // It needs more sky.
    expect(best.box).toBe('0 -66 320 250');
    expect(best.words).toContain('Visitors from all ten valleys');
  });
});

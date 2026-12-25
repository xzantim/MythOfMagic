import { TestBed } from '@angular/core/testing';
import { LODGE, LodgeId, SCORE_LINES } from './divinity.data';
import { gatePainting } from './gate-painting.data';
import { LODGE_PAINTINGS, SEATS, lodgeRoom, parcels, passingOn } from './lodge-paintings.data';
import { TIMES } from './lodge-texts.data';
import { Painting } from './painting';
import { ScoreWheel } from './score-wheel';
import { WIDER_TABLE } from './seal-gifts.data';
import { LAMPS } from './waking.data';

describe('The pictures of the lodge', () => {
  const ranks = (count: (id: LodgeId) => number) =>
    Object.fromEntries(LODGE.map(({ id }) => [id, count(id)])) as Record<LodgeId, number>;
  const none = ranks(() => 0);
  const drawn = (painting: Painting) => JSON.stringify(painting.strokes);

  it('should have a painting for each text', () => {
    expect(LODGE_PAINTINGS).toHaveLength(TIMES.length + 1);
    const all = [...LODGE_PAINTINGS.map((paint) => paint()), passingOn(), parcels(WIDER_TABLE)];
    expect(new Set(all.map(drawn)).size).toBe(all.length);
    for (const painting of all) expect(drawn(painting)).not.toMatch(/NaN|undefined|null/);
  });

  it('should show everything that the player chooses in the room', () => {
    const empty = drawn(lodgeRoom(1, none));
    for (const { id } of LODGE) {
      const room = drawn(lodgeRoom(1, { ...none, [id]: 1 }));
      expect(room, id).not.toBe(empty);
      expect(room, id).not.toMatch(/NaN|undefined|null/);
    }
  });

  it('should light the lamps on the fence one by one', () => {
    const rooms = Array.from({ length: LAMPS + 1 }, (_, lamps) =>
      drawn(lodgeRoom(1, { ...none, lamps })),
    );
    expect(new Set(rooms).size).toBe(rooms.length);
  });

  it('should fill a chair for each book, until there are no more chairs', () => {
    const strokes = (books: number) => lodgeRoom(books, none).strokes.length;
    for (let books = 1; books < SEATS; books++) {
      expect(strokes(books + 1)).toBeGreaterThan(strokes(books));
    }
    expect(strokes(SEATS + 5)).toBe(strokes(SEATS));
  });

  it('should show each step on the hill', () => {
    const steps = [
      ...Array.from({ length: LAMPS }, (_, index) => ({ lit: index + 1 })),
      { lit: LAMPS, isDrawn: true },
      { lit: LAMPS, isDrawn: true, isBeaten: true },
    ].map((step) => drawn(gatePainting({ isDrawn: false, isBeaten: false, ...step })));
    expect(new Set(steps).size).toBe(steps.length);
    expect(steps.join()).not.toMatch(/NaN|undefined|null/);
  });

  it('should fill the wheel with what the book is worth', () => {
    const fixture = TestBed.createComponent(ScoreWheel);
    const show = (have: (most: number) => number) => {
      fixture.componentRef.setInput(
        'lines',
        SCORE_LINES.map((line) => ({ ...line, have: have(line.most) })),
      );
      fixture.detectChanges();
      const page: HTMLElement = fixture.nativeElement;
      return [
        page.querySelector('.sum')!.textContent,
        page.querySelectorAll('.got').length,
        page.querySelectorAll('.full').length,
      ];
    };
    expect(show(() => 0)).toEqual(['0', 0, 0]);
    expect(show(() => 1)).toEqual([expect.any(String), SCORE_LINES.length, 1]);
    expect(show((most) => most)).toEqual(['100', SCORE_LINES.length, SCORE_LINES.length]);
  });
});

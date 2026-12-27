import { TestBed } from '@angular/core/testing';
import { SCORE_LINES, SEAT_IDS } from './divinity.data';
import { gatePainting } from './gate-painting.data';
import { SEAT_DRAWINGS } from './lodge-drawings.data';
import {
  CUSHION,
  LODGE_PAINTINGS,
  kitchen,
  lodgeRoom,
  parcels,
  passingOn,
} from './lodge-paintings.data';
import { TIMES } from './lodge-texts.data';
import { Painting } from './painting';
import { ScoreWheel } from './score-wheel';
import { WIDER_TABLE } from './seal-gifts.data';
import { TripScene } from './trip-scene';
import { LAMPS } from './waking.data';
import { PLACES } from './wayfaring.data';

describe('The pictures of the lodge', () => {
  const drawn = (painting: Painting) => JSON.stringify(painting.strokes);

  it('should have a painting for each text', () => {
    expect(LODGE_PAINTINGS).toHaveLength(TIMES.length + 1);
    const all = [...LODGE_PAINTINGS.map((paint) => paint()), passingOn(), parcels(WIDER_TABLE)];
    expect(new Set(all.map(drawn)).size).toBe(all.length);
    for (const painting of all) expect(drawn(painting)).not.toMatch(/NaN|undefined|null/);
  });

  it('should have an emblem for each seat, and something in the room for each god', () => {
    const emblems = SEAT_IDS.map((id) => JSON.stringify(SEAT_DRAWINGS[id]));
    expect(new Set(emblems).size).toBe(SEAT_IDS.length);
    expect(emblems.join()).not.toMatch(/NaN|undefined|null/);
    const empty = drawn(lodgeRoom(1, []));
    for (const id of SEAT_IDS) {
      const room = drawn(lodgeRoom(1, [id]));
      expect(room, id).not.toBe(empty);
      expect(room, id).not.toMatch(/NaN|undefined|null/);
    }
  });

  it('should fill the nine chairs, and then no more', () => {
    const strokes = (people: number) => lodgeRoom(people, []).strokes.length;
    for (let people = 1; people < SEAT_IDS.length; people++) {
      expect(strokes(people + 1)).toBeGreaterThan(strokes(people));
    }
    expect(strokes(SEAT_IDS.length + 1)).toBe(strokes(SEAT_IDS.length));
  });

  it('should only show the moon of Moonwell Pass in the well', () => {
    const moonless = PLACES.filter((place) => {
      const fixture = TestBed.createComponent(TripScene);
      fixture.componentRef.setInput('place', place);
      fixture.detectChanges();
      return !(fixture.nativeElement as HTMLElement).querySelector('.moon');
    });
    expect(moonless.map(({ id }) => id)).toEqual(['moonwell']);
  });

  it('should show in the hall how the story ended', () => {
    const rooms = [
      lodgeRoom(2, ['breath']),
      lodgeRoom(2, ['breath'], { list: 'covered', front: CUSHION }),
      lodgeRoom(2, ['breath'], { front: CUSHION, isClear: true }),
      lodgeRoom(2, ['breath'], { list: 'gone', front: CUSHION, isClear: true }),
    ].map(drawn);
    expect(new Set(rooms).size).toBe(rooms.length);
    expect(rooms.join()).not.toMatch(/NaN|undefined|null/);
    expect(drawn(kitchen(true))).not.toBe(drawn(kitchen()));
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

import { faint, fence, gate, lodge, smallDream, starless } from './hill-props';
import { Painting } from './painting';
import {
  cloud,
  fade,
  fill,
  flat,
  glow,
  grass,
  hills,
  line,
  maker,
  mist,
  oval,
  put,
  sky,
  stars,
} from './painting-props';
import { dot } from './night-scene';
import { LAMPS } from './waking.data';

/** How things stand on the hill. */
export interface OnTheHill {
  /** How many lamps burn. */
  lit: number;
  /** Whether the tenth circle is there. */
  isDrawn: boolean;
  /** Whether the First Dream has come in. */
  isBeaten: boolean;
}

/**
 * The fence on the hill, at the tenth circle. It changes with the player: a lamp for each god in the lodge, a
 * gate once the circle is drawn, and stars again once the First Dream is no longer out there.
 */
export function gatePainting({ lit, isDrawn, isBeaten }: OnTheHill): Painting {
  const ground = 'M0 112C70 100 200 104 320 114V160H0z';
  return {
    strokes: flat([
      isBeaten ? sky('#1d2a66', '#e59a8a') : sky('#0b1034', '#454684'),
      stars(isBeaten ? 90 : 60, 21, 84),
      isBeaten
        ? [glow('#ffdca0', 214, 104, 130, 0.8, 44), cloud(250, 44, 1.1, '#ffc9a0', 0.4)]
        : [
            starless(226, 46, 84),
            // It is just possible to see that something is leaning there.
            faint(
              isDrawn ? 1 : 0.28 + lit * 0.05,
              fade('#1c2452', '#070916', 'M150 118C146 62 172 12 228 10s84 50 82 108z'),
              line('#6c79c4', 1.3, 'M151 108C150 60 174 13 228 11s80 44 81 97', 0.75),
              glow('#aab6ff', 228, 56, 60, 0.3, 34),
              fill(
                '#cbd4ff',
                oval(210, 56, 8, isDrawn ? 7 : 2) + oval(246, 56, 8, isDrawn ? 7 : 2),
              ),
              isDrawn
                ? [
                    fill('#0b0f28', dot(207, 59, 3.8) + dot(243, 59, 3.8)),
                    fill('#fff', dot(205.6, 57, 1.1) + dot(241.6, 57, 1.1)),
                  ]
                : [],
            ),
          ],
      hills(114, 7, 9, isBeaten ? '#5a5a8c' : '#232a54', isBeaten ? '#8a7494' : '#333a6c'),
      mist(118, isBeaten ? '#ffd9b0' : '#8f95d8', 0.35),
      put(50, 112, 0.9, lodge()),
      fade(isBeaten ? '#58775f' : '#3a5450', '#0f1b1b', ground),
      // The tenth circle runs along the ground, under the fence.
      isDrawn
        ? [
            line('#ffd98a', 4, oval(204, 150, 190, 26), 0.25),
            line('#fff0c4', 1.3, oval(204, 150, 190, 26)),
          ]
        : line('#ffd98a', 0.9, oval(204, 150, 190, 26), 0.12 + lit * 0.035),
      fence(116, 300, 140, LAMPS, lit),
      isDrawn ? put(231, 142, 1.12, gate(isBeaten)) : [],
      isBeaten
        ? [
            put(172, 150, 1.25, maker({ arms: 'out', shine: 0.6 })),
            put(206, 151, 1.3, smallDream()),
          ]
        : put(92, 152, 1.3, maker({ back: true, arms: 'up', shine: 0.35 })),
      grass(0, 320, 160, 9, '#0a1415', 8),
    ]),
    lights: [
      { x: isBeaten ? 148 : 119, y: isBeaten ? 100 : 96, size: isBeaten ? 11 : 20 },
      ...(isBeaten ? [{ x: 262, y: 116, size: 8 }] : []),
    ],
  };
}

/** The hill for the fight itself: wider, and cut off at the sides where there is no room for it. */
export const FIRST_DREAM_PLACE: Painting = {
  size: [520, 144],
  strokes: flat([
    put(
      0,
      0,
      1.625,
      fade('#090d2c', '#4a4488', 'M0 0H320V89H0z'),
      stars(110, 21, 62),
      glow('#6a78d8', 160, 44, 96, 0.5, 60),
      starless(160, 34, 50),
      hills(74, 7, 4, '#252c5a', '#3a3f74'),
      glow('#a9a6f0', 160, 78, 190, 0.35, 14),
    ),
    fade('#3a5450', '#0c1616', 'M0 118C130 106 390 106 520 118V144H0z'),
    put(384, 116, 0.56, lodge()),
    line('#ffd98a', 4, oval(260, 142, 210, 22), 0.22),
    line('#fff0c4', 1.2, oval(260, 142, 210, 22), 0.9),
    fence(100, 420, 130, LAMPS, LAMPS),
    grass(0, 520, 145, 8, '#081112', 8),
  ]),
};

/** The First Dream as tall as it can stand: a piece of the night, and the saddest eyes in it. */
export const FIRST_DREAM_LOOK: Painting = {
  size: [100, 100],
  isClear: true,
  strokes: flat([
    // Veils that hang behind it, and trail off.
    fade(
      '#5661b4',
      '#141a3c',
      'M4 92C-4 56 14 8 50 6s54 50 46 86L84 82l-8 14-12-12-12 15-12-14-12 13-10-13z',
      0.42,
    ),
    fade(
      '#39427f',
      '#0a0d20',
      'M9 88C2 54 20 10 50 9s48 45 41 79l-9-7-8 11-11-9-12 12-12-12-11 11-9-11z',
      0.8,
    ),
    fade(
      '#171d42',
      '#04050d',
      'M14 82C9 52 24 13 50 13s41 39 36 69l-8-4-8 9-10-8-10 10-10-10-10 9-8-9z',
    ),
    line('#8f9bea', 1.1, 'M14 76C11 50 25 13.500 50 13.500', 0.9),
    line('#8f9bea', 0.6, 'M50 13.500C74 14 87 44 86 72', 0.5),
    // Folds.
    line(
      '#4a56a4',
      0.8,
      'M27 80C23 66 25 58 28 50M40 86c-3-10-3-16-2-24M61 85c3-9 3-16 2-23M73 78c4-13 2-21 0-28',
      0.55,
    ),
    // The eyes.
    glow('#b9c4ff', 36, 42, 15, 0.6),
    glow('#b9c4ff', 64, 42, 15, 0.6),
    fade('#f4f6ff', '#9aa8ee', oval(36, 42, 7.6, 8.4) + oval(64, 42, 7.6, 8.4)),
    fade('#1a2150', '#070a1c', oval(37, 44.5, 4.8, 5.6) + oval(63, 44.5, 4.8, 5.6)),
    fill('#fff', dot(35, 41.5, 1.7) + dot(61, 41.5, 1.7) + dot(39, 47, 0.8) + dot(65, 47, 0.8)),
    // Brows that go up in the middle.
    line('#8f9bea', 1.3, 'M28 32q8-1 15-7M72 32q-8-1-15-7'),
    line('#8f9bea', 1.3, 'M45 58q5-4 10 0'),
    fade('#dfe8ff', '#8fa4f0', 'M31 51q-2.500 4 0 5.500 2.500-1.500 0-5.500z', 0.9),
  ]),
};

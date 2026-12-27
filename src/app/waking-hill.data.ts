import type { KeepsakeLook } from './keepsake.data';
import { keepsake } from './keepsake-props';
import type { Painting } from './painting';
import { fade, flat, glow, grass, maker, put } from './painting-props';

/**
 * The middle of the circles during the Waking: the player on their knees, and the keepsake beside them
 * in the grass. It lights up when they say the word.
 */
export const wakingHill = (look: KeepsakeLook, isLit: boolean): Painting => ({
  size: [320, 100],
  isClear: true,
  strokes: flat([
    glow('#ffe3a0', 160, 84, 150, isLit ? 0.9 : 0.5, 60),
    fade('#4d7358', '#18262600', 'M10 90C70 74 110 72 160 72s90 2 150 18q-60 10-150 10T10 90z'),
    grass(30, 290, 90, 8, '#2c4a3c', 6),
    put(
      146,
      88,
      1.7,
      maker({ pose: 'kneel', arms: isLit ? 'both' : undefined, shine: isLit ? 1 : 0.4 }),
    ),
    put(186, 90, 1, keepsake(look, 92, { lean: 78, shine: isLit ? 1 : 0 })),
    grass(60, 270, 99, 6, '#1d332c', 9),
  ]),
  lights: isLit
    ? [
        { x: 96, y: 40, size: 14 },
        { x: 236, y: 34, size: 12 },
        { x: 262, y: 58, size: 9 },
      ]
    : [],
});

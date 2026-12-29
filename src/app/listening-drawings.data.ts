import { dots } from './night-scene';

/*
 * The hill in the picture of the valley, with the Listening Temple on it, which grows with the stages.
 * This is in the first download. The rooms are in listening-scenes.data.ts, which loads late.
 */

/** A colour, and the shape that has it. */
export type Painted = [string, string];

export const STONE = '#8b949b';
export const LIT_STONE = '#a9b1b5';
export const DARK_STONE = '#4c565f';
export const HILL = 'color-mix(in srgb, var(--sky) 34%, #16222c)';
export const WOOD = '#6b4a2f';
export const DARK_WOOD = '#3f2b1d';
export const LAMP = '#ffdf95';

/** The hill in the picture of the whole valley, behind the towers. There are stones on it from the start. */
export function houseInValley(finished: number): {
  strokes: Painted[];
  light: string;
  /** How much more sky the picture needs, so that the top of it fits in. */
  above: number;
} {
  // There is more of the hill to see once the walls beside the gate are free.
  const ground =
    finished > 20
      ? 'M-24 84Q26 62 54 48q46-9 92 0 28 14 68 36z'
      : 'M0 80Q50 58 76 46q22-9 44 0 30 14 70 34z';
  const hill: Painted = [HILL, ground];
  if (finished === 0) {
    return {
      strokes: [
        hill,
        [STONE, 'M87 44l1-6 5-1 1 7zM96 43l2-3 4 1 1 3zM105 44v-9l4-1 1 10z'],
        [DARK_STONE, 'M91 44v-6l2-1 1 7zM108 44V34.500l1-.5 1 10z'],
      ],
      light: '',
      above: 0,
    };
  }
  // The gate grows out of the ground, up to twice as high as any tower.
  const top = 44 - Math.min(30, 9 + finished * 1.05);
  const strokes: Painted[] = [
    hill,
    [STONE, `M85 45V${top + 3}l3-2h5v44zM105 45V${top + 1}h5l3 2v42z`],
    [DARK_STONE, `M91 45V${top + 1}h2v44zM110.5 45V${top + 1.5}l2.500 1.500v42z`],
  ];
  if (finished >= 4) strokes.push([LIT_STONE, `M83 ${top + 3}v-5h32v5z`]);
  if (finished >= 5) strokes.push([DARK_WOOD, `M93 45V${top + 3}h12v42z`]);
  if (finished >= 11) {
    strokes.push(
      [DARK_STONE, 'M80 45h38l3 3H77zM76 49h46l3 3H73z'],
      [STONE, 'M78 47.500h42l1 1H77z'],
    );
  }
  if (finished >= 14) strokes.push([WOOD, `M80 ${top - 2}L99 ${top - 11} 118 ${top - 2}z`]);
  if (finished >= 20) strokes.push([LAMP, `M98 45V${top + 5}h2v40z`]);
  // The court, the tower of almanacs, the kitchen and the loft, each beside or behind the gate.
  const part = (from: number, to: number) => Math.min(1, (finished - from) / (to - from));
  const behind: Painted[] = [];
  if (finished > 20) {
    const wide = Math.round(22 * part(20, 34));
    behind.push(
      [DARK_STONE, `M${84 - wide} 50v-9h${32 + wide * 2}v9z`],
      [STONE, `M${83 - wide} 41v-2h${34 + wide * 2}v2z`],
    );
  }
  if (finished > 34) {
    const high = Math.round(8 + 30 * part(34, 46));
    behind.push(
      [STONE, `M118 45v-${high}h13v${high}z`],
      [DARK_STONE, `M127 45v-${high}h4v${high}zM116 ${45 - high}l8.500-7 8.500 7z`],
    );
  }
  if (finished > 46) {
    const high = Math.round(6 + 16 * part(46, 57));
    behind.push(
      [STONE, `M66 45v-${high}h18v${high}zM70 ${45 - high}v-9h4v9z`],
      [WOOD, `M64 ${45 - high}l11-7 11 7z`],
    );
  }
  if (finished > 57) {
    const high = Math.round(14 * part(57, 67));
    behind.push(
      [STONE, 'M84 45V12h32v33z'],
      [DARK_WOOD, `M80 13L100 ${10 - high} 120 13z`],
      [LAMP, dots(finished >= 66 ? 2.2 : 0, [100, 8])],
    );
  }
  if (finished > 76) {
    const wide = Math.round(20 * part(76, 84));
    behind.push([STONE, `M${62 - wide} 55v-9h${wide + 2}v9zM136 55v-9h${wide + 2}v9z`]);
  }
  if (finished > 84) {
    const high = Math.round(20 * part(84, 92));
    behind.unshift([STONE, `M88 14V${10 - high}h24v${4 + high}z`]);
  }
  if (finished > 92) {
    const high = Math.round(12 * part(92, 98));
    behind.unshift(
      [LIT_STONE, `M84-10v-${high}h32v${high}z`],
      [LAMP, finished >= 100 ? 'M93-22v-14h14v14z' : ''],
    );
  }
  strokes.splice(1, 0, ...behind);
  const lamps: [number, number][] = [
    ...(finished >= 31
      ? ([
          [66, 45],
          [134, 45],
        ] as [number, number][])
      : []),
    ...(finished >= 43
      ? ([
          [123, 14],
          [123, 24],
          [123, 34],
        ] as [number, number][])
      : []),
    ...(finished >= 52
      ? ([
          [72, 34],
          [79, 34],
        ] as [number, number][])
      : []),
    ...(finished >= 90 ? [[100, -4] as [number, number]] : []),
    ...(finished >= 100
      ? ([
          [96, -29],
          [100, -31],
          [104, -29],
        ] as [number, number][])
      : []),
    ...(finished >= 3 ? [[88.5, top + 9] as [number, number]] : []),
    ...(finished >= 12 ? [[109.5, top + 9] as [number, number]] : []),
    ...(finished >= 20 ? [[99, top - 5] as [number, number]] : []),
  ];
  return {
    strokes,
    light: dots(finished >= 20 ? 1.7 : 1.2, ...lamps),
    above: finished > 84 ? 42 : 0,
  };
}

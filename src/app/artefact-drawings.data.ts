import type { FindPart } from './find-paints.data';
import { away, disc, petals } from './picture-shapes';

/** One paw print: the pad and four toes. */
const paw = (x: number, y: number): string =>
  `M${x - 11} ${y + 8}q0-13 11-13t11 13q0 6-6 4-5-2-10 0-6 2-6-4z` +
  disc(x - 13, y - 7, 3.6, 5) +
  disc(x - 5, y - 14, 3.8, 5.4) +
  disc(x + 5, y - 14, 3.8, 5.4) +
  disc(x + 13, y - 7, 3.6, 5);

/** A small star with five points. */
const star = (x: number, y: number, far: number): string =>
  `M${Array.from({ length: 10 }, (_, n) => away(x, y, n * 36, n % 2 ? far * 0.45 : far)).join('L')}z`;

/**
 * The artefacts, by their ids. Each tile of the ground is 100 by 100 in a drawing. A drawing has to
 * reach into every tile of the artefact's shape, and stay out of the ones beside it. What it shows
 * has to fit its text in archaeology.data.ts and in examine-finds.data.ts. Nothing here may be blue
 * or a sheet of paper: that is how the player knows a piece of a blueprint.
 */
export const ARTEFACT_DRAWINGS: Record<string, FindPart[]> = {
  // A long horn spoon. The left side of its bowl is worn flat.
  spoon: [
    ['paper', 'M90 52C140 66 190 38 240 42L284 34', 15],
    ['paper-dark', 'M12 36c6-16 24-26 46-26 26 0 44 18 44 38 0 22-16 42-42 42L26 80z'],
    ['paper', 'M22 40c6-12 18-20 36-20 20 0 34 12 34 28 0 18-14 32-34 32L34 72z'],
    ['glint', 'M34 46c2-12 10-18 22-20-8 8-10 16-8 26z'],
    ['paper-dark', disc(283, 34, 12)],
    ['gold', 'M206 36l3 18M219 35l3 18', 5],
    ['paper-dark cut', 'M64 66q10 2 14-8M118 60q26 4 52-6M50 70l8-2', 1.6],
  ],
  // A clay lamp with a ring to carry it by.
  lamp: [
    ['clay-dark', 'M40 46C6 26 2 80 38 72', 11],
    [
      'clay',
      'M26 58c0-24 26-38 66-38 34 0 50 16 88 10 12 0 12 20 2 26-22 12-34 34-84 34-46 0-72-10-72-32z',
    ],
    ['clay-dark', 'M26 58c0 22 28 32 72 32 50 0 62-22 86-34-26 4-44 20-86 20-40 0-60-6-72-18z'],
    ['clay-dark', disc(92, 38, 36, 11)],
    ['wood-dark', disc(92, 38, 25, 6)],
    ['wood-dark', disc(173, 41, 10, 6)],
    ['wood-dark faint', 'M158 32q14-8 30 2v12q-16 8-30 0z'],
    ['glint', 'M34 56c2-10 10-18 22-22-8 8-10 14-10 22z'],
    ['clay-dark cut', 'M54 78l4 8M64 80l4 8M74 82l3 7M84 82l3 7M136 60q12-2 20-8', 2],
  ],
  // Three teeth of this comb are broken off, and a few red hairs are caught in it.
  comb: [
    [
      'paper',
      [0, 1, 2, 3, 4, 5, 6, 10]
        .map((n) => `M${15 + n * 16} 98h10v${88 - Math.abs(n - 5) * 2}h-10z`)
        .join('') + 'M127 98h10v22h-10zM143 98h10v16h-10zM159 98h10v20h-10z',
    ],
    ['paper-dark', 'M10 88C10 34 54 12 100 12s90 22 90 76v22H10z'],
    ['paper', 'M14 86C14 38 56 16 100 16s86 22 86 70v14H14z'],
    ['clay-dark cut', 'M30 82c10-16 24-16 34 0s24 16 36 0 24-16 36 0 22 14 34 0', 5],
    ['clay-dark cut', disc(100, 42, 11) + disc(66, 50, 7) + disc(134, 50, 7), 4],
    ['ruby', 'M70 60q-26 34 2 66t-6 62', 1.6],
    ['ruby', 'M84 92q50 22 34 54t24 44', 1.4],
    ['glint', 'M28 62c8-20 22-30 42-36-14 12-22 22-28 38z'],
  ],
  // The corner of a hearth. Nine circles are scratched along it with a nail.
  hearthstone: [
    ['stone-dark', 'M10 16l14-8h62l8 10-2 72 14 14 272-4 14 12-4 72-16 10H22l-12-10z'],
    ['stone', 'M10 16l14-8h58l6 10-2 78 14 14 272-4 12 10-4 60-12 8H22l-12-8z'],
    ['stone-light', 'M10 16l14-8h58l2 7-54 3-6 8-2 150-12-6z'],
    [
      'stone-dark cut',
      disc(54, 42, 15) +
        disc(52, 92, 14) +
        disc(52, 148, 17) +
        disc(100, 148, 14) +
        disc(146, 146, 17) +
        disc(194, 148, 15) +
        disc(242, 144, 18) +
        disc(292, 148, 16) +
        disc(344, 146, 21),
      3.5,
    ],
    ['clay-dark faint', 'M40 174q160-12 330 0v10H40z'],
    ['stone-dark cut', 'M88 62l-10 6M390 168l-14-10M120 112l6 10M268 182l6-10', 1.8],
  ],
  // A lead seal with an ear of wheat, still on its cord.
  sack: [
    ['wood', 'M88 40q28-26 52-4t50-18M88 60q26 24 52 8t50 12', 6],
    ['wood', 'M190 18l-12-6M190 18l-6 12M190 80l-14-2M190 80l-8 11', 3],
    ['stone-dark', disc(53, 52, 43)],
    ['stone', disc(51, 50, 41)],
    ['stone-dark cut', disc(51, 50, 33), 3],
    ['stone-light', 'M51 61V28', 4],
    // The word OURS.
    [
      'stone-light',
      'M34 66a4 5 0 1 0 .1 0M42 66v7q0 3 3.5 3t3.5-3v-7M54 76V66h3q3 0 3 2.7t-3 2.7h-3M57 71.4l3 4.6M69 67.5q-5-3-6 .5 0 2.5 3 3t3 3q-1 3.5-6 .5',
      2.2,
    ],
    [
      'stone-light',
      [0, 1, 2]
        .map(
          (n) =>
            `M51 ${56 - n * 9}q-14-1-14-11 13 1 14 11zM51 ${56 - n * 9}q14-1 14-11-13 1-14 11z`,
        )
        .join('') + 'M51 33q-6-6 0-13 6 7 0 13z',
    ],
    ['glint', 'M16 44c4-14 12-22 24-26-10 8-16 16-18 28z'],
  ],
  // A pewter lion, lying down. Its head is above its front paws.
  eel: [
    ['stone-dark', 'M244 108q42-10 46 20 2 20-14 26l-6-8q12-6 8-16-6-12-30-8z'],
    ['stone', 'M18 186v-68c0-16 14-22 30-22h110c74 0 120 20 124 62v28z'],
    ['stone-dark faint', 'M18 186v-14h190c-16-34 8-54 40-50 20 10 32 22 32 44v20z'],
    ['stone', 'M204 180c-4-34 18-48 42-48 20 0 32 18 32 48z'],
    [
      'stone-dark cut',
      'M206 174c0-28 16-36 38-36M76 106q6 34-2 64M112 108q6 30 2 44M150 110q8 26 4 40',
      2,
    ],
    [
      'stone-dark',
      'M52 8l10 8 12-4 5 11 12 2 0 12 10 8-5 11 6 11-10 8-1 12-12 1-6 11-11-4-10 8-10-8-11 4-6-11-12-1-1-12-10-8 6-11-5-11 10-8 0-12 12-2 5-11 12 4z',
    ],
    [
      'stone-light cut',
      'M52 14v10M34 18l4 10M70 18l-4 10M18 32l10 6M86 32l-10 6M10 54h11M94 54h-11M18 78l9-5M86 78l-9-5M34 94l5-9M70 94l-5-9',
      2.5,
    ],
    ['stone', 'M26 34a7 7 0 1 1 12-6zM78 34a7 7 0 1 0-12-6z'],
    [
      'stone-light',
      'M24 58c0-20 11-30 28-30s28 10 28 30c0 14-6 22-14 28-8 6-20 6-28 0-8-6-14-14-14-28z',
    ],
    ['stone', 'M46 40h12l2 26q-8 5-16 0z'],
    ['stone-light', 'M36 76c0-8 6-10 16-10s16 2 16 10-8 12-16 12-16-4-16-12z'],
    ['stone-dark', 'M44 64h16l-4 8h-8z'],
    ['stone-dark cut', 'M32 52q5-5 11 0M61 52q6-5 11 0M52 72v6M42 78q5 5 10 0 5 5 10 0', 3],
    ['stone-light', 'M10 176h58v12H10zM88 176h48v12H88zM200 176h90v12h-90z'],
    [
      'stone-dark cut',
      'M22 178v9M36 178v9M50 178v9M100 178v9M114 178v9M214 178v9M230 178v9M246 178v9',
      2,
    ],
    ['gold', 'M22 106c18 12 44 12 64-2', 5],
    ['gold', 'M44 118a8 8 0 1 0 16 0 8 8 0 1 0-16 0z'],
  ],
  // Tallies in chalk on a piece of slate, in its wooden frame.
  ledger: [
    ['wood-dark', 'M8 14l8-6h168l8 8v168l-8 8H16l-8-8z'],
    ['wood', 'M10 14l6-6h164l6 8-2 164-6 6H16l-6-6z'],
    ['stone-dark', 'M24 24h150v150H24z'],
    ['wood-dark cut', 'M16 30v60M16 118v50M184 40v70M40 182h60M120 182h50M50 16h70', 1.6],
    [
      'stone-light',
      [0, 1, 2]
        .flatMap((row) =>
          [0, 1, 2].slice(0, row === 2 ? 2 : 3).map((n) => {
            const [x, y] = [36 + n * 46, 36 + row * 34];
            return `M${x} ${y}v18M${x + 7} ${y}v18M${x + 14} ${y}v18M${x + 21} ${y}v18M${x - 4} ${y + 14}l30-10`;
          }),
        )
        .join(''),
      3.2,
    ],
    ['stone-light faint', 'M40 150q8-10 14 0t14-2 14 2 14-4', 3],
    ['glint', 'M28 28h22l-22 34z'],
  ],
  // A long steel pin, as straight as on the day that it was made. A hand is stamped into its head.
  pin: [
    ['stone-dark', 'M76 30h296l20 20-20 20H76z'],
    ['stone', 'M76 30h296l16 18-18 14H76z'],
    ['stone-light', 'M80 34h288l6 8H80z'],
    ['stone-dark', 'M10 18l12-10h48l12 10v64l-12 10H22l-12-10z'],
    ['stone', 'M10 18l12-10h44l10 10v60l-10 10H22l-12-8z'],
    ['stone-dark cut', 'M30 56V42M38 52V26M46 52V22M54 52V26M30 56q4 22 24 10l10-20', 3.4],
    ['stone-dark cut', 'M100 30v38M110 30v38M290 30v38M300 30v36', 3],
    ['stone-dark', disc(338, 49, 10)],
    ['glint', 'M14 20l10-8h10l-12 9v40h-8zM130 35h120l-6 5H130z'],
    ['stone-dark cut', 'M160 56l40 2M220 60l34-1', 1.6],
  ],
  // A square tile with red glaze.
  tile: [
    ['clay-dark', 'M10 18l8-8h164l10 10-2 156-16 16H20l-10-10z'],
    ['clay', 'M10 18l8-8h160l8 10-2 152-14 14H20l-10-8z'],
    ['glaze', 'M18 18h160v148l-14 14H18z'],
    ['gold', 'M30 30h136v128l-8 10H30z', 4],
    ['paper', petals(98, 99, 8, 56, 15)],
    ['gold', disc(98, 99, 13)],
    ['gold', disc(44, 44, 6) + disc(152, 44, 6) + disc(44, 154, 6) + disc(150, 152, 6)],
    ['glint', 'M22 22h40L22 84zM112 178l66-76v20l-48 56z'],
    ['clay-dark cut', 'M178 70l-16 8 4 14M60 180l6-16-8-8', 1.8],
  ],
  // A pot with a handle, and the thumb of the potter in the clay.
  thumb: [
    ['clay-dark', 'M94 132q50-22 92 6l4 20-14 4q-40-20-78 0z'],
    ['clay', 'M94 130q50-22 92 6l2 10q-44-22-92 2z'],
    ['clay-dark', 'M24 34h62l4 50H20z'],
    ['clay', 'M26 34h46l6 54H22z'],
    ['clay-dark', 'M10 132c0-30 12-50 44-50s56 20 56 50-20 58-54 58-46-28-46-58z'],
    ['clay', 'M10 130c0-30 12-50 42-50s50 20 50 48-18 54-48 54-44-24-44-52z'],
    ['clay-dark', disc(55, 24, 40, 14)],
    ['wood-dark', disc(55, 23, 31, 9)],
    ['clay-dark', 'M34 128c0-20 8-30 20-30s20 10 20 30-8 32-20 32-20-12-20-32z'],
    [
      'clay cut',
      'M42 148c-4-22 0-40 12-40s16 18 12 40M48 152c-3-18-1-34 6-34s9 16 6 34M54 128v24',
      2.6,
    ],
    ['glint', 'M18 120c2-14 8-22 16-28-6 10-8 20-8 32z'],
  ],
  // A long floor tile. A cat walked across it, from one end to the other.
  cat: [
    ['clay-dark', 'M8 18l8-8h264l12 12v56l-10 12H18L8 80z'],
    ['paper-dark', 'M8 18l8-8h260l12 12v52l-8 10H18L8 76z'],
    ['paper', 'M16 18h258l8 8v44l-6 8H16z'],
    ['clay-dark', paw(46, 62) + paw(112, 42) + paw(180, 64) + paw(246, 42)],
    ['clay-dark cut', 'M290 40l-16 6 2 10M78 88l6-14M150 10l4 12', 1.8],
    ['glint', 'M20 22h24L24 60h-4zM206 78l24-34h12l-24 34z'],
  ],
  // A white bowl on a foot, with a lip to pour from and a rod to hold it by.
  crucible: [
    ['stone-dark', 'M232 44h54', 13],
    ['stone', 'M54 30L10 20q4 32 54 46z'],
    [
      'stone',
      'M52 32h196c0 46-24 68-58 82l2 50 10 14-10 12h-84l-10-12 10-14 2-50c-34-14-58-36-58-82z',
    ],
    [
      'stone-light',
      'M52 32h176c0 44-24 66-56 80l-2 52 8 12-8 8h-62l-10-6 10-14 2-50c-34-14-58-36-58-82z',
    ],
    ['stone-dark', disc(150, 32, 98, 19)],
    ['stone', disc(150, 37, 84, 12)],
    ['stone-light', 'M52 28L10 20q8 14 46 18z'],
    ['glint', 'M66 58c8 22 24 36 46 46l-2 10C82 102 68 84 62 60z'],
    ['stone-dark cut', 'M124 176h42M112 120h72M216 62l-12 18', 1.8],
  ],
  // A bent iron nail.
  nail: [
    ['stone-dark', 'M10 16l8-8h14l8 10v50l-8 10H18l-8-8z'],
    ['stone-light', 'M10 16l8-8h8v68h-8l-8-8z'],
    ['stone', 'M40 30h58c36 0 48 12 62 26l30 34-42-16c-22-8-28-20-54-20H40z'],
    ['stone-light', 'M40 30h58c36 0 48 12 62 26l28 32-36-26c-18-14-28-22-56-22H40z'],
    ['clay-dark faint', 'M58 42h14M104 46l16 4M146 66l10 6', 5],
    ['stone-dark cut', 'M52 50h20M118 58q12 4 18 12', 1.8],
  ],
  // A round token of wood, with the wheel of a cart on it.
  toll: [
    ['wood-dark', disc(101, 102, 90)],
    ['wood', disc(99, 98, 88)],
    ['wood-dark cut', disc(99, 98, 76), 4],
    ['wood-dark cut', disc(99, 82, 42) + disc(99, 82, 10), 5],
    [
      'wood-dark cut',
      Array.from(
        { length: 8 },
        (_, n) => `M${away(99, 82, n * 45, 11)}L${away(99, 82, n * 45, 40)}`,
      ).join(''),
      5,
    ],
    ['wood-dark cut', 'M62 138h74M72 152h54', 4],
    ['glint', 'M22 86c8-32 28-50 54-58-22 16-36 34-42 62z'],
  ],
  // A whole milestone on its foot. It has four strokes on it, for four miles.
  stone: [
    ['stone-dark', 'M8 236l16-16h250l18 18v40l-14 12H22L8 278z'],
    ['stone', 'M8 236l16-16h244l16 18v32l-12 10H22L8 270z'],
    ['stone-dark', 'M106 246V64q0-54 46-54t44 54v182z'],
    ['stone', 'M106 246V64q0-54 42-54t38 54v182z'],
    ['stone-light', 'M106 246V64q0-54 42-54 10 0 18 5-46-2-48 50v181z'],
    [
      'stone-dark cut',
      'M128 78v64M140 78v64M152 78v64M164 78v64M126 184h44l-12-10M170 184l-12 10',
      6,
    ],
    [
      'grass',
      'M28 224c0-14 6-24 2-36 12 10 14 22 10 36zM46 224c2-12 10-18 18-22-2 10-8 16-10 22zM232 222c0-16 6-24 0-38 14 10 14 24 12 38zM252 222c2-12 10-20 18-22-2 12-8 16-10 22z',
    ],
    ['stone-dark cut', 'M40 262h50M196 268h56M112 60l10 8M178 212l-10 8 4 12', 1.8],
  ],
  // A compass on a chain, with its lid open.
  compass: [
    ['gold-dark', disc(94, 51, 82, 42)],
    ['gold', disc(92, 48, 80, 39)],
    ['gold-dark', disc(92, 50, 66, 30)],
    ['gold', disc(94, 53, 62, 26)],
    ['gold-dark cut', 'M52 52h40M58 60h56M66 44h44', 2.4],
    ['gold-dark', 'M128 82l38-10 10 20-38 12z'],
    [
      'gold',
      disc(236, 160, 9, 6) + disc(252, 166, 7, 8) + disc(268, 160, 9, 6) + disc(284, 152, 6, 8),
      4,
    ],
    ['gold-dark', disc(172, 145, 50, 47)],
    ['gold', disc(170, 141, 49, 45)],
    ['paper', disc(170, 141, 38, 35)],
    ['wood-dark cut', 'M170 110v7M170 166v7M136 141h7M197 141h7', 5],
    ['ruby', 'M148 119l30 16-15 13z'],
    ['stone-dark', 'M192 163l-29-15 15-13z'],
    ['glint', 'M24 44c10-14 28-22 48-24-16 8-26 16-32 28z'],
  ],
  // A ring of clay with threads through it. Wyn scratched a face with a big nose into it.
  weight: [
    ['weave', 'M20 8q6 40 22 62M34 6q0 36 14 62M104 170q40-10 84 8M106 162q42-20 82-4', 4],
    ['clay-dark', 'M60 64q54 40 54 80 0 46-54 46T6 144q0-40 54-80z'],
    ['clay', 'M58 62q48 40 48 78 0 44-50 44T8 140q0-38 50-78z'],
    ['wood-dark', disc(57, 92, 11)],
    ['weave', 'M48 68q0 12 8 20M42 70q2 14 10 22', 4],
    [
      'clay-dark cut',
      'M34 128h10M70 128h10M56 122l16 26H54M38 164q18 10 36-2M30 116q10-6 16-2M66 114q10-4 16 2',
      4,
    ],
    ['glint', 'M20 128q6-20 18-34-6 20-8 38z'],
  ],
  // Bronze shears, wide open. The spring that joins the blades is in the corner.
  shears: [
    ['gold-dark', 'M52 204c-56 14-54 86 2 86 28 0 44-16 52-46', 15],
    ['gold', 'M40 214L18 12c34 30 58 104 50 196z'],
    ['gold-dark', 'M40 214L18 12c18 60 30 130 34 200z'],
    ['gold', 'M94 262l196 16c-34-38-104-66-192-56z'],
    ['gold-dark', 'M94 262l196 16c-60-20-126-34-194-32z'],
    [
      'glint',
      'M28 38c18 40 28 90 30 150l-6 2c-2-54-10-104-24-152zM116 230c50 0 96 14 138 34-44-14-90-24-138-26z',
    ],
    ['wood-dark faint', 'M18 246l12 2M20 262l12-4M66 288l-2-12M80 284l-6-11', 5],
  ],
  // A cake of dye that dried and cracked like the bed of a river.
  dye: [
    ['dye-dark', 'M10 52q2-38 60-42l62 2q56 0 58 36t-54 42l-72 2Q12 90 10 52z'],
    [
      'dye',
      'M17 48q6-28 44-31l10 20-24 17-27 6zM72 15l40 2 5 19-34 4zM122 17q46 0 56 18l-26 12-25-10zM20 66l28-6 18 24-5 4Q26 86 20 66zM56 56l28-14 22 12-6 30-27 3zM114 45l31 9 1 29-36 2zM153 54l30-13q0 34-29 42z',
    ],
    [
      'glint',
      'M26 42q8-16 30-18l3 10-20 14zM64 58l18-9 8 4-22 14zM126 24q26 0 38 8l-12 6-18-7zM120 53l14 4-10 18z',
    ],
  ],
  // The night over a valley, with fewer lights from row to row. The threads of the half row hang loose.
  cloth: [
    [
      'paper-dark',
      Array.from({ length: 11 }, (_, n) => `M${18 + n * 17} 162v${20 + ((n * 7) % 12)}`).join(''),
      3,
    ],
    ['dusk', 'M10 14q70-10 140-2t140 0l-2 84-92 4 0 66-182 4z'],
    [
      'dusk-light',
      'M12 48q30-18 62-4t66-8 74 4 74-8v22q-40 12-76 4t-72 8-66-2-62 4zM12 106q34-18 70-4t74-6 132-6l0 4-92 6v20q-50 14-96 4t-88 8z',
    ],
    ['paper', disc(248, 28, 7)],
    [
      'gold',
      [
        [58, 24, 60, 96, 134, 172, 208, 244, 272],
        [80, 30, 78, 126, 180, 230],
        [118, 26, 90, 160],
      ]
        .flatMap(([y, ...row]) => row.map((x) => `M${x} ${y}h9v10h-9z`))
        .join(''),
    ],
    ['gold', 'M100 142h9v10h-9z'],
  ],
  // The people added to the chain as the water sank. The last links are bent hairpins.
  cup: [
    ['stone-light', 'M10 50q2-46 14-10t14 0 12 6 14-8 14 2', 4.4],
    [
      'stone',
      [0, 1, 2, 3, 4, 5, 6]
        .map((n) => (n % 2 ? disc(88 + n * 21, 40 + n, 9, 14) : disc(88 + n * 21, 40 + n, 15, 11)))
        .join('') +
        disc(234, 50, 14, 11) +
        disc(249, 66, 10, 12) +
        disc(250, 88, 11, 11),
      4.4,
    ],
    ['stone-dark', 'M208 106h84l-9 78q-34 14-66 0z'],
    ['stone', 'M208 106h74l-8 82q-30 8-57-4z'],
    ['stone-light', 'M213 112h16l3 74-15-3z'],
    ['stone-dark', disc(250, 106, 43, 12)],
    ['wood-dark', disc(250, 107, 34, 7)],
    ['stone-dark cut', 'M214 130q34 10 74 0M220 170q30 10 62 0', 2.6],
  ],
  // An old coin with a quarter broken off.
  coin: [
    ['gold-dark', 'M92 14a88 88 0 1 0 98 98l-22-2-12 8-20-10-22 8-20-6-10-20 8-20-12-20 10-18z'],
    ['gold', 'M86 11a86 86 0 1 0 98 98l-20-3-12 8-20-10-20 8-20-6-10-20 8-20-12-20 10-18z'],
    ['wood-dark cut', 'M72 36a66 66 0 1 0 86 92', 5],
    ['wood-dark cut', 'M50 92l8 16 18 2-14 13 5 19-17-10-17 10 5-19-14-13 18-2z', 5],
    ['wood-dark cut', 'M96 148h36M100 162h20', 5],
    ['glint', 'M22 84c6-28 22-44 42-50-16 14-26 30-32 56z'],
    [
      'gold-dark cut',
      'M60 176l4-8M40 160l6-6M26 132l8-3M22 106h9M30 78l8 4M88 182l1-8M118 182l-2-8M144 172l-4-7',
      2.5,
    ],
  ],
  // A little bronze boat with a rower in it.
  float: [
    ['gold-dark', 'M110 112c0-54 78-54 82 0l6 20h-94z'],
    ['gold', disc(150, 38, 25)],
    ['gold-dark', 'M124 34c2-32 50-32 52 0z'],
    ['wood-dark cut', 'M124 72l62 106', 7],
    ['gold', 'M8 108c90 20 200 18 284-10-8 56-60 90-142 90-84 0-128-28-142-80z'],
    ['gold-dark', 'M18 136c18 34 60 52 132 52 70 0 114-22 132-56-76 24-186 28-264 4z'],
    [
      'wood-dark cut',
      'M44 142l10 20M84 150l8 24M128 154l2 28M174 152l-4 28M216 148l-8 22M254 140l-12 18',
      5,
    ],
    ['glint', 'M24 118q60 12 120 12l-2 6q-66 0-114-10zM132 34q4-12 16-14-8 8-8 16z'],
  ],
  // One drop that never dries up, as long as your hand.
  drop: [
    ['shard', 'M50 8q6 46 28 82 16 28 16 54 0 46-44 46T6 144q0-26 16-54Q44 54 50 8z'],
    ['glint', 'M80 136q2 40-32 44 26 8 38-12 6-16-6-32z'],
    ['glint', 'M46 46q-2 34-18 58-12 20-8 42-14-20 2-50Q40 72 46 46z'],
    ['glint', disc(58, 116, 5) + disc(48, 152, 3.4)],
    ['shard faint', disc(50, 168, 26, 9), 3],
  ],
  // A bead of amber on a string. There is a fly in it.
  bead: [
    ['wood', 'M8 38q26 30 56 10M136 54q28-26 56 6', 6],
    ['wood', 'M8 38l2-14M192 60l-2 15', 3],
    ['gold-dark', disc(101, 51, 44)],
    ['amber', disc(99, 49, 42)],
    ['light faint', 'M99 44q-24-20-30-6 6 14 30 6zM99 44q24-20 30-6-6 14-30 6z'],
    ['wood-dark', disc(99, 51, 6, 14) + disc(99, 33, 5.4)],
    [
      'wood-dark',
      'M94 47l-13 9-2 11M104 47l13 9 2 11M95 58l-9 12M103 58l9 12M96 29l-5-7M102 29l5-7',
      2.4,
    ],
    ['glint', 'M64 44c4-16 14-24 28-28-12 9-19 18-21 30z'],
  ],
  // A jug for honey, with a handle and a lip. Some of it has run down the side.
  jug: [
    ['clay-dark', 'M132 48c70-16 74 78 22 92', 14],
    ['clay-dark', 'M48 46c-2 24-38 38-38 84 0 40 28 60 80 60s78-20 78-60c0-46-34-60-36-84z'],
    ['clay', 'M48 46c-2 24-38 38-38 82 0 36 26 56 72 56s70-20 70-56c0-44-30-58-32-82z'],
    ['clay-dark', 'M44 44L16 24q10-10 38-8l70 2q18 8 14 22-10 18-48 18t-46-14z'],
    ['wood-dark', disc(90, 34, 38, 11)],
    ['amber', disc(90, 38, 31, 7)],
    ['amber', 'M30 32q14 0 24 14 6 12 2 30 4 26-4 32-8-4-6-30 0-26-16-46z'],
    ['gold', 'M20 104q70 18 130-2M16 144q70 20 136 0', 5],
    ['glint', 'M28 118q2-20 18-34-6 18-6 40z'],
    ['clay-dark cut', 'M104 164l10-12-4-8M122 72l-8 10', 1.8],
  ],
  // One of its legs was broken, and mended with resin.
  horse: [
    ['clay-dark', 'M256 48q38 8 32 86l-16-6q4-52-20-60z'],
    ['clay-dark', 'M84 96h22l-6 92H78zM204 96h22l0 92h-20z'],
    [
      'clay',
      'M36 14l8-10 8 14q30 6 42 32 60 12 112-2 48-6 60 28l14 112h-32l-14-88q-62 10-120 0L82 190H50l4-94q-16-12-16-28l-18 8-12-8 4-16z',
    ],
    ['clay-dark', 'M52 16q36 10 46 34l28 6-10 10-26-2q-28-22-38-48z'],
    ['clay-dark cut', 'M64 28l10-6M74 40l10-8M86 50l9-9', 3],
    ['wood-dark', disc(34, 36, 4)],
    ['wood-dark cut', 'M12 62l10-3M226 72q14 14 14 34M112 90q30 4 60 2', 2.4],
    ['amber', 'M51 148h34l-1 14H50z'],
    ['glint', 'M102 60q56 10 100-2l-2 8q-50 12-94 2z'],
  ],
  // A gold face with its eyes shut, and the ribbons that tie it on.
  mask: [
    [
      'weave-dark',
      'M106 44Q70 26 46 48T8 40l6 34q18 16 40 2t54 2zM194 44q36-18 60 4t38-8l-6 34q-18 16-40 2t-54 2z',
    ],
    [
      'weave',
      'M106 46Q70 30 46 52T10 46l4 16q18 14 38 0t56-2zM194 46q36-16 60 6t36-6l-4 16q-18 14-38 0t-56-2z',
    ],
    ['gold-dark', 'M96 70c0-40 20-60 54-60s54 20 54 60c0 62-22 112-54 120-32-8-54-58-54-120z'],
    ['gold', 'M96 70c0-40 20-60 54-60s46 20 46 60c0 58-18 102-46 110-32-8-54-52-54-110z'],
    [
      'wood-dark',
      'M112 80c8 9 20 9 28 0M160 80c8 9 20 9 28 0M112 60c8-6 18-6 26-2M162 58c8-4 18-4 26 2M148 86l-5 32h12M132 142c10 7 26 7 36 0',
      5,
    ],
    ['glint', 'M106 56c2-20 12-32 28-36-10 10-16 22-16 36z'],
    ['gold-dark cut', 'M150 16v20M134 21l5 15M166 21l-5 15', 2.2],
  ],
  // Drawn on leather, because paper would look like a piece of a blueprint. One star is green.
  chart: [
    ['wood-dark', 'M18 14q130 10 264 0v74q-134 8-264 0z'],
    ['wood', 'M18 14q130 10 264 0v68q-134 8-264 0z'],
    ['wood-dark', 'M8 8h18v86H8zM274 8h18v86h-18z'],
    ['wood', 'M8 8h12v84H8zM274 8h12v84h-12z'],
    ['gold faint', 'M46 40L78 62 112 38 146 56 176 34 214 44 246 28M214 44L238 70', 2.6],
    [
      'gold',
      star(46, 40, 9) +
        star(78, 62, 10) +
        star(112, 38, 8) +
        star(146, 56, 11) +
        star(176, 34, 9) +
        star(214, 44, 11) +
        star(246, 28, 8) +
        star(238, 70, 9),
    ],
    ['shard', star(182, 70, 11)],
    ['gold', disc(44, 72, 2.4) + disc(112, 74, 2) + disc(76, 32, 2) + disc(258, 52, 2)],
  ],
  // Clear glass in a ring of bronze, with a chip and a brown stain.
  lens: [
    ['wood-dark', 'M112 50h74', 16],
    ['wood', 'M114 48h70', 10],
    ['gold', 'M94 40h22v20H94zM180 40h10v20h-10z'],
    ['gold-dark', disc(53, 52, 44)],
    ['gold', disc(51, 50, 42)],
    ['crystal', disc(51, 50, 33)],
    ['clay-dark faint', 'M22 62q10 22 34 20 4-8-10-11T22 62z'],
    ['wood-dark', 'M72 24l11 14-13-2z'],
    ['stone-dark cut', 'M70 36l-10 6M70 36l-2 12', 1.8],
    ['glint', 'M24 46c2-12 10-20 22-22-8 8-11 14-12 26z'],
  ],
  // A stool on its side. One of its three legs is newer than the others.
  stool: [
    ['wood-dark', 'M50 84l240 24v16L50 106z'],
    ['wood', 'M50 162l232 12-2 17-230-7z'],
    ['paper', 'M50 122l238 18-1 17-237-13z'],
    ['wood-dark', 'M206 118l-8 60', 6],
    ['wood', 'M34 12h20c8 0 8 176 0 176H34z'],
    ['wood-dark', 'M46 12h8c8 0 8 176 0 176h-8z'],
    ['weave', 'M36 16c-34 6-34 162 0 168z'],
    ['gold', 'M22 48l14 8M14 76l22 8M12 106l24 4M16 138l20 0', 5],
    [
      'wood-dark cut',
      'M48 20q4 40 0 80M50 120q3 30 0 60M90 172l60 4M100 98l70 7M110 134l50 4M230 148l40 3',
      1.6,
    ],
  ],
  // Nine worlds on bent wires. The one with a lamp still turns.
  orrery: [
    [
      'gold-dark',
      'M150 150Q70 130 38 32M150 150Q100 130 72 70M150 150Q80 160 26 122M150 150Q100 190 56 174M150 150Q222 130 262 30M150 150Q200 130 226 74M150 150Q210 124 272 128M150 150Q190 190 238 176M150 150v36',
      4,
    ],
    ['gold', disc(150, 148, 24)],
    ['gold-dark cut', disc(150, 148, 13), 2.6],
    ['clay', disc(38, 28, 15) + disc(238, 176, 12)],
    ['stone', disc(72, 68, 11) + disc(150, 186, 8)],
    ['clay-dark', disc(56, 174, 13)],
    ['paper', disc(26, 120, 12) + disc(226, 72, 12)],
    ['ruby', disc(262, 28, 13)],
    ['shard', disc(274, 128, 17)],
    ['light', disc(274, 128, 6)],
    ['glint', 'M136 140q5-11 16-12-8 6-10 16zM29 24q3-6 9-6-5 4-5 9z'],
  ],
  // The chewed end is on the left.
  stylus: [
    ['paper-dark', 'M10 36q4-16 22-14l192 18 68 26-74 4L28 68Q8 60 10 36z'],
    ['paper', 'M10 36q4-16 22-14l192 18 62 23-68-1L26 60Q10 54 10 36z'],
    ['clay-dark cut', 'M18 28l8 8M32 24l-4 12M14 46l12-2M24 58l4-10M42 26l-2 9', 2.6],
    ['gold', 'M74 26l-3 42M84 27l-3 42M196 38l-1 30', 5],
    ['wood-dark', 'M292 66l-40-15-6 17z'],
    ['glint', 'M44 30l28 3-1 6-30-4zM90 34l98 9-1 6-98-8z'],
  ],
  // A tag of wood on a string. There is a line on it for every loan.
  ticket: [
    ['weave', 'M132 50q28-36 42-8t18-14M132 50q24 34 40 12t20 16', 4],
    ['wood-dark', 'M8 16l6-6h112l24 26v30l-24 26H14l-6-6z'],
    ['wood', 'M8 16l6-6h110l22 26v24l-22 26H14l-6-4z'],
    ['wood-dark', disc(131, 50, 8)],
    ['gold', 'M18 20h88', 5],
    [
      'wood-dark cut',
      'M18 36h22M18 50h22M18 64h22M18 78h22M66 36h22M66 50h22M66 64h22M66 78h22',
      4,
    ],
    [
      'shard',
      'M46 35l4 4 7-8M46 49l4 4 7-8M46 63l4 4 7-8M46 77l4 4 7-8M94 35l4 4 7-8M94 49l4 4 7-8',
      3,
    ],
    ['ruby', disc(100, 64, 4) + disc(100, 78, 4)],
  ],
  // Only the tip. The edge is full of notches.
  blade: [
    [
      'stone-dark',
      'M14 34l18-12 14 8 18-14 24 10q-4 54 20 82 30 34 84 74L142 177l-5-9-10 5L106 169l-3-11-11 2L74 151l0-11-11-1L45 124l2-11-11-3L25 90l4-10-10-4L15 58l4-8z',
    ],
    [
      'stone',
      'M14 34l18-12 14 8 18-14 8 6q-4 60 26 94 34 36 94 66L142 177l-5-9-10 5L106 169l-3-11-11 2L74 151l0-11-11-1L45 124l2-11-11-3L25 90l4-10-10-4L15 58l4-8z',
    ],
    [
      'stone-light',
      'M20 34l12-10q4 60 40 98 40 38 114 52L142 177l-5-9-10 5L106 169l-3-11-11 2L74 151l0-11-11-1L45 124l2-11-11-3L25 90l4-10-10-4L15 58l4-8z',
    ],
    ['stone-dark cut', 'M58 30q0 54 30 90t86 58', 2.6],
    ['glint', 'M48 34l8-4q0 40 18 70l-6 2Q48 70 48 34z'],
  ],
  // A piece of the wall. The page is folded very small, in a crack that runs through it.
  page: [
    ['stone-dark', 'M106 18l14-10h160l12 12-4 62-14 14-72 6-4 80-14 10H18L8 180l4-66 12-12 80-4z'],
    ['stone', 'M106 18l14-10h156l10 12-4 58-12 12-74 6-4 82-12 8H18L8 176l4-62 12-12 82-4z'],
    [
      'stone-light',
      'M106 18l14-10h156l4 6-154 4-10 10 0 68-10 4zM12 114l12-12 60-3-56 12-8 8-2 60-10-3z',
    ],
    [
      'stone-dark cut',
      'M200 12v38M116 52h70M212 56h72M24 146h64M116 148h76M92 106v38M60 150v38M148 152v36',
      4,
    ],
    [
      'wood-dark',
      'M276 20l-34 26-30 6-26 30-44 24-20 28-46 16-34 34 10 2 34-26 46-14 24-30 42-20 28-32 30-8 26-28z',
    ],
    ['paper-dark', 'M124 84l50-20 18 40-50 20z'],
    ['paper', 'M124 80l48-19 17 38-48 19z'],
    ['paper-dark cut', 'M148 70l17 38M132 99l49-19', 2.4],
    ['stone-dark cut', 'M250 80l-8-12M36 124l10 8M170 176l6-14', 1.8],
  ],
  // The strings are still tied. There are burns all over it.
  apron: [
    ['linen', 'M112 26Q96 6 122 8h56q26-2 10 18', 5],
    ['linen-dark', 'M106 22h88l4 74 78 14 14 68-18 12H28l-18-12 14-68 78-14z'],
    ['linen', 'M106 22h82l4 78 78 14 12 60-16 10H30l-16-10 12-58 78-14z'],
    ['linen-dark', 'M112 30h76M32 176h236', 4],
    ['linen-dark', 'M106 122h88v40q-44 12-88 0z'],
    ['linen', 'M106 122h86v36q-44 10-86 0z'],
    ['paper', 'M106 129h86', 2.4],
    ['paper', 'M100 104q50 10 100 0M200 104q34-8 40 10t40 0M200 104q18 22 40 24t36 10', 5],
    [
      'wood-dark faint',
      disc(150, 60, 16, 12) + disc(62, 142, 17, 12) + disc(232, 156, 14, 10) + disc(126, 88, 8, 6),
    ],
    ['wood-dark', disc(150, 60, 8, 6) + disc(63, 143, 9, 6) + disc(233, 157, 6, 4)],
  ],
  // A broom, worn down on one side. The handle is thin where somebody held it.
  broom: [
    ['wood', 'M10 34L270 54l-2 14L10 48z'],
    ['wood-dark faint', 'M58 37l34 3 0 13-34-3zM116 42l34 3 0 13-34-3z'],
    ['glint', 'M14 36l230 18v3L14 40z'],
    [
      'paper-dark',
      'M252 36l30-10c36-4 72-12 108-18l-6 16 8 12-14 10 8 12-20 6 0 12-30 2-14 10-40 4-34-20z',
    ],
    ['paper', 'M282 40l98-22M284 48l96-6M284 56l80 4M282 64l56 8M278 72l30 10', 5],
    ['clay-dark', 'M262 32l-4 44M276 28l-4 56', 8],
  ],
  // A long stick. The end that drew the circle is black.
  stick: [
    ['wood-dark', 'M10 36l8-6q110-18 230 6 100 20 214 12l28 4-6 20q-120 8-246-14Q130 40 16 58z'],
    ['wood', 'M10 36l8-6q110-18 230 6 100 20 214 12l24 2-6 12q-120 8-244-14Q130 32 14 50z'],
    ['wood', 'M180 32q14-4 20-22l12 4q0 20-14 28z'],
    ['wood-dark', disc(128, 36, 13, 9)],
    [
      'wood-dark cut',
      disc(128, 36, 7, 4) + 'M30 38q40-8 80-8M150 38q60 6 100 16M270 58q60 8 120 8',
      2,
    ],
    ['soot', 'M420 48q40 0 72 4l-2 14-10 10q-34 2-62-2l6-8-6-8z'],
    ['ruby faint', 'M412 50l8 6-2 16-8-6z'],
    ['glint', 'M40 32q60-8 120 0v4q-60-8-120 0zM250 44q60 12 130 12v4q-70 0-130-12z'],
  ],
  // The cover of an old book, lying open and face down. The top of one side is torn off.
  book: [
    [
      'clay-dark',
      'M10 14l118-4 40 4 6 88 20-6 18 12 20-12 18 10 22-10 20 8 0 80-126 4-30-4-126 4z',
    ],
    ['clay', 'M10 14l118-4 2 176-116 4z'],
    ['clay', 'M172 106l22-6 16 10 20-10 18 10 22-10 16 6 0 72-114 4z'],
    ['gold', 'M26 30l88-3 2 142-86 3zM186 126v42l84-2', 5],
    ['gold', 'M72 60l26 40-26 40-26-40z'],
    ['clay', 'M72 80l13 20-13 20-13-20z'],
    ['gold', 'M134 42l34 1M134 74l36 1M134 126l36 0M134 158l36 0', 5],
    ['gold', 'M270 164h18v18h-18zM12 172h18v16H12zM10 14h18v16H10z'],
    ['glint', 'M34 38l50-2v6l-50 3zM142 14h8v170h-8z'],
    ['clay-dark cut', 'M20 100l5 18M118 90l-8 20M210 146l24 14M110 176l-14-10', 1.8],
  ],
};

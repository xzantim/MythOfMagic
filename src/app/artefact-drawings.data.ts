import type { FindPart } from './find-paints.data';
import { away, disc } from './picture-shapes';

/** A slab of stone with one corner gone. */
const STONE_SLAB: FindPart[] = [
  ['stone-dark', 'M12 20l14-8 62 4 8 42-10 30 32 18 40 2 30 16-4 60-20 8-138-4-14-12z'],
  ['stone', 'M12 20l14-8 62 4 4 40-10 32 32 20 42 0 28 14-4 48-16 6-134-4-14-8z'],
  ['stone-light', 'M12 20l14-8 62 4 1 8-58-2-8 8-2 130-9-6z'],
];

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
 * The artefacts, by their ids. Each tile of the ground is 100 by 100 in a drawing, and an artefact
 * lies in three tiles round a corner, so the top right is empty. What it shows has to fit its text
 * in archaeology.data.ts and in examine-finds.data.ts. Nothing here may be blue or a sheet of paper:
 * that is how the player knows a piece of a blueprint.
 */
export const ARTEFACT_DRAWINGS: Record<string, FindPart[]> = {
  // A horn spoon with a bent handle.
  spoon: [
    ['paper', 'M50 88c0 52 40 70 132 70', 14],
    ['paper-dark', 'M12 52c0-26 16-42 38-42s38 16 38 42-16 44-38 44-38-18-38-44z'],
    ['paper', 'M22 50c0-20 12-32 28-32s28 12 28 32-12 32-28 32-28-12-28-32z'],
    ['glint', 'M32 48c0-12 6-20 16-22-6 8-8 16-6 26z'],
    ['paper-dark', 'M171 158a11 11 0 1 0 22 0 11 11 0 1 0-22 0z'],
    ['gold', 'M120 146l-4 20M132 149l-4 20', 5],
    ['paper-dark cut', 'M58 66q8 6 12-4M44 78l6-4M72 128q10 14 30 20', 1.6],
  ],
  // A clay lamp with a ring to carry it by.
  lamp: [
    ['clay-dark', 'M52 116C8 100 10 34 48 30s48 46 20 80', 14],
    [
      'clay',
      'M14 142c0-24 30-36 72-36 40 0 56 16 100 12 8 0 8 18 0 24-22 14-36 42-90 42-48 0-82-14-82-42z',
    ],
    ['clay-dark', 'M14 142c0 28 34 42 82 42 54 0 68-28 90-42-26 6-46 22-92 22-44 0-68-8-80-22z'],
    ['clay-dark', 'M48 128a38 11 0 1 0 76 0 38 11 0 1 0-76 0z'],
    ['wood-dark', 'M167 127a9 5 0 1 0 18 0 9 5 0 1 0-18 0z'],
    ['glint', 'M26 138c4-12 16-20 32-24-10 8-16 16-18 26z'],
    ['clay-dark cut', 'M34 164q20 10 44 11M108 172q24-2 44-16', 2],
    ['wood-dark faint', 'M166 116q12-8 26 2l0 10q-14 8-26 0z'],
  ],
  // A bone comb that broke in two, with a few red hairs in it.
  comb: [
    ['paper', 'M12 14c26-6 34 24 34 50 0 22-2 38-6 56l-14 10-12-10z'],
    ['paper', 'M40 26h48v10H42zM44 44h46v10H45zM45 62h30v10H45zM44 80h46v10H44zM42 98h40v10H42z'],
    ['clay-dark cut', 'M24 30c10 8 10 16 0 24s-10 16 0 24 10 16 2 26', 5],
    ['paper', 'M64 142l14-12c40-16 104-10 110 14v4H70z'],
    [
      'paper',
      'M74 146h10v42H74zM92 146h10v44H92zM110 146h10v26h-10zM128 146h10v44h-10zM146 146h10v44h-10zM164 146h10v34h-10zM180 146h8v44h-8z',
    ],
    ['paper-dark', 'M68 144h120v7H72z'],
    ['clay-dark cut', 'M90 138c10-8 20-8 30 0s20 8 30 0 16-6 24-2', 5],
    ['ruby', 'M86 30q14 22-6 40t4 50 26 20', 1.4],
    ['ruby', 'M50 72q30 14 26 44t40 56', 1.2],
  ],
  // Nine circles, scratched in with a nail.
  hearthstone: [
    ...STONE_SLAB,
    [
      'stone-dark cut',
      disc(40, 42, 13) +
        disc(68, 58, 11) +
        disc(38, 78, 14) +
        disc(64, 98, 12) +
        disc(36, 122, 13) +
        disc(68, 138, 15) +
        disc(104, 130, 14) +
        disc(136, 148, 13) +
        disc(166, 134, 11),
      3.5,
    ],
    ['clay-dark faint', 'M22 168q60-14 156 2v10H34z'],
    ['stone-dark cut', 'M88 66l-10 8M176 172l-10-12M24 160l12-6', 1.8],
  ],
  // A lead seal with an ear of wheat, still on its cord.
  sack: [
    ['wood', 'M22 10q20 20 6 40t20 50M108 156q30-14 44 6t38 4', 6],
    ['wood', 'M22 10l-8 8M22 10l4 12M190 166l-2-12M190 166l-10 10', 3],
    ['stone-dark', disc(60, 144, 53)],
    ['stone', disc(58, 141, 51)],
    ['stone-dark cut', disc(58, 141, 41), 3],
    ['stone-light', 'M58 176V122', 4],
    [
      'stone-light',
      [0, 1, 2, 3]
        .map(
          (n) =>
            `M58 ${150 - n * 11}q-15-1-15-13 14 1 15 13zM58 ${150 - n * 11}q15-1 15-13-14 1-15 13z`,
        )
        .join('') + 'M58 118q-7-8 0-18 7 10 0 18z',
    ],
    ['glint', 'M16 132c4-16 14-26 28-30-12 8-20 18-22 32z'],
  ],
  // A pewter lion, lying down. Its head is above its front paws.
  eel: [
    ['stone-dark', 'M150 100q34-6 38 22 2 20-12 26l-6-8q10-6 6-18-6-12-24-10z'],
    ['stone', 'M18 186v-68c0-16 14-22 30-22h70c40 0 66 24 66 62v28z'],
    ['stone-dark faint', 'M18 186v-14h110c-14-34 10-52 34-50 14 10 22 24 22 44v20z'],
    ['stone', 'M122 180c-2-32 14-44 32-44 16 0 26 16 26 44z'],
    ['stone-dark cut', 'M124 172c0-26 14-34 30-34M70 104q4 34-2 66M100 110q16 2 22 14', 2],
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
    ['stone-light', 'M10 176h54v12H10zM96 176h90v12H96z'],
    ['stone-dark cut', 'M22 178v9M34 178v9M46 178v9M110 178v9M124 178v9M138 178v9', 2],
    ['gold', 'M22 106c18 12 44 12 64-2', 5],
    ['gold', 'M44 118a8 8 0 1 0 16 0 8 8 0 1 0-16 0z'],
  ],
  // Tallies in chalk on a piece of slate, with half of its wooden frame.
  ledger: [
    ['stone-dark', 'M20 14l66 4 4 38-8 30 32 20 44-2 30 14-2 70H20z'],
    ['stone-dark', 'M24 20l58 3 3 32-8 34 36 22 44-2 26 12-2 60H24z'],
    ['wood', 'M8 8h16v184H8z'],
    ['wood-dark', 'M8 178h184v14H8z'],
    ['wood-dark cut', 'M16 20v60M16 110v50M40 185h60M124 185h50', 1.6],
    [
      'stone-light',
      [0, 1, 2, 3]
        .map((n) => {
          const y = 36 + n * 34;
          return `M36 ${y}v16M43 ${y}v16M50 ${y}v16M57 ${y}v16M32 ${y + 13}l30-10`;
        })
        .join('') +
        'M80 138v16M87 138v16M94 138v16M101 138v16M76 151l30-10M122 138v16M129 138v16M136 138v16',
      3.2,
    ],
    ['stone-light faint', 'M150 130q14-8 26 4M148 160h26', 3],
  ],
  // A pin with a crank at the end, as straight as on the day that it was made.
  pin: [
    ['stone-dark', 'M34 60h36v84H34z'],
    ['stone', 'M34 60h28v84H34z'],
    ['stone-light', 'M38 60h7v84h-7z'],
    ['stone-dark', 'M20 14l10-6h46l10 6v44l-8 6H28l-8-6z'],
    ['stone', 'M20 14l10-6h40l8 6v44H28l-8-6z'],
    ['stone-dark cut', 'M36 42V30M43 40V24M50 40V22M57 40V24M36 42q8 12 21 0l7-8', 3],
    ['stone-dark', 'M22 128h166v44H34l-12-12z'],
    ['stone', 'M22 128h166v34H30l-8-8z'],
    ['stone-light', 'M28 132h156v7H28z'],
    ['stone-dark', disc(52, 148, 15)],
    ['stone-light', disc(51, 146, 11)],
    ['stone-dark cut', 'M45 146h12M162 128v34M172 128v34', 3],
    ['glint', 'M24 14l8-4h12l-10 6v36h-8z'],
  ],
  // A square tile with red glaze and a corner gone.
  tile: [
    ['clay-dark', 'M10 18l8-8h70l8 40-14 38 34 16 44-4 32 12v68l-10 10H20l-10-10z'],
    ['clay', 'M10 18l8-8h70l3 8-4 34-12 38 38 18 42-4 36 8v62H20l-10-10z'],
    ['glaze', 'M18 18h64l2 34-14 42 44 20 44-4 26 8v56H18z'],
    ['gold', 'M30 30h42M30 30v142h142v-42', 4],
    ['paper', 'M50 88q26 14 26 34 20 0 34 26-26 14-34 0-14 20-34 0-14-20 8-26-14-20 0-34z'],
    ['gold', disc(66, 134, 9)],
    ['glint', 'M22 22h30l-26 60h-4zM60 178l24-20h14l-22 20z'],
    ['clay-dark cut', 'M84 52l-12 6 2 10M114 114l-4 12 8 8', 1.8],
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
  // The marks of a cat that walked across it.
  cat: [
    ['clay-dark', 'M10 18l8-8h70l8 40-14 38 34 16 44-4 32 12v68l-10 10H20l-10-10z'],
    ['paper-dark', 'M10 18l8-8h70l3 8-4 34-12 38 38 18 42-4 36 8v62H20l-10-10z'],
    ['paper', 'M18 18h64l2 34-14 42 44 20 44-4 26 8v56H18z'],
    ['clay-dark', paw(40, 156) + paw(60, 110) + paw(38, 60) + paw(112, 160)],
    ['clay-dark cut', 'M84 52l-12 6M114 114l-4 12M180 150l-14-6', 1.8],
    ['glint', 'M22 22h24l-20 46h-4zM140 178l20-24h12l-20 24z'],
  ],
  // White clay, with a lip to pour from and a rod to hold it by.
  crucible: [
    ['stone-dark', 'M34 10v92', 9],
    ['stone', 'M20 12h28', 9],
    ['stone', 'M8 92h98q34 6 78 26l6 12q-46-2-84 6l-12 44-12 10H30l-10-10z'],
    ['stone-light', 'M8 92h94q38 8 82 28-46-4-88 8l-12 44-6 8H30l-10-10z'],
    ['stone-dark', 'M18 98h82q30 4 58 16-40-2-66 4-50 4-74-20z'],
    ['glint', 'M22 112q14 14 28 16l2 44H34z'],
    ['stone-dark cut', 'M40 184h36M88 140l-8 30', 1.8],
  ],
  // A long iron nail, bent.
  nail: [
    ['stone-dark', 'M12 20l12-10h52l10 10v14H12z'],
    ['stone-light', 'M12 20l12-10h52l10 10z'],
    ['stone', 'M36 34h28v66c0 28 14 36 40 38l84 16-84 12c-46 0-68-22-68-60z'],
    ['stone-light', 'M36 34h9v70c0 32 20 50 60 54l83-4-84 12c-46 0-68-22-68-60z'],
    ['clay-dark faint', 'M54 60v12M60 116l8 12M116 148l16 4', 5],
    ['stone-dark cut', 'M44 60v20M46 104q4 24 24 34M120 142l24 5', 1.8],
  ],
  // One side of a round token, with the wheel of a cart on it.
  toll: [
    ['wood-dark', 'M92 14a88 88 0 1 0 98 98l-24-4-10-12-18 8-14-14-18 4-6-20 8-16-14-18 8-14z'],
    ['wood', 'M86 11a86 86 0 1 0 98 98l-20-3-10-12-18 8-14-14-18 4-6-20 8-16-14-18 6-14z'],
    ['wood-dark cut', 'M70 30a74 74 0 1 0 94 98', 4],
    ['wood-dark cut', disc(72, 130, 38) + disc(72, 130, 9), 5],
    [
      'wood-dark cut',
      Array.from(
        { length: 6 },
        (_, n) => `M${away(72, 130, n * 60, 10)}L${away(72, 130, n * 60, 36)}`,
      ).join(''),
      5,
    ],
    ['wood-dark cut', 'M126 136h30M124 150h26M118 164h18', 4],
    ['glint', 'M22 84c6-28 22-44 42-50-16 14-26 30-32 56z'],
  ],
  // The upper part has four strokes on it, for four miles.
  stone: [
    ['stone-dark', 'M6 150l12-10h160l16 14v30l-10 8H14l-8-8z'],
    ['stone', 'M6 150l12-10h152l14 14v26H12l-6-4z'],
    ['stone-dark', 'M14 168V56Q14 8 54 8t42 48v112z'],
    ['stone', 'M14 168V56Q14 8 50 8t36 48v112z'],
    ['stone-light', 'M14 168V56Q14 8 50 8q8 0 14 4-38-2-40 48v108z'],
    ['stone-dark cut', 'M36 62v40M47 62v40M58 62v40M69 62v40M36 126h36l-10-8M72 126l-10 8', 5],
    ['grass', 'M112 140c0-12 4-20 0-30 10 8 12 18 10 30zM128 140c2-10 8-16 16-20-2 10-6 14-8 20z'],
    ['stone-dark cut', 'M88 176h30M140 160l20 6-6 14M22 40l8 6', 1.8],
  ],
  // A compass with its lid open.
  compass: [
    ['gold-dark', 'M8 52a42 42 0 1 0 84 0 42 42 0 1 0-84 0z'],
    ['gold', 'M9 49a39 39 0 1 0 78 0 39 39 0 1 0-78 0z'],
    ['wood', 'M58 22a28 28 0 1 0 14 40 24 24 0 0 1-14-40z'],
    ['gold-dark', 'M60 88l28-6 10 26-28 6z'],
    ['gold-dark', 'M69 150a45 45 0 1 0 90 0 45 45 0 1 0-90 0z'],
    ['gold', 'M69 146a43 43 0 1 0 86 0 43 43 0 1 0-86 0z'],
    ['paper', 'M79 146a33 33 0 1 0 66 0 33 33 0 1 0-66 0z'],
    ['wood-dark cut', 'M112 118v6M112 168v6M84 146h6M134 146h6', 5],
    ['ruby', 'M94 128l24 12-12 12z'],
    ['stone-dark', 'M130 164l-24-12 12-12z'],
    ['gold', 'M158 158c14 2 26 8 30 24', 5],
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
    ['gold-dark', 'M50 104c-52 20-48 86 0 86 26 0 40-14 46-36', 14],
    ['gold', 'M42 112L22 14c24 14 44 50 40 94z'],
    ['gold-dark', 'M42 112L22 14c14 30 24 60 28 96z'],
    ['gold', 'M90 160l98 18c-14-26-52-46-96-38z'],
    ['gold-dark', 'M90 160l98 18c-30-14-62-24-97-28z'],
    ['glint', 'M30 28c14 16 24 40 26 66l-6 2c-2-24-10-46-20-68z'],
  ],
  // A cake of dye that dried and cracked like the bed of a river.
  dye: [
    ['dye-dark', 'M14 34q8-24 40-22t42 30l-10 44 30 18 40-4q34 6 32 44t-44 44l-88 2q-46-4-48-40z'],
    [
      'dye',
      'M20 34q8-18 30-17l6 26-26 18-14-4zM58 17q26 2 30 24l-8 12-18-10zM16 64l14 4 10 34-26 12zM36 64l24-16 20 12-6 28-28 12zM14 122l28-12 24 14-6 26-46 2zM52 104l24-10 34 18-12 22-24-10zM16 160l44-2 4 26-14 2q-30-4-34-26zM68 156l6-26 24 10 4 44-30 1zM104 134l12-22 34-4 6 28-22 10-28 0zM108 152l26 0 8 30-32 2zM140 150l22-12 18 14q-4 24-32 30zM158 108q26 4 24 34l-20-10z',
    ],
    ['glint', 'M24 36q6-12 22-13l2 10-20 14zM40 66l18-12 6 4-20 16zM18 126l22-9 6 4-26 14z'],
  ],
  // The night over a valley, with fewer lights from row to row. The threads of the last row hang loose.
  cloth: [
    ['paper-dark', 'M18 168v26M32 170v20M46 168v28M60 170v18M74 170v24', 3],
    ['paper-dark', 'M94 170v26M110 170v18M126 168v26M142 170v20M158 168v26M176 168v20', 3],
    ['dusk', 'M12 14q38-10 78 0l-4 82q50-8 104 0l-4 60-92 2 0 16-82 0z'],
    [
      'dusk-light',
      'M12 46q20-16 40-4t37-6l-1 20q-22 10-38 2t-38 8zM12 104q30-18 60-4t116-2v18q-60 14-104 4t-72 8z',
    ],
    ['paper', disc(70, 24, 6)],
    [
      'gold',
      'M20 60h8v9h-8zM36 56h8v9h-8zM52 62h8v9h-8zM68 60h8v9h-8zM22 84h8v9h-8zM46 82h8v9h-8zM70 84h8v9h-8zM24 122h8v9h-8zM62 124h8v9h-8zM104 122h8v9h-8zM146 120h8v9h-8zM34 146h8v9h-8zM120 142h8v9h-8z',
    ],
    ['gold', 'M54 162h8v9h-8z'],
  ],
  // The people added to the chain as the water sank.
  cup: [
    [
      'stone-dark',
      disc(30, 14, 7, 10) + disc(36, 36, 9, 7) + disc(32, 58, 7, 10) + disc(28, 80, 8, 8),
      4,
    ],
    [
      'stone',
      disc(120, 172, 10, 7) + disc(138, 166, 8, 9) + disc(156, 172, 10, 7) + disc(174, 164, 8, 9),
      4,
    ],
    ['stone-dark', 'M94 118q30-6 28 22t-36 24', 9],
    ['stone-dark', 'M10 98h92l-8 82q-38 18-74 0z'],
    ['stone', 'M10 98h82l-8 86q-34 10-64-4z'],
    ['stone-light', 'M16 104h20l4 80-14-4z'],
    ['stone-dark', disc(56, 98, 46, 13)],
    ['wood-dark', disc(56, 98, 37, 8)],
    ['stone-dark cut', 'M18 124q36 12 78 0M22 164q34 12 68 0', 2.6],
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
  // A little bronze boat with somebody in it.
  float: [
    ['wood-dark cut', 'M30 78l70 92', 7],
    ['gold-dark', 'M34 72c0-16 40-16 42 0l8 52H30z'],
    ['gold', 'M32 38a22 22 0 1 0 44 0 22 22 0 1 0-44 0z'],
    ['gold-dark', 'M30 34c2-28 46-28 48 0z'],
    ['gold', 'M8 112c50 14 130 14 184-8-4 50-30 80-88 80-56 0-84-26-96-72z'],
    ['gold-dark', 'M16 136c14 30 42 48 88 48 46 0 72-18 82-50-50 20-118 20-170 2z'],
    ['wood-dark cut', 'M34 142l8 18M62 148l6 20M94 152v20M126 150l-6 20M156 142l-10 18', 5],
  ],
  // One drop that never dries up, and the light that it throws.
  drop: [
    ['shard faint', disc(126, 160, 60, 22)],
    ['shard faint', disc(120, 160, 74, 32), 3],
    ['shard', 'M22 8q12 46 52 82 38 36 30 66-8 34-48 34T8 146Q4 122 14 92q12-38 8-84z'],
    ['glint', 'M92 150q-6 24-30 28 20 8 32-4 8-12-2-24z'],
    ['glint', 'M26 60q6 20 22 38-18 12-22 38-12-30 0-76z'],
    ['glint', disc(76, 122, 5)],
  ],
  // A bead of amber on a string. There is a fly in it.
  bead: [
    ['wood', 'M18 10q26 26 14 48t14 40M106 150q24 26 48 8t36 14', 6],
    ['gold-dark', disc(60, 142, 52)],
    ['amber', disc(58, 140, 50)],
    ['light faint', 'M58 134q-26-22-34-6 8 14 34 6zM58 134q26-22 34-6-8 14-34 6z'],
    ['wood-dark', disc(58, 142, 7, 16) + disc(58, 121, 6)],
    [
      'wood-dark',
      'M52 138l-14 10-2 12M64 138l14 10 2 12M53 150l-10 14M63 150l10 14M55 116l-6-8M61 116l6-8',
      2.4,
    ],
    ['glint', 'M18 132c4-18 16-28 32-32-14 10-22 20-24 34z'],
  ],
  // A small jug that fell over.
  jug: [
    ['clay-dark', 'M34 88c-30 30-14 78 34 80', 14],
    ['clay', 'M18 46l54-34 26 54c4 34 30 34 60 42 44 14 40 78-14 84-60 4-98-26-92-76z'],
    ['clay-dark', 'M52 116c-6 50 32 80 92 76 34-4 48-32 42-54-12 26-36 34-64 30-34-4-56-24-70-52z'],
    ['clay-dark', 'M12 44L70 8l8 12-58 36z'],
    ['gold', 'M46 98l46-28M58 128c26 4 60-2 82-24', 5],
    ['glint', 'M76 118c14 0 28-2 40-8-6 14-22 20-36 20z'],
    ['clay-dark cut', 'M96 150l8 10-4 8 7 10M44 56l6 8M150 140q8 14 2 30', 1.8],
  ],
  // One of its legs was broken, and mended with resin.
  horse: [
    ['clay-dark', 'M164 104q34 10 24 60l-14-6q6-30-16-34z'],
    ['clay-dark', 'M78 136h20l-2 52H80zM142 136h20l4 50h-18z'],
    [
      'clay',
      'M42 12l8-8 6 12q22 10 28 40t22 42l52-2q22 4 20 28l6 58h-20l-10-46H72l-6 52H46l2-60q-16-22-12-60l-20 6-12-8 4-14 26-26z',
    ],
    ['clay-dark', 'M56 14q32 14 36 58l10 24-12 2q-22-34-34-76z'],
    ['clay-dark cut', 'M66 32l10-4M72 48l12-4M76 64l14-4M82 80l14-4', 3],
    ['wood-dark', disc(34, 34, 4)],
    ['wood-dark cut', 'M10 58l12-3M108 104q10 26 2 34', 2.4],
    ['amber', 'M44 152h27l-2 13H43z'],
    ['glint', 'M44 72q0 22 12 40l-2 20q-14-22-10-60z'],
  ],
  // A gold face with its eyes shut, and the ribbon that held it.
  mask: [
    ['weave-dark', 'M70 128c40-18 60 34 118 6l-6 28c-44 18-76-20-112-6z'],
    ['weave', 'M66 146c40-4 50 44 112 32l-4 14c-56 6-80-24-112-20z'],
    ['gold-dark', 'M10 70c0-40 16-58 42-58s42 18 42 58c0 60-18 110-42 116C28 180 10 130 10 70z'],
    ['gold', 'M10 70c0-40 16-58 42-58s34 18 34 58c0 56-14 98-34 106C28 170 10 126 10 70z'],
    [
      'wood-dark',
      'M22 80c6 8 16 8 22 0M58 80c6 8 16 8 22 0M22 62c6-6 14-6 20-2M60 60c6-4 14-4 20 2M50 84l-4 30h10M38 138c8 6 18 6 26 0',
      5,
    ],
    ['glint', 'M20 54c2-18 10-28 22-32-8 10-12 20-12 32z'],
    ['gold-dark cut', 'M52 18v18M40 22l4 14M64 22l-4 14', 2.2],
  ],
  // Drawn on leather, because paper would look like a piece of a blueprint. One star is green.
  chart: [
    ['wood-dark', 'M10 22q36-18 80-10l4 78 44 10 52-4 2 84q-60 14-178 8z'],
    ['wood-dark', 'M16 28q34-14 68-8l4 76 50 10 46-4 0 74q-60 10-164 6z'],
    ['wood', 'M8 12q42-10 84 0v14q-42-10-84 0zM8 176q90 8 184-4v14q-96 12-184 4z'],
    ['gold faint', 'M30 48L62 40 72 78 40 100 52 138 98 128 134 154 168 122', 2.6],
    [
      'gold',
      star(30, 48, 8) +
        star(62, 40, 10) +
        star(72, 78, 8) +
        star(40, 100, 11) +
        star(52, 138, 9) +
        star(98, 128, 11) +
        star(134, 154, 9) +
        star(168, 122, 10),
    ],
    ['shard', star(88, 160, 11)],
    ['gold', disc(28, 72, 2) + disc(26, 158, 2.4) + disc(116, 116, 2) + disc(158, 160, 2.4)],
  ],
  // Clear glass in a ring of bronze, with a chip and a brown stain.
  lens: [
    ['gold-dark', 'M36 100V14M96 164h92', 12],
    ['gold', 'M22 14h30M188 150v28', 8],
    ['gold-dark', disc(60, 142, 54)],
    ['gold', disc(58, 140, 52)],
    ['crystal', disc(58, 140, 42)],
    ['clay-dark faint', 'M22 158q14 26 42 23 4-10-14-14T22 158z'],
    ['wood-dark', 'M86 109l12 16-14-2z'],
    ['stone-dark cut', 'M84 123l-10 6M84 123l-2 14', 1.8],
    ['glint', 'M24 134c2-14 12-26 28-28-10 10-14 18-16 32z'],
  ],
  // A stool on its side. One of its three legs is newer than the others.
  stool: [
    ['wood-dark', 'M52 116l134 6v16L52 138z'],
    ['wood', 'M52 156l130 18-2 16-128-14z'],
    ['stone-light', 'M52 40l42 6v15l-42-3z'],
    ['wood', 'M34 12h20c8 0 8 176 0 176H34z'],
    ['wood-dark', 'M46 12h8c8 0 8 176 0 176h-8z'],
    ['weave', 'M36 16c-34 6-34 162 0 168z'],
    ['gold', 'M22 48l14 8M14 76l22 8M12 106l24 4M16 138l20 0', 5],
    ['wood-dark', 'M140 122l-6 46', 5],
    ['wood-dark cut', 'M48 20q4 40 0 80M50 120q3 30 0 60M66 126l40 3M70 164l50 6', 1.6],
  ],
  // Nine worlds on bent wires. The one with a lamp still turns.
  orrery: [
    [
      'gold-dark',
      'M56 144Q30 100 28 22M56 144Q74 90 72 24M56 144Q50 100 50 62M56 144Q22 130 18 88M56 144L18 176M56 144Q76 176 104 180M56 144Q100 120 122 132M56 144Q110 160 146 160M56 144Q130 116 180 128',
      4,
    ],
    ['gold', disc(56, 144, 18)],
    ['gold-dark cut', disc(56, 144, 9), 2.6],
    ['clay', disc(28, 20, 12) + disc(104, 180, 11)],
    ['stone', disc(72, 24, 9) + disc(122, 132, 10)],
    ['clay-dark', disc(50, 60, 9)],
    ['paper', disc(18, 86, 10) + disc(146, 160, 12)],
    ['ruby', disc(18, 176, 9)],
    ['shard', disc(180, 128, 14)],
    ['light', disc(180, 128, 5)],
    ['glint', 'M46 136q4-8 12-8-6 4-8 12z'],
  ],
  // The chewed end is at the top.
  stylus: [
    ['paper-dark', 'M20 14q10-8 22 0l6 78q6 40 46 52l96 40-104-14Q30 156 24 96z'],
    ['paper', 'M20 14q8-6 16 0l6 80q8 44 52 56l96 34-100-16Q32 152 26 96z'],
    ['clay-dark cut', 'M22 24l10 4M36 22l-8 8M24 38l12-2M26 48l8 3', 2.6],
    ['gold', 'M30 74l19-3M32 84l18-4', 4],
    ['wood-dark', 'M190 184l-26-10-4 6z'],
    ['glint', 'M28 54l4 0 6 46q8 32 32 44-34-10-40-46z'],
  ],
  // A tag of wood on a string. There is a line on it for every loan.
  ticket: [
    ['weave', 'M52 170q60 30 80-4t56 8M52 170q50 10 74-12t58 2', 4],
    ['wood-dark', 'M14 26L30 8h46l16 18v164H14z'],
    ['wood', 'M14 26L30 8h42l12 16v160H14z'],
    ['wood-dark', disc(50, 168, 9)],
    ['weave', 'M44 172q6-10 14 0', 4],
    ['gold', 'M26 34h46', 5],
    ['wood-dark cut', 'M26 54h30M26 70h30M26 86h30M26 102h30M26 118h30M26 134h30', 4],
    ['shard', 'M64 54l4 4 8-9M64 70l4 4 8-9M64 86l4 4 8-9M64 102l4 4 8-9', 3],
    ['ruby', disc(70, 119, 4) + disc(70, 135, 4)],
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
  // Folded very small, in a crack of the wall.
  page: [
    ...STONE_SLAB,
    [
      'wood-dark',
      'M34 16l10 40-10 32 24 30 18 34 44 10 30 26 4-4-26-34-40-14-18-30-14-22 6-30-16-38z',
    ],
    ['paper-dark', 'M44 98l36-10 14 34-36 14z'],
    ['paper', 'M44 94l34-9 13 32-35 12z'],
    ['paper-dark cut', 'M61 90l13 33M50 111l34-10', 2.4],
    ['stone-dark cut', 'M120 126l20 6 6 14M160 180l6-20 16-6M22 140l10 8', 1.8],
  ],
  // The strings are still tied. There are burns all over it.
  apron: [
    ['linen', 'M30 26Q18 6 40 8t34 18', 5],
    ['linen-dark', 'M26 22h56l4 58 22 14 78 10 4 68-20 18-156 2-6-90 18-20z'],
    ['linen', 'M26 22h50l4 62 24 16 74 8 4 58-20 14-148 4-4-82 16-20z'],
    ['linen-dark', 'M30 28h44M28 176l132-4', 4],
    ['linen-dark', 'M36 116h50v42q-24 10-50 0z'],
    ['linen', 'M36 116h48v38q-24 8-48 0z'],
    ['paper', 'M36 122h48', 2.4],
    ['paper', 'M104 104q30-14 44 0t40-10M104 104q24 22 50 14t34 6', 5],
    ['wood-dark faint', disc(54, 60, 13, 10) + disc(112, 142, 15, 11) + disc(150, 160, 11, 8)],
    ['wood-dark', disc(54, 60, 6, 5) + disc(113, 143, 8, 5) + disc(151, 161, 5, 4)],
  ],
  // A broom, worn down on one side.
  broom: [
    ['wood', 'M26 14l52 104', 14],
    ['glint', 'M22 18l4-6 34 70-5 3z'],
    [
      'paper-dark',
      'M58 120l42-14c40 8 70 30 88 62l-22 4-8 14-24-4-16 10-20-12-22 8C66 170 56 146 58 120z',
    ],
    ['paper', 'M72 126l10 52M82 124l28 56M90 120l54 58M96 116l74 48', 5],
    ['clay-dark', 'M60 128l44-16M62 140l50-18', 8],
  ],
  // The end that drew the circle is black.
  stick: [
    ['wood-dark', 'M20 10l22-2q0 54 14 88 16 36 62 46l70 24-6 20-74-16Q42 156 30 100 18 60 20 10z'],
    ['wood', 'M20 10l16-2q0 54 14 90 16 38 64 50l66 20-2 10-72-14Q42 150 30 98 20 60 20 10z'],
    ['wood', 'M56 92q14-6 22-20l8 6q-6 18-22 26z'],
    ['wood-dark', disc(44, 88, 10, 13)],
    ['wood-dark cut', disc(44, 88, 5, 7) + 'M28 24q2 30 8 44M66 134q20 18 50 22', 2],
    ['soot', 'M142 152l48 16-8 20-52-12 6-8-2-8z'],
    ['ruby faint', 'M134 156l8 4-6 8z'],
    ['glint', 'M24 16l5 0q0 36 8 56l-5 2q-8-26-8-58z'],
  ],
  // The cover of an old book, lying face down. The top of one side is torn off.
  book: [
    ['clay-dark', 'M14 14l70-2 14 6 8 90 16-4 14 10 18-10 16 8 18-6 2 82-72 2-20-4-84 4z'],
    ['clay', 'M14 14l70-2 2 172-72 4z'],
    ['clay', 'M108 112l14-4 14 10 18-10 16 8 16-5 2 71-78 3z'],
    ['gold', 'M26 28l46-2 2 146-48 2zM120 130v44l56-2', 5],
    ['gold', 'M50 72l16 26-16 28-16-28z'],
    ['gold', 'M90 40l8 1M90 70l10 1M91 122l12 1M91 156l12 1', 5],
    ['gold', 'M174 168h14v14h-14zM14 174h14v14H14zM14 14h14v14H14z'],
    ['glint', 'M34 40l28-2v6l-28 2z'],
    ['clay-dark cut', 'M20 100l5 16M78 20l-2 14M132 150l20 14M76 150l-8 20', 1.8],
  ],
};

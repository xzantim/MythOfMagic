import { Component, computed, input } from '@angular/core';
import { NightScene, Scene, clumps, dot, dots } from './night-scene';
import { RUIN_SCENES } from './ruin-scene';
import { Place, PlaceId } from './wayfaring.data';

/** The leaves of a round tree. */
const crown = (x: number, y: number, size: number): string =>
  clumps(x, y - size * 0.35, size) +
  clumps(x - size * 0.85, y + size * 0.2, size * 0.7) +
  clumps(x + size * 0.85, y + size * 0.2, size * 0.7);
/** The side of a round tree that the moon doesn't reach. */
const crownShade = (x: number, y: number, size: number): string =>
  clumps(x + size * 0.95, y + size * 0.35, size * 0.5) +
  clumps(x + size * 0.3, y + size * 0.4, size * 0.44);
/** A fir tree that stands at a point. */
const fir = (x: number, y: number, size: number): string =>
  `M${x} ${y - size}l${size * 0.22} ${size * 0.4}h-${size * 0.09}l${size * 0.2} ${size * 0.35}h-${size * 0.1}l${size * 0.14} ${size * 0.25}h-${size * 0.74}l${size * 0.14}-${size * 0.25}h-${size * 0.1}l${size * 0.2}-${size * 0.35}h-${size * 0.09}z`;
/** A candle with its flame, that stands at a point. */
const wax = (x: number, y: number, height: number): string => `M${x} ${y}v-${height}h4v${height}z`;
const flame = (x: number, y: number, height: number): string =>
  `M${x + 2} ${y - height - 7}q3 4 0 6-3-2 0-6z`;
/** Rows of bricks or shelves need many short lines: one from each point. */
const strokes = (line: string, ...points: [number, number][]): string =>
  points.map(([x, y]) => `M${x} ${y}${line}`).join('');

const CANDLES: [number, number, number][] = [
  [84, 85, 9],
  [91, 85, 14],
  [98, 86, 7],
  [206, 86, 8],
  [213, 85, 15],
  [220, 85, 10],
  [228, 86, 6],
];
const ISLE_CANDLES: [number, number, number][] = [
  [118, 74, 8],
  [126, 71, 12],
  [201, 72, 11],
  [209, 75, 7],
];

/** What each place looks like when the familiar gets there. */
export const TRIP_SCENES: Record<PlaceId, Scene> = {
  // A long wall with a locked gate, and the apple trees that look over it.
  orchard: {
    grain: 'leaf',
    back: 'M74 60h5v30h-5zM126 58h5v30h-5zM198 58h5v30h-5zM250 60h5v30h-5z',
    body: crown(76, 46, 17) + crown(128, 42, 19) + crown(200, 42, 19) + crown(252, 46, 17),
    shade:
      crownShade(76, 46, 17) +
      crownShade(128, 42, 19) +
      crownShade(200, 42, 19) +
      crownShade(252, 46, 17),
    stone:
      'M20 62h122v25H20zM184 62h122v25H184zM140 54h12v33h-12zM174 54h12v33h-12zM138 50h16v5h-16zM172 50h16v5h-16z',
    tints: [
      ['#d2503f', dots(2.6, [66, 46], [82, 38], [88, 52], [118, 40], [134, 30], [142, 46])],
      ['#d2503f', dots(2.6, [190, 46], [204, 34], [214, 44], [242, 50], [256, 38], [264, 48])],
    ],
    rim:
      'M20 63h120M186 63h120M139 51h14M173 51h14' +
      strokes('h9', [30, 70], [52, 76], [74, 69], [96, 77], [116, 70], [38, 82], [84, 83]) +
      strokes('h9', [194, 71], [216, 77], [238, 70], [262, 76], [284, 70], [206, 83], [272, 83]),
    lines: 'M152 58q11-9 22 0M155 57v29M160 55v31M166 55v31M171 57v29M152 72h22',
    light: dot(163, 47, 2),
  },
  // A giant that fell long ago, and hasn't stopped growing leaves.
  oak: {
    grain: 'wood',
    back: fir(26, 86, 30) + fir(44, 86, 22) + fir(292, 86, 32) + fir(306, 86, 24),
    body: 'M52 88c-4-18 2-34 14-38 40 8 92 8 136 0l34-22 5 5-22 24 40-6 1 6-42 13c-40 14-100 14-150 14z',
    shade:
      'M66 50c-12 8-14 24-10 38h20c40 0 100 0 142-14 6-8-2-8-10-6-50 12-100 12-132 6-6-8-10-16-10-24z',
    stone: dot(65, 69, 17.5),
    tints: [
      ['#2f4a35', crown(228, 30, 13) + crown(264, 52, 12) + crown(184, 42, 11)],
      ['#4f7440', crown(226, 28, 11) + crown(262, 50, 10) + crown(182, 40, 9)],
      ['#7f9a4e', crown(224, 25, 6) + crown(260, 47, 5) + crown(180, 37, 5)],
      ['#8a6a44', dot(65, 69, 14)],
    ],
    rim:
      'M70 51c40 8 90 8 132 0M96 64q26 4 50 2M120 72q30 2 54-3M204 48l30-20' +
      dot(65, 69, 10) +
      dot(65, 69, 5.5) +
      dot(65, 69, 1.5),
    lines: 'M56 84l-18-9M54 74l-16-14M58 60L46 48M112 57l4-12M112 45l-4-4M116 45l5-3',
    light: dots(1.4, [146, 34], [158, 26], [208, 14], [92, 38]),
  },
  // Steep green hills, close together, with something to say.
  hills: {
    grain: 'turf',
    back: 'M-20 86q46-66 92-62t62 62zM186 86q30-62 74-60t84 60z',
    body: 'M20 88q46-58 84-54t66 54zM150 88q34-70 72-66t74 66z',
    shade: 'M104 34q38 2 66 54h-40q6-32-26-54zM222 22q38 4 74 66h-46q8-40-28-66z',
    pale: 'M150 90q8-12-2-22t4-18q4 8 0 14 14 14 8 26z',
    tints: [['#c9b27a', 'M194 54h9l5 5-5 5h-9z']],
    rim:
      'M26 82q44-46 78-47M156 82q32-58 64-59' +
      strokes(
        'q3-4 1-8',
        [66, 56],
        [82, 47],
        [100, 56],
        [184, 66],
        [208, 40],
        [232, 50],
        [118, 66],
      ),
    lines:
      'M196 72V52M60 20q14-8 24 0t24 0M96 12q10-5 18 0t18 0M238 12q12-6 20 0t20 0M262 20q8-4 14 0t14 0' +
      strokes('v-12', [76, 60], [222, 40], [262, 62]),
    light: dots(1.6, [76, 46], [222, 26], [262, 48]),
  },
  // A ditch full of kettles, and the tinker's cart beside it.
  ditch: {
    grain: 'wood',
    back: fir(20, 86, 28) + fir(36, 86, 20) + fir(300, 86, 26),
    body: 'M176 66V44q30-22 62 0v22zM176 66h64v8h-64zM60 88q10-26 34-20 8-14 26-8 18-4 22 12 12 4 14 16z',
    shade: 'M212 34q16 2 26 10v22h-16V44q-2-6-10-10zM126 60q14 2 16 12 12 4 14 16h-26q4-16-4-28z',
    stone: 'M72 76h16l-2 11H74zM104 64h18l-2 12h-14zM126 77h14l-2 10h-10z',
    tints: [
      ['#c98a4a', 'M88 66h14l-2 10H90zM93 63h4v3h-4zM112 78h13l-2 9h-9z'],
      ['#b9533f', 'M174 45q32-24 66 0v5q-5 5-11 0-5 5-11 0-5 5-11 0-5 5-11 0-5 5-11 0-5 5-11 0z'],
    ],
    rim: 'M178 42q28-18 58-1M178 60h58M70 76h20M102 64h22M124 77h18M87 66h16M74 76q6-9 12 0M107 64q6-9 12 0',
    lines:
      dot(190, 78, 9) +
      dot(226, 78, 9) +
      'M181 78h18M190 69v18M217 78h18M226 69v18M240 70l20-8M102 68q8 0 6-6M206 50v8',
    light: 'M203 58h6v8h-6z' + dot(147, 82, 1.4) + dot(82, 60, 1.4),
  },
  // Cut steps down to clear water, with a lamp still burning at the bottom.
  quarry: {
    back: 'M-10 86V34l40-6 18 12 26-4 8 50zM330 86V28l-42-6-20 14-26-2-12 52z',
    body: 'M-10 88V48h50v12h26v12h22v16zM330 88V44h-52v14h-28v14h-22v16z',
    shade: 'M-10 60h50v5H-10zM40 72h26v4H40zM278 58h52v6h-52zM250 72h28v4h-28zM278 44h8v44h-8z',
    stone: 'M250 44V20h5v24zM236 20h40v4h-40z',
    pale: 'M60 87q100-7 200 0l-12 8q-88 5-176 0z',
    tints: [
      ['#4fa3c4', 'M64 88q96-6 192 0l-10 6q-86 4-172 0z'],
      ['#ffdf95', dot(160, 92, 3)],
      ['#ffdf9566', dot(160, 91, 7)],
    ],
    rim: 'M-10 49h50v12h26v12h22M330 45h-52v14h-28v14h-22M14 54v4M54 66v4M296 51v5M262 65v4M100 91h22M190 92h28M130 95h14',
    lines: 'M238 24v30M233 54h10l-2 7h-6zM276 24l-22 16',
    light: dot(236, 24, 1.3) + 'M18 42h5v6h-5z',
  },
  // A signpost with one arm too many, and the pedlar's pack.
  crossroads: {
    back: fir(28, 86, 24) + fir(280, 86, 30) + fir(296, 86, 22),
    body: 'M158 88V18h6v70zM132 88q2-16 14-16t12 16zM196 74h36v14h-36z',
    shade: 'M162 18h2v70h-2zM146 72q12 0 12 16h-8q2-10-4-16zM218 74h14v14h-14z',
    stone:
      'M166 24h30l7 5-7 5h-30zM156 36h-32l-7 5 7 5h32zM166 48h24l7 5-7 5h-24zM156 58h-20l-6 4 6 4h20zM166 64h20l6 4-6 4h-20zM150 14l8-9 6 6-6 9z',
    pale: 'M40 100q50-14 116-14h10q60 0 120 14h-60q-30-8-60-9-34 1-70 9z',
    tints: [
      ['#b9533f', 'M194 70h40v6h-40zM210 76h6v12h-6z'],
      ['#d9a44a', dots(3, [203, 67], [212, 66], [222, 67])],
    ],
    rim: 'M159 86V20M168 25h27M126 37h28M168 49h21M137 59h18M168 65h17M172 29h16M130 41h18M172 53h12',
    lines: 'M238 88V50M238 50h9',
    light: 'M244 52h6v9h-6z',
  },
  // Stalls with striped roofs that weren't there yesterday, under a string of lanterns.
  market: {
    grain: 'wood',
    back: 'M14 86V58l20-12 20 12v28zM266 86V58l20-12 20 12v28z',
    body: 'M64 88V60h4v28zM112 88V60h4v28zM134 88V54h4v34zM190 88V54h4v34zM210 88V60h4v28zM258 88V60h4v28zM64 74h52v14H64zM134 72h60v16h-60zM210 74h52v14h-52z',
    shade: 'M64 78h52v10H64zM134 77h60v11h-60zM210 78h52v10h-52z',
    tints: [
      ['#a8486a', 'M60 62l8-16h44l8 16zM206 62l8-16h44l8 16z'],
      [
        '#e6d6b0',
        'M72 62l3-16h9l-2 16zM96 62l-1-16h9l4 16zM218 62l3-16h9l-2 16zM242 62l-1-16h9l4 16z',
      ],
      ['#4f7fb0', 'M130 56l10-20h48l10 20z'],
      ['#e6d6b0', 'M143 56l5-20h9l-2 20zM171 56l-1-20h9l6 20z'],
      ['#7fb95a', dots(3, [76, 72], [84, 71])],
      ['#d2503f', dots(3, [95, 72], [103, 71], [222, 71])],
      ['#b98be0', 'M148 72v-8h6v8zM160 72v-11h5v11zM232 72v-7h6v7z'],
      ['#e0a040', 'M172 72a7 7 0 0 1 14 0zM244 72a5 5 0 0 1 10 0z'],
    ],
    rim: 'M60 62h60M130 56h68M206 62h60M64 74h52M134 72h60M210 74h52',
    lines: 'M20 24q36 18 74 4 34 12 68 0 36 12 70 0 36 14 72-4',
    light:
      dots(3.2, [56, 35], [128, 35], [196, 35], [268, 35]) +
      dots(2, [90, 68], [164, 50], [236, 68]),
  },
  // A door down into the cold, with candles all the way to the step.
  cellar: {
    grain: 'turf',
    back: 'M-20 86q90-60 170-56t190 56z',
    body: 'M104 88q0-50 56-50t56 50z',
    shade: 'M160 38q56 0 56 50h-34q4-34-22-50z',
    stone:
      'M128 88V66a32 25 0 0 1 64 0v22h-8V67a24 19 0 0 0-48 0v21zM118 85h84v5h-84zM112 90h96v5h-96z',
    pale: CANDLES.map((each) => wax(...each)).join(''),
    rim:
      'M108 80q4-38 50-41M129 66a31 24 0 0 1 62 0M118 85h84M112 90h96' +
      strokes('l-2-6', [116, 60], [132, 46], [150, 40], [172, 41], [190, 48], [204, 62]),
    lines: 'M136 72h48M160 50v36M148 78v2M172 78v2',
    light: 'M137 87V67a23 18 0 0 1 46 0v20z' + CANDLES.map((each) => flame(...each)).join(''),
  },
  // A rock in the sea, with a cottage and rather a lot of candles.
  isle: {
    grain: 'turf',
    back: 'M20 80q14-12 30 0zM274 80q12-10 26 0z',
    body: 'M82 90q12-18 40-20 40-10 76 2 28 2 42 18z',
    shade: 'M198 72q28 2 42 18h-60q24-4 18-18zM144 50h40v24h-40z',
    stone: 'M144 50l18-16 18 16-8 24h-28zM138 52l24-22 26 22-4 3-22-18-20 18zM176 26h7v14l-7-6z',
    pale:
      ISLE_CANDLES.map((each) => wax(...each)).join('') +
      'M-60 91q30-3 60 0t60 0 60 0 60 0 60 0 60 0 60 0v2q-30 3-60 0t-60 0-60 0-60 0-60 0-60 0-60 0z',
    tints: [
      ['#3f6f94', 'M-400 92h1160v12H-400z'],
      ['#8a5a3a', 'M250 88h36l-6 8h-24z'],
    ],
    rim: 'M88 86q12-14 34-15M140 51l22-20M20 97h30M96 98h40M200 97h34M290 98h26M150 56h6M150 66h5',
    smoke: 'M180 26q-6-6 0-11t0-9',
    lines: 'M268 88V66M268 67l12 14h-12',
    light:
      'M154 74V62a5 5 0 0 1 10 0v12zM174 58h6v7h-6z' +
      ISLE_CANDLES.map((each) => flame(...each)).join(''),
  },
  // Still water with reeds, a heron, and more stars than there should be.
  pond: {
    grain: 'turf',
    back: crown(36, 66, 14) + crown(286, 64, 16),
    body: 'M-10 88q30-10 60-8t40 8zM232 88q14-10 44-10t60 10z',
    pale: 'M50 88q110-9 220 0-14 10-110 10T50 88z',
    tints: [
      ['#4f86b8', 'M58 88q102-7 204 0-18 8-102 8T58 88z'],
      [
        '#cfe6ff',
        dots(1.1, [96, 89], [118, 93], [140, 88], [176, 92], [204, 89], [226, 91], [160, 95]),
      ],
      ['#c9d6da', 'M196 60q10-8 22 0 10 6 14 14-12-4-20-2-14 2-16-12z'],
      ['#c9d6da', 'M198 64q-10-8-4-20 1-6 8-6 5 1 5 5-3 1-5 1-5 8 2 16z'],
    ],
    rim: 'M84 92h18M190 95h22M140 91h14M198 60q10-7 20 1',
    lines:
      'M206 39l14 3M208 72v18M214 72v18M66 88V58M72 88V50M78 88V62M84 89V56M250 88V60M256 88V52M262 88V64' +
      'M66 58v-5M72 50v-7M84 56v-6M250 60v-6M256 52v-7',
    light: dots(1.5, [120, 70], [142, 58], [160, 74], [178, 48], [106, 48], [134, 38], [236, 40]),
  },
  // A well with the wrong stars in it, and some of them on their way up.
  well: {
    grain: 'slate',
    back: fir(30, 86, 30) + fir(50, 86, 22) + fir(274, 86, 26) + fir(294, 86, 34),
    body: 'M126 88V66h68v22zM130 66V34h5v32zM185 66V34h5v32zM120 38l40-22 40 22v4h-80z',
    shade: 'M160 16l40 22v4h-24zM174 66h20v22h-20zM187 34h3v32h-3z',
    stone:
      'M122 62h76v6h-76zM128 72h14v6h-14zM146 72h16v6h-16zM166 72h12v6h-12zM134 81h16v6h-16zM154 81h14v6h-14z',
    rim: 'M121 38l39-21M122 63h76M131 60V40',
    lines: 'M135 48h50M160 48v6M155 54h10l-2 7h-6zM185 48h6v5',
    light:
      'M134 62q26-7 52 0z' +
      (
        [
          [148, 30, 0],
          [172, 24, 1],
          [160, 8, 1],
          [184, 6, 0],
          [142, 12, 0],
          [204, 22, 1],
          [116, 22, 1],
        ] as const
      )
        .map(([x, y, big]) =>
          big
            ? `M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z`
            : dot(x, y, 1.1),
        )
        .join(''),
  },
  // Twelve tall windows. Somebody has left a lamp on at the ninth desk.
  scriptorium: {
    grain: 'slate',
    back: 'M250 86V20l12-18 12 18v66z',
    body: 'M50 88V46h200v42zM40 48l18-24h184l18 24z',
    shade: 'M58 24h184l18 24H40l3-4h200zM238 48h12v40h-12zM266 10l8 10v66h-8z',
    stone: 'M36 46h228v4H36zM60 50h4v38h-4zM108 50h4v38h-4zM156 50h4v38h-4zM204 50h4v38h-4z',
    tints: [
      [
        '#0a131c',
        Array.from({ length: 12 }, (_, i) => 68 + i * 12 + Math.floor(i / 3) * 12)
          .map((x) => `M${x} 78V62a4 4 0 0 1 8 0v16z`)
          .join(''),
      ],
      ['#ffdf95', 'M188 78V62a4 4 0 0 1 8 0v16z'],
      ['#ffdf9540', 'M184 88l4-10h8l4 10z'],
    ],
    rim: 'M42 47l17-22h182M36 47h228M252 20v24M66 33h14M96 38h16M128 31h12M160 37h16M196 32h14M222 39h10',
    lines: 'M262 2v-6M259-1h6',
    light: 'M259 24h6v9h-6z',
  },
  // Built out of its own books, as far as anybody can tell.
  library: {
    grain: 'brick',
    back: 'M40 86V50h34v36zM246 86V46h36v40z',
    body: 'M104 88V38h112v50zM96 40l64-32 64 32z',
    shade: 'M160 8l64 32h-26zM196 40h20v48h-20z',
    stone:
      'M94 38h132v5H94zM92 84h136v6H92zM112 43h8v41h-8zM136 43h8v41h-8zM176 43h8v41h-8zM200 43h8v41h-8z',
    tints: [
      ['#a8483f', 'M50 80h28v6H50zM240 74h26v6h-26zM54 62h22v6H54z'],
      ['#4f7f9a', 'M46 74h30v6H46zM244 80h30v6h-30zM250 62h20v6h-20z'],
      ['#c99a4a', 'M52 68h24v6H52zM246 68h28v6h-28zM252 56h16v6h-16zM58 56h16v6H58z'],
      ['#e6d6b0', 'M145 26q8-5 15 0 7-5 15 0v8q-8-4-15 0-7-4-15 0z'],
    ],
    rim: 'M98 40l62-31M94 39h132M92 85h136M113 45v38M137 45v38M177 45v38M201 45v38M50 80h28M46 74h30M240 74h26M246 68h28',
    lines: 'M160 26v8',
    light: 'M150 84V60a10 10 0 0 1 20 0v24zM122 52h12v10h-12zM186 52h12v10h-12z',
  },
  // Beds in rows, each with a label, and a glasshouse at the end.
  garden: {
    grain: 'turf',
    back: crown(30, 66, 14) + fir(296, 86, 30),
    body: 'M52 90l6-8h54l-4 8zM122 90l4-8h48l2 8zM190 90l-4-8h50l6 8z',
    stone: 'M180 80V44q34-34 68 0v36zM50 88h60v3H50zM120 88h58v3h-58zM188 88h56v3h-56z',
    shade: 'M214 27q18 0 34 17v36h-14V44q-6-12-20-17z',
    tints: [
      ['#5c8f63', crown(66, 78, 6) + crown(88, 78, 7) + crown(136, 78, 6) + crown(160, 77, 7)],
      ['#d777c4', dots(2, [62, 74], [70, 72], [66, 78])],
      ['#f5d75a', dots(2, [84, 73], [92, 72], [88, 78], [80, 78])],
      ['#cfd4f2', dots(2, [132, 74], [140, 73], [136, 79])],
      ['#e2743c', dots(2, [156, 72], [164, 72], [160, 78], [167, 78])],
      ['#e6d6b0', 'M100 74h8v5h-8zM147 74h8v5h-8zM172 74h7v5h-7z'],
    ],
    rim: 'M181 78V44q33-32 66 0v34M181 58h66M181 70h66M198 33v47M214 28v52M230 33v47M50 88h60M120 88h58',
    lines: 'M104 79v8M151 79v8M175 79v8',
    light:
      dot(206, 62, 3) + dot(222, 50, 2.4) + dots(1.3, [112, 60], [128, 52], [146, 62], [76, 58]),
  },
  // The first steps of the Long Stair are under the black cistern.
  stair: RUIN_SCENES.cistern,
  // Two white peaks, and between them a well with the moon in it. There is none in the sky.
  moonwell: {
    isMoonless: true,
    grain: 'slate',
    back: 'M12 90L70 12 96 44 108 34 146 90zM174 90L214 32 226 42 252 8 312 90z',
    body: 'M136 90V74h48v16z',
    shade: 'M70 12l26 32 12-10 38 56h-44L82 52zM252 8l60 82h-36L256 48zM170 74h14v16h-14z',
    stone: 'M132 69h56v6h-56z',
    tints: [
      [
        '#e6eefa',
        'M70 12l19 24-8 4-6-6-7 9-7-7-9 3zM252 8l19 27-8 5-7-8-8 9-6-7-8 4zM108 34l9 13-9 1-6-5zM214 32l7 9-9 6-6-3z',
      ],
      ['#6fa86a', crown(112, 85, 6) + crown(206, 85, 7) + crown(94, 87, 4) + crown(226, 87, 5)],
      ['#cfd4f2', dots(1.8, [108, 80], [116, 79], [202, 79], [94, 84])],
      ['#d777c4', dots(1.8, [211, 78], [207, 84], [226, 83], [90, 86])],
      ['#f5d75a', dots(1.8, [112, 85], [230, 86], [199, 85])],
      ['#cfe2ff33', 'M140 69L126 10H194L180 69z'],
      ['#cfe2ff44', 'M147 69L141 26H179L173 69z'],
    ],
    rim: 'M133 70h54M13 89L70 13M175 89l39-56M226 42l26-33M138 80h12M154 80h14M145 85h14M163 85h12',
    light:
      'M142 69a18 4 0 0 1 36 0z' +
      dots(1.3, [150, 58], [168, 50], [156, 40], [172, 32], [146, 28], [162, 20]),
  },
};

/** The colour of the evening in each place. */
export const TRIP_SKIES: Record<PlaceId, string> = {
  orchard: '#7a9a4a',
  oak: '#94803c',
  hills: '#4f9480',
  ditch: '#94684f',
  quarry: '#4a88ac',
  crossroads: '#b08a3e',
  market: '#8a52ac',
  cellar: '#a8803f',
  isle: '#c47a4c',
  pond: '#4c94b8',
  well: '#5264c0',
  scriptorium: '#a0744a',
  library: '#84569a',
  garden: '#5ca070',
  stair: '#2b3560',
  moonwell: '#6a80c4',
};

/** A picture of a place that familiars go to. Only to look at, so it loads after the words. */
@Component({
  imports: [NightScene],
  selector: 'app-trip-scene',
  styles: `
    :host {
      display: block;
    }
  `,
  template: `<app-night-scene [scene]="scene()" [sky]="sky()" />`,
})
export class TripScene {
  readonly place = input.required<Place>();
  protected readonly scene = computed(() => TRIP_SCENES[this.place().id]);
  protected readonly sky = computed(() => TRIP_SKIES[this.place().id]);
}

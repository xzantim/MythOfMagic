import { Scene, dot, dots } from './night-scene';

/*
 * The pictures of the Listening House: the hill in the valley picture, and the gate on its own screen.
 * Both grow with the stages. The grid is the one of night-scene.ts, where the ground is at 84.
 */

type Painted = [string, string];

const STONE = '#8b949b';
const LIT_STONE = '#a9b1b5';
const DARK_STONE = '#4c565f';
const HILL = 'color-mix(in srgb, var(--sky) 34%, #16222c)';
const WOOD = '#6b4a2f';
const DARK_WOOD = '#3f2b1d';
const NETTLE = '#4c7a55';
const COAT = '#8c4a3c';
const UMBRELLA = '#3f6f86';
const SHADOW = '#0b131d';
const LAMP = '#ffdf95';

/** The hill in the picture of the whole valley, behind the towers. There are stones on it from the start. */
export function houseInValley(finished: number): { strokes: Painted[]; light: string } {
  const hill: Painted = [HILL, 'M0 80Q50 58 76 46q22-9 44 0 30 14 70 34z'];
  if (finished === 0) {
    return {
      strokes: [
        hill,
        [STONE, 'M87 44l1-6 5-1 1 7zM96 43l2-3 4 1 1 3zM105 44v-9l4-1 1 10z'],
        [DARK_STONE, 'M91 44v-6l2-1 1 7zM108 44V34.500l1-.5 1 10z'],
      ],
      light: '',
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
  const lamps: [number, number][] = [
    ...(finished >= 3 ? [[88.5, top + 9] as [number, number]] : []),
    ...(finished >= 12 ? [[109.5, top + 9] as [number, number]] : []),
    ...(finished >= 20 ? [[99, top - 5] as [number, number]] : []),
  ];
  return { strokes, light: dots(finished >= 20 ? 1.7 : 1.2, ...lamps) };
}

/** Where the coat hangs, for each hook that the player can choose. */
const COAT_AT: Record<string, number> = { first: 212, worn: 230, last: 248 };

const nettles = (...at: [number, number][]): string =>
  at
    .map(
      ([x, tall]) =>
        `M${x} 86v-${tall}h.9v${tall}zM${x - 3} ${86 - tall * 0.8}l3.500 2 3.500-2-3.500 4zM${x - 3.5} ${86 - tall * 0.5}l4 2 4-2-4 4z`,
    )
    .join('');

const lampOn = (x: number, y: number): Painted[] => [
  [
    DARK_WOOD,
    `M${x - 5} ${y - 7}h10v2h-10zM${x - 4} ${y + 6}h8v2h-8zM${x - 0.6} ${y - 12}h1.200v5h-1.200z`,
  ],
  [LAMP, `M${x - 3.5} ${y - 5}h7v11h-7z`],
];

/** Somebody next to it, to show how big it is. */
const PLAYER: Painted[] = [
  [COAT, 'M141 88l1.200-6h2.600l1.200 6z'],
  ['#e8c9a0', dot(143.5, 80.6, 1.4)],
];

/** The gate, as the player sees it on the screen of the House. */
export function gateScene(finished: number, choices: Record<string, string>): Scene {
  const has = (stage: number) => finished >= stage;
  const strokes: Painted[] = [];
  const add = (...more: Painted[]) => strokes.push(...more);

  add([HILL, 'M-60 90Q60 30 160 18q90 8 230 72z']);
  // The walls on both sides, which come out of the hill as it's cleared away.
  const wall = has(16) ? 6 : has(11) ? 22 : has(4) ? 40 : 58;
  add(
    [
      DARK_STONE,
      `M70 88V${wall + 6}l8-3 9 2 10-4 12 3 11-2V88zM200 88V${wall + 1}l12 2 12-3 11 4 15-1 6 5V88z`,
    ],
    [
      STONE,
      `M70 ${wall + 9}l8-3 9 2 10-4 12 3 11-2v2l-11 2-12-3-10 4-9-2-8 3zM200 ${wall + 4}l12 2 12-3 11 4 15-1 6 5v2l-6-5-15 1-11-4-12 3-12-2z`,
    ],
  );
  // The gate itself. One side broke off lower down than the other.
  const [left, right] = has(4) ? [-10, -10] : [22, 40];
  add(
    [STONE, `M118 88V${left}h16v${88 - left}zM186 88V${right}h16v${88 - right}z`],
    [LIT_STONE, `M118 88V${left}h4v${88 - left}zM186 88V${right}h4v${88 - right}z`],
    [DARK_STONE, `M130 88V${left}h4v${88 - left}zM198 88V${right}h4v${88 - right}z`],
  );
  if (!has(4)) {
    add([STONE, 'M206 88l3-9 26-6 5 8-4 7z'], [DARK_STONE, 'M214 88l24-8 2 1-4 7z']);
  }
  if (has(5)) {
    add(
      [SHADOW, 'M134 88V2h52v86z'],
      [WOOD, 'M134 88V2l14 6v80zM186 88V2l-14 6v80z'],
      [DARK_WOOD, 'M138 88V4h1v84zM143 88V6h1v82zM181 88V4h1v84zM176 88V6h1v82z'],
    );
  } else {
    add([SHADOW, has(4) ? 'M134 88V2h52v86z' : 'M134 88V46l52 12v30z']);
  }
  if (has(4)) {
    add(
      [STONE, 'M112-10v-14h96v14z'],
      [LIT_STONE, 'M112-22v-2h96v2z'],
      [DARK_STONE, 'M112-10v-2h96v2z'],
    );
  }
  if (has(2) && !has(14))
    add([WOOD, 'M84 66l30-6v2l-30 6z'], ['#b9a77f', 'M84 68l30-6v5q-15 6-30 6z']);
  if (has(14))
    add([DARK_WOOD, 'M100-24L160-48l60 24z'], [WOOD, 'M96-22L160-50l64 28-4 1-60-25-60 25z']);
  if (has(15)) add(['#c9a45a', 'M154-24q1-10 6-10t6 10l2 3h-16z'], [DARK_WOOD, dot(160, -20, 1.6)]);
  if (has(17)) {
    add([
      '#9ff0dc',
      Array.from(
        { length: 15 },
        (_, i) =>
          `M${121 + i * 5.3}-14v-${i % 3 ? 5 : 6}l2 ${i % 2 ? 2 : -1}v1l-1 1v${i % 3 ? 3 : 4}z`,
      ).join(''),
    ]);
  }
  if (has(6) && !has(16)) add([NETTLE, dots(2.4, [76, 60], [92, 57], [208, 62], [240, 60])]);
  if (has(16)) add([NETTLE, dots(1.8, [74, 20], [90, 17], [246, 18], [252, 24])]);
  if (has(8)) {
    const hooks = Array.from({ length: 20 }, (_, i) => `M${208 + i * 2.2} 64h.8v3h-.8z`).join('');
    add([LIT_STONE, hooks]);
    const at = COAT_AT[choices['coat']];
    if (at)
      add([COAT, `M${at - 3} 67l3-2 3 2 1.500 13h-9z`], [DARK_WOOD, `M${at - 0.3} 67h.6v12h-.6z`]);
  }
  if (has(13)) {
    const coat = COAT_AT[choices['coat']] ?? 212;
    const umbrella: Record<string, Painted[]> = {
      door: [
        [UMBRELLA, 'M190 88l-1.500-14 1.500-2 1.500 2z'],
        [DARK_WOOD, 'M189.700 74v-5h.8v5z'],
      ],
      open: [
        [
          UMBRELLA,
          'M88 66q10-13 20 0l-3.300-1.500-3.400 1.500-3.300-1.500-3.300 1.500-3.400-1.500z',
        ],
        [DARK_WOOD, 'M97.600 65h.8v15h-.8z'],
      ],
      hook: [[UMBRELLA, `M${coat + 7} 82l-1.500-13 1.500-3 1.500 3z`]],
    };
    add(...(umbrella[choices['umbrella']] ?? []));
  }
  if (has(9))
    add([WOOD, 'M92 88l1-8h10l1 8h-2l-1-6h-6l-1 6z'], ['#e9dfc4', 'M92 80l6-1.500 6 1.500-6 .8z']);
  if (has(18)) add([WOOD, 'M72 80h16v2H72zM74 82h2v6h-2zM84 82h2v6h-2z']);
  if (has(19)) {
    add([
      LAMP,
      dots(1.1, ...Array.from({ length: 9 }, (_, i): [number, number] => [206 + i * 5.5, 56])),
    ]);
  }
  if (has(3)) add(...lampOn(126, 22));
  if (has(12)) add(...lampOn(194, 22));
  if (has(20)) add(...lampOn(160, 14));
  // El, who only has an edge at first.
  if (has(20)) {
    add(
      [SHADOW, 'M104 88l2-26q-1-6 2-8-2-6 2-8 4-1 4 4l-1 4q4 2 3 8l3 26z'],
      [SHADOW, dot(110.5, 45.5, 2)],
    );
  } else {
    add(['#0b131d99', 'M106 88q3-22 2-34 1-7 4-8-2 6-1 10 1 14-1 32z']);
  }
  if (has(11)) {
    add(
      [STONE, 'M100 88h120l4 3H96zM92 92h136l4 3H88z'],
      [DARK_STONE, 'M96 91h128v1H96zM88 95h144v1H88z'],
    );
  }
  add(...PLAYER);
  const wild: [number, number][] = [
    ...(has(1)
      ? []
      : ([
          [126, 16],
          [150, 13],
          [158, 18],
          [168, 14],
          [178, 17],
        ] as [number, number][])),
    ...(has(6)
      ? []
      : ([
          [84, 14],
          [92, 18],
          [214, 15],
          [224, 18],
        ] as [number, number][])),
    ...(has(16)
      ? []
      : ([
          [76, 11],
          [246, 13],
        ] as [number, number][])),
  ];
  if (wild.length) add([NETTLE, nettles(...wild)]);

  const lights: [number, number][] = [
    ...(has(3) ? [[126, 22] as [number, number]] : []),
    ...(has(12) ? [[194, 22] as [number, number]] : []),
    ...(has(20) ? [[160, 14] as [number, number]] : []),
  ];
  return {
    body: '',
    tints: strokes,
    light: dots(3, ...lights),
    above: 56,
    front: 10,
    isMoonless: true,
  };
}

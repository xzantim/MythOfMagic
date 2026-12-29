import { Component, computed, inject } from '@angular/core';
import { AttributeService } from './attribute.service';
import { BuildingLineId, Tier } from './game.data';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { KeepsakeService } from './keepsake.service';
import { TREE_LANTERNS, treeInValley } from './keepsake-props';
import { houseInValley } from './listening-drawings.data';
import { ListeningService } from './listening.service';
import { NightScene, Scene, dot } from './night-scene';
import { pictureOf } from './pictures.data';
import { DECORATIONS, DecorationId } from './valley.data';
import {
  FRONT,
  FRONT_RIVER,
  FRONT_ROW,
  GREAT_TREE,
  GREAT_TREE_SKY,
  GROUND,
  MEADOW,
  Place,
  RIVER,
  VALLEY_DRAWINGS,
  YOUNG_TREE,
  shrine,
  visitors,
} from './valley-drawings';
import { ValleyService } from './valley.service';
import { WakingService } from './waking.service';

/** The colour of a building's own material at night. The higher the share, the more light is on it. */
const atNight = (tint: string, share: number): string =>
  `color-mix(in srgb, ${tint} ${share}%, #16222e)`;
const LAMP = '#ffdf95';

type Painted = [string, string];

/** Draws one building that stands at a point. The tier decides its shape, so that a row isn't dull. */
const DRAW: Record<BuildingLineId, (x: number, y: number, tier: Tier, tint: string) => Painted[]> =
  {
    // High up on the ridge, each a little taller or thinner than the last.
    tower: (x, y, tier, tint) => {
      const top = y - 24 - ((tier * 7) % 13);
      const half = 5 + (tier % 3);
      const roofs = [
        `M${x - half - 3} ${top + 1}L${x} ${top - 15}L${x + half + 3} ${top + 1}z`,
        `M${x - half - 2} ${top + 2}v-8h4v3h${half - 3}v-3h4v3h${half - 3}v-3h4v8z`,
        `M${x - half - 1} ${top + 1}a${half + 1} ${half + 3} 0 0 1 ${half * 2 + 2} 0zM${x - 0.6} ${top - half - 8}h1.2v7h-1.2z`,
      ];
      return [
        [atNight(tint, 38), `M${x - half} ${y + 6}V${top}h${half * 2}v${y + 6 - top}z`],
        [atNight(tint, 18), `M${x + half * 0.3} ${y + 6}V${top}h${half * 0.7}v${y + 6 - top}z`],
        [atNight(tint, 72), roofs[tier % 3]],
        [LAMP, `M${x - 2} ${top + 6}h3.5v5h-3.5zM${x - 1} ${top + 17}h3v4h-3z`],
      ];
    },
    // A door in the hillside with a beam over it, and a heap of what came out.
    mine: (x, y, tier, tint) => [
      ['#6b4524', `M${x - 9} ${y}l2-15h14l2 15h-3l-2-12h-8l-2 12z`],
      ['#0a131c', `M${x - 6} ${y}l2-12h8l2 12z`],
      [LAMP, dot(x, y - 9, 1.4)],
      [atNight(tint, 85), `M${x + 9} ${y}l3-6 4-2 4 3 3 5z`],
      [atNight(tint, 55), `M${x + 15} ${y}l1-8 4 3 3 5z`],
    ],
    // A tent and a stack of logs, with the fire going.
    camp: (x, y, tier, tint) => [
      [atNight(tint, 80), `M${x - 13} ${y}l11-17 11 17z`],
      [atNight(tint, 45), `M${x - 2} ${y - 17}l11 17h-6z`],
      ['#0a131c', `M${x - 5} ${y}l3-9 3 9z`],
      ['#e8803f', `M${x + 14} ${y}q-4-4 0-9 4 5 0 9z`],
      [LAMP, `M${x + 14} ${y}q-2-2 0-5 2 3 0 5z`],
    ],
    // A bed with three plants in it.
    garden: (x, y, tier, tint) => [
      ['#3d2b1c', `M${x - 13} ${y}q13-5 26 0v2h-26z`],
      [
        '#4c7a55',
        `M${x - 9} ${y - 1}v-6h1v6zM${x - 0.5} ${y - 2}v-8h1v8zM${x + 8} ${y - 1}v-6h1v6z`,
      ],
      [
        atNight(tint, 88),
        tier % 2
          ? dot(x - 8.5, y - 8, 2.6) + dot(x, y - 11, 3) + dot(x + 8.5, y - 8, 2.6)
          : `M${x - 8.5} ${y - 12}l3 5h-6zM${x} ${y - 15}l3.5 6h-7zM${x + 8.5} ${y - 12}l3 5h-6z`,
      ],
    ],
  };

/** Where the rows are, from the furthest to the nearest. */
const ROWS: { line: BuildingLineId; y: number; middle: number; apart: number }[] = [
  { line: 'tower', y: 60, middle: 160, apart: 37 },
  { line: 'mine', y: 73, middle: 178, apart: 47 },
  { line: 'camp', y: 85, middle: 146, apart: 42 },
  { line: 'garden', y: 97, middle: 163, apart: 34 },
];

/** The two hills that the towers and the mines stand on. */
const RIDGES: Partial<Record<BuildingLineId, Painted>> = {
  tower: [
    'color-mix(in srgb, var(--sky) 30%, #17222f)',
    'M-400 102V64q90-12 200-6t190 0 170 2 180 0 200-2 220 4v40z',
  ],
  mine: [
    'color-mix(in srgb, var(--sky) 20%, #131d29)',
    'M-400 102V76q110-9 220-5t180-1 160 3 170-2 210 4 220-2v29z',
  ],
  camp: [
    'color-mix(in srgb, var(--sky) 12%, #0e1721)',
    'M-400 102V87q160-7 320-3t240 1 260-2 340 2v17z',
  ],
};

/** The way down to the Long Stair: a low doorway in the hill, with a lamp in it. */
const STAIR_DOOR: Painted[] = [
  ['#4d5a5e', 'M205 88v-9q0-6 6-6t6 6v9z'],
  ['#0a131c', 'M207 88v-8q0-5 4-5t4 5v8z'],
  [LAMP, `${dot(211, 80, 1.3)}M208.4 88l.8-2h3.6l.8 2z`],
];

/** The colour of the sky, unless the player has chosen another. */
const EVENING = '#b0694a';

/** The lanterns in the great tree. */
const treeLights = TREE_LANTERNS.map(([x, y]) =>
  dot(GREAT_TREE[0] + x * GREAT_TREE[2], GREAT_TREE[1] + y * GREAT_TREE[2], 1.6),
).join('');

/** From the back to the front: what comes later is painted over what comes before. */
const PAINTED: DecorationId[] = [
  'aurora',
  'dusk',
  'dawn',
  'stars',
  'dome',
  'kite',
  'lanterns',
  'tree',
  'stones',
  'mill',
  'signpost',
  'bridge',
  'lamps',
  'sheep',
  'bench',
  'cat',
  'hives',
  'scarecrow',
];

/**
 * The player's own valley above the buildings. Every kind of building that they have stands in it, in
 * the colour of its material. The newest is in the middle, because a phone only shows that part.
 */
@Component({
  imports: [NightScene],
  selector: 'app-valley-view',
  styles: `
    :host {
      display: block;
    }
  `,
  template: `<app-night-scene [scene]="scene()" [sky]="sky()" />`,
})
export class ValleyView {
  private readonly game = inject(GameService);
  private readonly attributes = inject(AttributeService);
  private readonly valley = inject(ValleyService);
  private readonly divinity = inject(DivinityService);
  private readonly keepsake = inject(KeepsakeService);
  private readonly house = inject(ListeningService);
  private readonly waking = inject(WakingService);
  /** What the player has put there, in the order that it is painted in. */
  private readonly decorations = computed(() => {
    const shown = this.valley.shown();
    return PAINTED.filter((id) => shown.includes(id)).map((id) => ({ id, ...VALLEY_DRAWINGS[id] }));
  });
  protected readonly sky = computed(() => {
    const shown = this.valley.shown();
    return DECORATIONS.find(({ id, sky }) => sky && shown.includes(id))?.sky ?? EVENING;
  });
  /** The tiers that the player has of each line. As a text, it only changes with a new building. */
  private readonly built = computed(() => {
    const owned = this.game.owned();
    return ROWS.map(({ line }) => {
      const { tiers } = this.game.buildingLines.find(({ id }) => id === line)!;
      return tiers.filter(({ id }) => owned[id] > 0).map(({ tier }) => tier);
    })
      .map((tiers) => tiers.join(' '))
      .join(',');
  });
  protected readonly scene = computed<Scene>(() => {
    const built = this.built().split(',');
    const tints = ROWS.flatMap(({ line, y, middle, apart }, row): Painted[] => {
      const tiers = built[row].split(' ').filter(Boolean).map(Number).reverse() as Tier[];
      const ridge = RIDGES[line];
      const buildings = tiers.flatMap((tier, index) => {
        // To the right, to the left, and so on, further and further out.
        const side = (index % 2 ? 1 : -1) * Math.ceil(index / 2);
        return DRAW[line](middle + side * apart, y, tier, pictureOf(`${line}${tier}`).tint);
      });
      const all = ridge ? [ridge, ...buildings] : buildings;
      return line === 'tower' ? [...all, ...this.strokesIn('towers')] : all;
    });
    const shown = this.valley.shown();
    const hasRiver = shown.includes('bridge') || shown.includes('mill');
    const meadow = this.strokesIn('meadow');
    const gods = this.divinity.joined();
    const ending = this.waking.bestEnding();
    const isGreat = ending === 'utopian';
    const look = this.keepsake.look();
    const house = houseInValley(this.house.finished());
    return {
      body: '',
      tints: [
        ...this.strokesIn('behind'),
        ...house.strokes,
        ...(isGreat ? treeInValley(look, true, GREAT_TREE) : []),
        ...tints,
        ...(this.attributes.isOpen() ? STAIR_DOOR : []),
        ...(ending === 'good' ? treeInValley(look, false, YOUNG_TREE) : []),
        ...(meadow.length || gods.length
          ? [
              ...GROUND,
              ...(gods.length ? FRONT_ROW : []),
              ...(hasRiver ? RIVER : []),
              ...(hasRiver && gods.length ? [FRONT_RIVER] : []),
              ...meadow,
            ]
          : []),
        ...gods.flatMap(shrine),
        ...(isGreat ? visitors() : []),
      ],
      light: this.decorations()
        .map(({ light }) => light ?? '')
        .concat(house.light)
        .concat(isGreat ? treeLights : '')
        .join(''),
      above: Math.max(isGreat ? GREAT_TREE_SKY : 0, house.above),
      front: gods.length ? FRONT : meadow.length ? MEADOW : 0,
    };
  });

  private strokesIn(place: Place): Painted[] {
    return this.decorations()
      .filter((each) => each.place === place)
      .flatMap(({ strokes }) => strokes);
  }
}

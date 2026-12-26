import type { FindPart } from './find-paints.data';

/** Each tile of a find's shape is 100 by 100 in its drawing. Artefacts are in artefact-drawings.data.ts. */
export const FIND_DRAWINGS: Record<'shards' | 'cache' | 'page' | 'map' | 'wonder', FindPart[]> = {
  // A pot that broke into pieces. The mint glaze and the gold line run on from one to the next.
  shards: [
    ['clay', 'M8 52C8 26 28 10 56 6l12 22-12 18 14 20-10 28C28 94 8 78 8 52z'],
    ['clay-dark', 'M8 52c0 26 20 42 52 42l5-14C36 80 16 72 8 52z'],
    ['shard', 'M30 15l15-7 12 22-11 16 13 20-10 28-15-4 9-24-12-20 11-15z'],
    ['clay', 'M78 6l44 4 6 24-22 14-34-12z'],
    ['shard', 'M76 15l49 7 3 12-54-8z'],
    ['clay', 'M78 58l30-6 22 16-10 26-42-2-10-18z'],
    ['clay-dark', 'M68 74l10 18 42 2 4-11-42-2z'],
    ['gold', 'M80 66l38 6', 5],
    ['clay', 'M140 12l24 6 4 28-26 8-10-20z'],
    ['gold', 'M142 28l20 5', 5],
    ['clay-dark', 'M174 14l18-8 2 56-22-6 6-20z'],
    ['clay', 'M174 14l9-4 1 44-12-4 6-18z'],
    ['clay', 'M142 66l24-4 14 18-22 14-18-8z'],
    ['shard', 'M150 64l10-1 8 26-9 5z'],
    ['clay-dark cut', 'M14 60l10-6 4 8M112 88l-8-8M186 20l-6 8', 1.6],
  ],
  // A long chest with a bow in the lid.
  cache: [
    ['wood-dark', 'M16 40h268v44H16z'],
    ['wood', 'M16 42c0-18 10-28 26-28h216c16 0 26 10 26 28z'],
    ['wood', 'M22 50h256v13H22zM22 67h256v12H22z'],
    ['glint', 'M36 20h228l6 6H30z'],
    ['gold', 'M52 14h16v72H52zM232 14h16v72h-16zM16 40h268v7H16z'],
    ['gold', 'M132 32h36v30l-18 10-18-10z'],
    ['wood-dark', 'M146 42h8l2 16h-12z'],
    ['gold-dark cut', 'M60 20v4M60 78v4M240 20v4M240 78v4', 5],
    ['wood-dark cut', 'M84 30l28-1M176 72l34 1M96 56l22 1M192 56l24-1', 1.6],
    ['glint', 'M54 15h5v70h-5zM234 15h5v70h-5z'],
  ],
  // A piece torn from a blueprint: white lines on blue. The plan goes on past the torn edges, so that the player sees there is more of it. Nothing else in the ground is blue.
  page: [
    [
      'plan-line',
      'M14 14L172 12L183 34L169 54L184 78L173 100L190 124L174 144L180 164L160 168L150 186L128 172L108 189L86 176L64 190L42 176L14 189z',
    ],
    [
      'plan',
      'M14 14L170 12L177 30L163 50L178 74L167 96L184 120L168 140L174 160L154 164L144 182L122 168L102 185L80 172L58 186L36 172L14 183z',
    ],
    [
      'plan-line faint',
      'M17 40L167 40M17 70L172 70M17 100L167 100M17 130L172 130M17 160L161 160M40 16L40 171M70 16L70 175M100 16L100 181M130 15L130 170M160 15L160 160',
      2.5,
    ],
    [
      'plan-line',
      'M63 180A88 88 0 0 1 161 53M108 176A50 50 0 0 1 165 94M124 138a16 16 0 1 1 32 0a16 16 0 1 1 -32 0M155 144L168 150M146 153L151 164M134 153L127 168M125 144L59 172M125 132L59 104M134 123L106 57M146 123L170 66M155 132L179 122',
      5,
    ],
    ['plan-line', 'M22 176V22h144M32 34h40M32 44h26M32 54h32', 2.5],
  ],
  // A strip of leather with a trail burnt into it. It isn't paper, so that nobody takes it for a piece of a blueprint.
  map: [
    [
      'wood-dark',
      'M10 30c12-16 22-6 34-14s26-6 44 2c6 16-2 26 2 40s0 22-8 28c-18-4-28 6-42 2s-22 2-32-6c6-18-4-30 2-52z',
    ],
    [
      'wood',
      'M14 30c12-14 20-6 32-13s24-5 38 2c5 14-3 24 1 38s0 18-6 23c-16-4-26 5-40 1s-18 2-26-4c5-16-5-28 1-47z',
    ],
    ['paper', 'M26 72l.5-7M29 58l5-4M41 52l6-2M52 47l4-6', 5],
    ['gold', 'M58 26l14 14M72 26L58 40', 7],
    ['wood-dark cut', 'M84 72l-10 5M80 60l4 6', 1.8],
  ],
  // A star whose points reach into all of its five tiles.
  wonder: [
    [
      'gold faint',
      'M213.6 86.4L186.8 150L213.6 213.6L150 186.8L86.4 213.6L113.2 150L86.4 86.4L150 113.2z',
    ],
    ['gold', 'M150 8l32 110 110 32-110 32-32 110-32-110L8 150l110-32z'],
    [
      'glint',
      'M150 8l32 110-32 32zM292 150l-110 32-32-32zM150 292l-32-110 32-32zM8 150l110-32 32 32z',
    ],
    ['light', 'M130 150a20 20 0 1 0 40 0 20 20 0 1 0-40 0z'],
    ['light', 'M150 92l12 46 46 12-46 12-12 46-12-46-46-12 46-12z'],
    ['glint', 'M146 40l4-26 4 26v80h-8zM40 146l-26 4 26 4h80v-8z'],
  ],
};

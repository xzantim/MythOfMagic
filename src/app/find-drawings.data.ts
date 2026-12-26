import type { FindLook } from './find-looks.data';
import type { FindPart } from './find-paints.data';

/** Each tile of a find's shape is 100 by 100 in its drawing. */
export const FIND_DRAWINGS: Record<
  FindLook | 'shards' | 'cache' | 'page' | 'map' | 'wonder',
  FindPart[]
> = {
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
  // A bone comb that broke in two.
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
  // A carved stone with one corner gone.
  slab: [
    ['stone-dark', 'M12 20l14-8 62 4 8 42-10 30 32 18 40 2 30 16-4 60-20 8-138-4-14-12z'],
    ['stone', 'M12 20l14-8 62 4 4 40-10 32 32 20 42 0 28 14-4 48-16 6-134-4-14-8z'],
    ['stone-light', 'M12 20l14-8 62 4 1 8-58-2-8 8-2 130-9-6z'],
    ['stone-dark cut', 'M36 92a50 50 0 1 0 76 32M54 112a24 24 0 1 0 38 20', 5],
    ['gold', 'M65 134a7 7 0 1 0 14 0 7 7 0 1 0-14 0z'],
    ['stone-dark cut', 'M36 42h36M36 58h24M142 134h24M142 150h16', 5],
    ['stone-dark cut', 'M24 176l12-16-4-12M88 66l-10 8M176 172l-10-12', 1.8],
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
  // A drop of glass in a gold ring, on a long cord.
  pendant: [
    [
      'wood',
      'M92 122C50 130 14 110 14 66c0-30 14-50 36-50s36 18 36 42c0 26-22 40-36 58-8 14 0 40 46 40',
      7,
    ],
    ['gold-dark', 'M97 148a43 43 0 1 0 86 0 43 43 0 1 0-86 0z'],
    ['gold', 'M97 145a41 41 0 1 0 82 0 41 41 0 1 0-82 0z'],
    ['clay-dark', 'M107 145a31 31 0 1 0 62 0 31 31 0 1 0-62 0z'],
    ['gold-dark', 'M110 145a28 28 0 1 0 56 0 28 28 0 1 0-56 0z'],
    ['clay', 'M112 154c10 26 48 24 54-6-12 16-36 20-54 6z'],
    ['glint', 'M116 142c2-14 12-20 24-20-10 6-14 12-16 22z'],
    ['light', 'M145 134a5 5 0 1 0 10 0 5 5 0 1 0-10 0z'],
    ['gold-dark', 'M86 112l18 4 4 14-18 6-10-10z'],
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
  // A thin stick that broke in two.
  stick: [
    ['clay-dark', 'M22 14l20-6 26 112-10-4-6 12-8-6z'],
    ['clay', 'M22 14l10-3 24 107-4 10-8-6z'],
    ['clay-dark', 'M82 138l12 2 2-12 88 34 4 18-14 2-96-32z'],
    ['clay', 'M82 138l12 2 2-12 88 34 2 9-108-26z'],
    ['gold', 'M30 46l18-5M33 58l18-5', 5],
    ['glint', 'M26 18l5-1 8 36-5 1z'],
  ],
  // A knife that snapped. The tip lies apart from the rest.
  knife: [
    ['wood-dark', 'M20 14l30-4 18 74-30 8z'],
    ['wood', 'M20 14l20-3 18 76-20 5z'],
    ['gold', 'M31 34a5 5 0 1 0 10 0 5 5 0 1 0-10 0z'],
    ['gold', 'M41 70a5 5 0 1 0 10 0 5 5 0 1 0-10 0z'],
    ['gold-dark', 'M28 92l48-12 4 13-48 12z'],
    ['stone', 'M38 104l34-9 14 48-14 4 2 14-18 10z'],
    ['stone-light', 'M62 98l10-3 14 48-10 3z'],
    ['stone', 'M104 142l12 8 4 12 14 12c24 4 42 0 56-10-20-20-50-30-82-34z'],
    ['stone-light', 'M108 130c32 4 62 14 82 34-24-12-54-20-86-22z'],
    ['wood-dark cut', 'M26 40l8 34M50 24l8 40', 1.6],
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
  // A folded piece of cloth with a fringe.
  cloth: [
    [
      'paper',
      'M18 176v16M34 178v16M50 180v14M66 180v14M82 180v14M98 180v14M114 180v14M130 180v14M146 178v16M162 176v16M178 172v16',
      5,
    ],
    ['weave-dark', 'M12 22c20-14 56-12 80-4l2 86 92 8 2 62c-50 14-120 14-178 4z'],
    ['weave', 'M12 22c20-14 56-12 80-4l-4 80c-22 10-50 10-76 4z'],
    ['weave', 'M10 116c50 12 120 4 176-4l2 46c-50 14-120 14-178 4z'],
    ['gold', 'M12 42c24-8 50-8 78 0M11 144c56 12 120 10 176-4', 5],
    ['gold', 'M12 58c24-8 50-8 77 0M12 74c24-8 50-8 76 0M11 130c56 12 120 6 176-4', 2.5],
    ['paper', 'M30 88l8-8 8 8-8 8zM58 88l8-8 8 8-8 8z', 5],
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
  // A little bronze boat with somebody in it.
  boat: [
    ['wood-dark cut', 'M30 78l70 92', 7],
    ['gold-dark', 'M34 72c0-16 40-16 42 0l8 52H30z'],
    ['gold', 'M32 38a22 22 0 1 0 44 0 22 22 0 1 0-44 0z'],
    ['gold-dark', 'M30 34c2-28 46-28 48 0z'],
    ['gold', 'M8 112c50 14 130 14 184-8-4 50-30 80-88 80-56 0-84-26-96-72z'],
    ['gold-dark', 'M16 136c14 30 42 48 88 48 46 0 72-18 82-50-50 20-118 20-170 2z'],
    ['wood-dark cut', 'M34 142l8 18M62 148l6 20M94 152v20M126 150l-6 20M156 142l-10 18', 5],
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
  // A stone lion, lying down. Its head is above its front paws.
  figure: [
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

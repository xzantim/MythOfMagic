import { AncientLineId, DeviceId } from './archaeology.data';
import { FAMILIAR_DRAWINGS, FAMILIAR_TINTS } from './familiar-pictures.data';
import { FamiliarId } from './familiars.data';
import { BonusId, ItemId, MagicId, ResourceId, UpgradeId } from './game.data';
import { Effects } from './paths.data';
import { RitualId } from './rituals.data';
import { StoreId } from './storage.data';

/**
 * The small drawings beside almost everything in the game. Each is a few shapes on a grid of 48 by
 * 48, in the order that they are painted. Most of the paint is the "tint", a colour that the thing
 * brings itself: that is how one drawing of a log can be pine, oak and willow.
 */

/** What can be drawn. An id such as 'log3' means the drawing 'log' in the colour of tier 3. */
export type PictureId =
  | ResourceId
  | UpgradeId
  | ItemId
  | BonusId
  | keyof Effects
  | StoreId
  | AncientLineId
  | DeviceId
  | RitualId
  | FamiliarId;

/** The colours that a part of a drawing can have. picture.ts says what each one looks like. */
export type Paint =
  | 'tint'
  | 'dark'
  | 'light'
  | 'wood'
  | 'bark'
  | 'steel'
  | 'iron'
  | 'leaf'
  | 'gold'
  | 'paper'
  | 'ink'
  | 'night'
  | 'shine'
  // The same colours, but for a line instead of a filled shape.
  | `${'tint' | 'dark' | 'light' | 'wood' | 'bark' | 'steel' | 'iron' | 'leaf' | 'gold' | 'paper' | 'ink' | 'night'} line`;

/** One shape: its paint, and its outline in the language of SVG paths. */
export type Part = [Paint, string];

const DRAWINGS = {
  ...FAMILIAR_DRAWINGS,

  // Resources without a tier.
  mana: [
    ['tint', 'M24 3c8 11 15 19 15 27a15 15 0 0 1-30 0c0-8 7-16 15-27z'],
    ['dark', 'M24 45a15 15 0 0 1-15-15c0-2 0-4 1-6 2 9 12 14 27 13-3 5-7 8-13 8z'],
    ['light', 'M24 16l2.5 7.5L34 26l-7.5 2.5L24 36l-2.5-7.5L14 26l7.5-2.5z'],
    ['shine', 'M20 12c-4 5-6 8-7 12 3-4 6-7 7-12z'],
  ],
  shards: [
    ['dark', 'M8 40l4-22 8-6 3 28z'],
    ['tint', 'M18 42l2-32 8-7 6 12-2 27z'],
    ['light', 'M20 10l8-7-2 39h-8z'],
    ['dark', 'M32 42l2-18 6-4 2 22z'],
    ['light', 'M34 24l6-4-3 22h-5z'],
  ],
  feyDew: [
    ['leaf line', 'M8 44C10 26 18 14 40 8'],
    ['dark', 'M40 8c-14-4-22 2-24 12 10 2 20-2 24-12z'],
    ['tint', 'M24 20c5 6 8 10 8 15a8 8 0 0 1-16 0c0-5 3-9 8-15z'],
    ['shine', 'M22 27c-3 4-4 6-3 9 2-2 3-5 3-9z'],
    ['light', 'M38 24c3 4 4 6 4 8a4 4 0 0 1-8 0c0-2 1-4 4-8z'],
  ],
  amber: [
    ['dark', 'M14 10l14-5 12 10 2 16-12 12-16-2-8-14z'],
    ['tint', 'M14 10l14-5 12 10-4 14-14 6-14-8z'],
    ['light', 'M14 10l14-5-4 12-12 6z'],
    ['bark line', 'M22 22l5 5M24.5 24.5l-4 3M24.5 24.5l1-5'],
    ['shine', 'M17 12l7-3-5 6z'],
  ],
  roughGems: [
    ['dark', 'M4 30l8-8h10l6 8-12 14z'],
    ['tint', 'M4 30l8-8 4 8v14z'],
    ['light', 'M12 22h10l-6 8z'],
    ['gold', 'M22 16l7-9h10l6 9-12 15z'],
    ['shine', 'M29 7h10l-6 9z'],
    ['bark line', 'M22 16h23'],
  ],

  // Plants.
  sprig: [
    ['dark line', 'M24 45V14'],
    ['tint', 'M24 20C22 10 26 5 34 3c2 9-2 15-10 17zM24 30C14 30 8 25 7 16c10 0 16 5 17 14z'],
    ['dark', 'M24 39c10 1 17-4 18-14-10 0-17 5-18 14z'],
    ['light line', 'M24 20l6-11M24 30l-11-9M24 39l12-9'],
  ],
  flower: [
    ['leaf line', 'M24 45V26'],
    ['leaf', 'M24 42c7 1 12-2 14-8-8-1-13 2-14 8z'],
    ['dark', 'M24 20C12 24 6 20 6 12c8-2 14 0 18 8zM24 20c12 4 18 0 18-8-8-2-14 0-18 8z'],
    ['tint', 'M24 20C14 14 14 6 24 2c10 4 10 12 0 18zM24 20c-10 2-13 8-9 14 7 0 10-5 9-14z'],
    ['tint', 'M24 20c10 2 13 8 9 14-7 0-10-5-9-14z'],
    ['light', 'M24 25a5 5 0 1 0 0-10 5 5 0 0 0 0 10z'],
  ],
  root: [
    ['leaf', 'M24 16C16 16 12 11 13 4c7 1 11 5 11 12zM24 16c8 0 12-5 11-12-7 1-11 5-11 12z'],
    ['tint', 'M14 20c0-6 20-6 20 0 0 10-5 16-10 25-5-9-10-15-10-25z'],
    ['dark', 'M27 16c4 0 7 1 7 4 0 10-5 16-10 25 3-10 5-18 3-29z'],
    ['light line', 'M17 23h7M19 30h6'],
    ['dark line', 'M15 26c-4 1-6 4-8 8M33 27c4 1 6 4 8 8'],
  ],
  fern: [
    ['dark line', 'M14 45c4-14 9-26 22-40'],
    ['tint', 'M31 11C24 12 17 9 15 4c8-1 13 1 16 7zM25 20C18 22 9 19 6 13c9-2 15 0 19 7z'],
    ['tint', 'M20 30C14 33 6 31 3 25c8-2 13-1 17 5zM29 15c1 7 7 12 13 13 0-8-5-12-13-13z'],
    ['dark', 'M23 25c1 7 7 12 14 12 0-8-6-12-14-12zM18 35c1 6 5 10 11 10 0-7-4-10-11-10z'],
    ['light line', 'M31 11l-9-3M25 20l-11-4M20 30l-10-3'],
  ],
  thistle: [
    ['leaf line', 'M24 45V28'],
    ['leaf', 'M24 42l-13-3 5-5zM24 38l13-4-5-5z'],
    ['tint', 'M10 5l7 6 1-9 6 8 6-8 1 9 7-6-4 17H14z'],
    ['light', 'M18 9l3 12h6l3-12-6 8z'],
    ['dark', 'M14 20h20c0 7-4 11-10 11s-10-4-10-11z'],
  ],
  bell: [
    ['leaf line', 'M10 45C8 26 14 8 30 7'],
    ['leaf', 'M11 40c8 0 13-4 14-12-8 0-13 4-14 12z'],
    ['tint', 'M30 6c8 1 10 8 13 18l-4-2-4 4-4-4-5 3-4-4c5-7 4-14 8-15z'],
    ['dark', 'M33 7c6 2 7 9 10 17l-4-2-4 4c1-8 1-13-2-19z'],
    ['light', 'M35 31a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  ],
  mushroom: [
    ['paper', 'M19 24h10l2 18c-3 3-11 3-14 0z'],
    ['dark', 'M4 25C4 12 12 5 24 5s20 7 20 20c-10 5-30 5-40 0z'],
    ['tint', 'M4 25C4 12 12 5 24 5c10 0 17 5 19 14-10 6-26 8-39 6z'],
    ['light', 'M16 15a4 3 0 1 0 0-6 4 3 0 0 0 0 6zM29 20a3 2.5 0 1 0 0-5 3 2.5 0 0 0 0 5z'],
    ['light', 'M11 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM35 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  ],
  berries: [
    ['bark line', 'M24 4c0 8-8 8-10 18M24 4c0 8 8 10 10 16M24 4v24'],
    ['leaf', 'M24 8C28 1 36 1 42 5 38 12 30 13 24 8z'],
    ['tint', 'M14 34a8 8 0 1 0 0-16 8 8 0 0 0 0 16z'],
    ['dark', 'M34 32a8 8 0 1 0 0-16 8 8 0 0 0 0 16z'],
    ['tint', 'M25 44a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'],
    ['shine', 'M11 24a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM31 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    ['shine', 'M21.5 33a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z'],
  ],
  moss: [
    ['iron', 'M5 37c4-7 34-8 39 0-3 8-35 8-39 0z'],
    ['dark', 'M4 33c-2-7 3-12 8-10 1-9 11-12 16-6 7-4 13 1 12 7 5 0 7 6 4 10-9 6-30 6-40-1z'],
    ['tint', 'M7 29c0-5 4-7 8-4 0-9 9-11 13-5 6-3 10 1 9 7 4-1 6 2 5 5-9 5-26 4-35-3z'],
    [
      'light',
      'M20 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM31 26a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM13 30a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM24 31a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    ],
    ['leaf line', 'M22 13c0-4 2-6 5-8M12 19c-1-3-3-5-5-6M36 17c0-3 2-5 4-6'],
  ],
  cloth: [
    ['dark', 'M5 32c0-4 3-6 7-6h26c4 0 6 3 6 7s-2 8-6 8H11c-4 0-6-4-6-9z'],
    ['light', 'M9 32c0-2 1-3 3-3h26c-3 1-3 7 0 9H12c-2 0-3-3-3-6z'],
    ['dark', 'M7 20c0-4 3-6 7-6h22c4 0 6 3 6 7s-2 7-6 7H13c-4 0-6-3-6-8z'],
    ['tint', 'M7 12c0-4 3-7 7-7h20c5 0 8 3 8 8 0 4-3 7-6 7H20v21l-5-4-5 4V20c-2-2-3-4-3-8z'],
    ['light line', 'M13 11h20M14 25v8'],
  ],

  // Wood.
  log: [
    ['dark', 'M6 27L30 9c8-3 15 7 10 13L18 40z'],
    ['tint', 'M6 26L30 9c5-2 9 1 11 5L16 33z'],
    ['bark line', 'M20 20l9-6M22 27l13-9M24 33l8-6'],
    ['light', 'M12 42a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'],
    ['bark line', 'M12 37a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  ],
  timber: [
    [
      'tint',
      'M16 27a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM6.9 30.9l12-10 10.2 12.2-12 10zM33 27a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM23.9 30.9l12-10 10.2 12.2-12 10z',
    ],
    ['dark', 'M17.1 43.1l12-10-4-4.8-12 10zM34.1 43.1l12-10-4-4.8-12 10z'],
    ['light', 'M4 37a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM21 37a8 8 0 1 0 16 0 8 8 0 1 0-16 0z'],
    ['bark line', 'M9 37a3 3 0 1 0 6 0 3 3 0 1 0-6 0zM26 37a3 3 0 1 0 6 0 3 3 0 1 0-6 0z'],
    ['tint', 'M24.5 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0zM15.4 14.9l12-10 10.2 12.2-12 10z'],
    ['dark', 'M25.6 27.1l12-10-4-4.8-12 10z'],
    ['light', 'M12.5 21a8 8 0 1 0 16 0 8 8 0 1 0-16 0z'],
    ['bark line', 'M17.5 21a3 3 0 1 0 6 0 3 3 0 1 0-6 0z'],
  ],
  plank: [
    ['dark', 'M4 32l28-15 12 8-28 16z'],
    ['tint', 'M4 28l28-15 12 7-28 16z'],
    ['dark', 'M4 19L32 5l12 7-28 15z'],
    ['light', 'M4 16L32 2l12 7-28 15z'],
    ['bark line', 'M14 17l20-10M18 31l18-10'],
  ],

  // Metals.
  ore: [
    ['iron', 'M8 38L4 26l8-14 14-6 14 8 4 16-8 12-16 2z'],
    ['steel', 'M4 26l8-14 14-6 4 14-14 8z'],
    ['tint', 'M12 24l5-7 7 3-2 8-7 2zM28 34l3-8 8 1 1 6-6 5z'],
    ['light', 'M12 24l5-7 2 7zM28 34l3-8 3 5z'],
    ['tint', 'M27 9l5 2 1 5-6-1zM14 36l5-1 2 4-5 1z'],
  ],
  stone: [
    ['iron', 'M6 40l4-8h28l5 8-8 4H12z'],
    ['dark', 'M12 38l-4-16 7-8 6 9v15z'],
    ['tint', 'M18 39l-1-25 8-11 8 11-2 25z'],
    ['light', 'M17 14l8-11-1 36h-6z'],
    ['dark', 'M31 38l2-16 6-6 3 10-5 12z'],
    ['shine', 'M20 15l3-5v16z'],
  ],
  bar: [
    ['dark', 'M14 16h24l8 20H6z'],
    ['light', 'M14 14h24l3 8H10z'],
    ['tint', 'M10 22h31l5 12H4z'],
    ['dark', 'M4 34h42v5H4z'],
    ['shine', 'M17 16h10l-2 4h-9z'],
    ['dark line', 'M18 28h13'],
  ],

  // What refining, alchemy and runecrafting make.
  essence: [
    [
      'dark',
      'M24 45C12 45 7 36 9 27c1-6 6-8 6-15 5 2 7 6 7 10 4-5 5-12 2-19 11 5 16 15 16 24 0 11-6 18-16 18z',
    ],
    [
      'tint',
      'M24 45c-9 0-12-8-9-15 2-4 5-5 6-10 4 2 5 5 4 9 3-2 4-5 4-9 5 5 7 10 6 15-1 6-5 10-11 10z',
    ],
    ['light', 'M24 43c-5 0-7-4-5-8 1-3 4-4 5-7 4 4 6 7 5 10 0 3-2 5-5 5z'],
  ],
  tonic: [
    ['bark', 'M19 3h10v6H19z'],
    ['steel', 'M20 8h8v9a14 14 0 1 1-8 0z'],
    ['tint', 'M10.5 29h27a13 13 0 1 1-27 0z'],
    ['dark', 'M24 44c7 0 13-6 13-15h-6c0 7-6 11-15 12 2 2 5 3 8 3z'],
    ['light', 'M18 35a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM26 39a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
    ['shine', 'M15 22c-3 3-4 5-4 7h4c0-3 1-5 3-7z'],
  ],
  oil: [
    ['bark', 'M17 4h14v7H17z'],
    ['steel', 'M16 10h16v5l6 5v21c0 2-1 3-3 3H13c-2 0-3-1-3-3V20l6-5z'],
    ['tint', 'M12 23h24v17c0 1-1 2-2 2H14c-1 0-2-1-2-2z'],
    ['dark', 'M30 23h6v17c0 1-1 2-2 2h-4z'],
    ['paper', 'M15 27h14v10H15z'],
    ['ink line', 'M18 32c2-3 3 3 5 0'],
  ],
  tincture: [
    ['bark', 'M20 2h8v7h-8z'],
    ['steel', 'M20 8h8v8c5 3 6 6 6 10v14c0 3-2 5-5 5H19c-3 0-5-2-5-5V26c0-4 1-7 6-10z'],
    ['tint', 'M16 28h16v12c0 2-1 3-3 3H19c-2 0-3-1-3-3z'],
    ['light', 'M16 28h16v3H16z'],
    ['dark', 'M27 31h5v9c0 2-1 3-3 3h-2z'],
    ['gold', 'M18 15h12v3H18z'],
  ],
  plantRune: [
    ['iron', 'M10 14c4-12 24-13 29-1 4 9 4 18 0 25-6 9-24 9-29 0-3-7-3-16 0-24z'],
    ['steel', 'M10 13C15 2 33 2 37 12c3 8 3 16 0 22-6 8-21 8-26 0-3-6-4-14-1-21z'],
    ['dark line', 'M24 37V10M24 20l8-7M24 28l-8-7'],
    ['light line', 'M24 36V10M24 19l8-7M24 27l-8-7'],
  ],
  woodRune: [
    ['iron', 'M10 14c4-12 24-13 29-1 4 9 4 18 0 25-6 9-24 9-29 0-3-7-3-16 0-24z'],
    ['steel', 'M10 13C15 2 33 2 37 12c3 8 3 16 0 22-6 8-21 8-26 0-3-6-4-14-1-21z'],
    ['dark line', 'M19 37V11l11 6-11 7 11 12'],
    ['light line', 'M19 36V10l11 6-11 7 11 12'],
  ],
  metalRune: [
    ['iron', 'M10 14c4-12 24-13 29-1 4 9 4 18 0 25-6 9-24 9-29 0-3-7-3-16 0-24z'],
    ['steel', 'M10 13C15 2 33 2 37 12c3 8 3 16 0 22-6 8-21 8-26 0-3-6-4-14-1-21z'],
    ['dark line', 'M17 12l14 24M31 12L17 36M24 9v30'],
    ['light line', 'M17 11l14 24M31 11L17 35M24 8v30'],
  ],

  // Magic, from the smallest light to the largest.
  wisp: [
    ['dark', 'M24 43c-10 0-16-7-15-16C10 18 18 16 20 5c12 4 20 13 19 23-1 9-7 15-15 15z'],
    ['tint', 'M24 41c-7 0-11-5-10-12 1-6 6-8 8-15 8 5 12 10 12 16 0 7-4 11-10 11z'],
    ['light', 'M24 38a7 7 0 1 0 0-14 7 7 0 0 0 0 14z'],
    ['night', 'M21 33a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4zM27 33a1.5 2 0 1 0 0-4 1.5 2 0 0 0 0 4z'],
  ],
  lantern: [
    ['iron line', 'M16 12a8 8 0 0 1 16 0'],
    ['iron', 'M13 12h22l3 6H10zM11 38h26v6H11z'],
    ['dark', 'M13 18h22v20H13z'],
    ['light', 'M24 35c-5 0-7-4-5-8 1-2 4-3 5-7 4 3 6 6 6 9 0 4-2 6-6 6z'],
    ['iron line', 'M13 18v20M35 18v20'],
  ],
  runeCircle: [
    ['dark line', 'M24 44a20 20 0 1 0 0-40 20 20 0 0 0 0 40z'],
    ['tint line', 'M24 37a13 13 0 1 0 0-26 13 13 0 0 0 0 26z'],
    ['light line', 'M24 16v16M24 22l7-5M24 28l-7-5'],
    [
      'light',
      'M24 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM43 36a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 36a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    ],
  ],
  leyLine: [
    ['iron', 'M2 44c8-16 14-18 22-14 8-6 14-6 22 14z'],
    ['tint line', 'M4 40c12-2 10-12 20-14s8-12 20-20'],
    ['light line', 'M10 44c10-4 10-10 18-13s8-10 16-13'],
    ['light', 'M44 9a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM24 29a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  ],
  manaSpring: [
    ['iron', 'M4 34c4-8 36-8 40 0 0 12-40 12-40 0z'],
    ['tint', 'M8 34c3-6 29-6 32 0-2 7-30 7-32 0z'],
    ['light line', 'M24 34V12M24 12c-8-6-13 2-13 10M24 12c8-6 13 2 13 10'],
    ['light', 'M24 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM18 35a6 2 0 1 0 12 0 6 2 0 1 0-12 0z'],
  ],
  arcaneGolem: [
    [
      'iron',
      'M13 34h9v11H11zM26 34h9l2 11H26zM11 20c-7 1-9 8-8 17l6 1 3-12zM37 20c7 1 9 8 8 17l-6 1-3-12z',
    ],
    [
      'steel',
      'M12 17c7-3 17-3 24 0l-3 19c-5 2-13 2-18 0zM15 8c0-4 4-6 9-6s9 2 9 6v6c-5 2-13 2-18 0zM5.5 20a5 5 0 1 0 10 0 5 5 0 1 0-10 0z',
    ],
    [
      'iron',
      'M27 15.3c3 .3 6 .8 9 1.7l-3 19c-2 .8-4 1.2-6 1.4zM29 2.7c3 .9 4 2.7 4 5.3v6c-1 .5-2.5 .8-4 1zM17 7h14v5H17zM32.5 20a5 5 0 1 0 10 0 5 5 0 1 0-10 0z',
    ],
    ['light', 'M19 8h3.5v3H19zM25.5 8H29v3h-3.5z'],
    ['tint', 'M24 19l6 7-6 7-6-7z'],
    ['light', 'M24 19l2 7-2 7-6-7z'],
    ['leaf', 'M13 17c3-3 7-3 9-1-2 3-6 4-9 1zM7 17c2-3 5-3 7-1-1 3-5 3-7 1z'],
  ],
  phoenixNest: [
    ['bark', 'M4 32h40c-1 9-9 13-20 13S5 41 4 32z'],
    [
      'dark',
      'M24 34C10 32 6 20 9 8c5 8 9 9 12 11-1-7 1-12 3-16 2 4 4 9 3 16 3-2 7-3 12-11 3 12-1 24-15 26z',
    ],
    [
      'tint',
      'M24 34c-8-2-11-8-10-15 4 3 6 4 8 8 0-5 1-8 2-12 1 4 2 7 2 12 2-4 4-5 8-8 1 7-2 13-10 15z',
    ],
    ['light', 'M24 33a5 6 0 1 0 0-12 5 6 0 0 0 0 12z'],
    ['bark line', 'M6 37l14 4M42 37l-14 4M12 34l24 7'],
  ],
  astralGate: [
    ['iron', 'M6 44V22C6 10 14 2 24 2s18 8 18 20v22z'],
    ['steel', 'M6 44V22C6 10 14 2 24 2v42z'],
    [
      'night',
      'M14 44V22c0-7 4-12 10-12s10 5 10 12v22zM6 31h8v1.5H6zM34 31h8v1.5h-8zM7 18.5l8 1.7-.3 1.4-8-1.7zM41 18.5l-8 1.7.3 1.4 8-1.7zM13.5 7.5l5 5-1 1-5-5zM34.5 7.5l-5 5 1 1 5-5z',
    ],
    ['dark', 'M24 12c7 4 9 11 6 18-2 5-1 10 3 14H15c4-4 5-9 3-14-3-7-1-14 6-18z'],
    ['tint', 'M24 16c4 4 5 9 3 14-1.5 5 0 10 2 14H19c2-4 3.5-9 2-14-2-5-1-10 3-14z'],
    [
      'light',
      'M24 20l1.5 5.5L31 27l-5.5 1.5L24 34l-1.5-5.5L17 27l5.5-1.5zM16 17a1 1 0 1 0 2 0 1 1 0 1 0-2 0zM30 36a1 1 0 1 0 2 0 1 1 0 1 0-2 0zM17.2 38a0.8 0.8 0 1 0 1.6 0 0.8 0.8 0 1 0-1.6 0zM29.2 17a0.8 0.8 0 1 0 1.6 0 0.8 0.8 0 1 0-1.6 0z',
    ],
    ['gold', 'M21 1h6l-1.5 9h-3z'],
    ['iron', 'M2 43h44v4H2z'],
  ],
  worldTree: [
    ['bark', 'M21 24h6l1 14 7 7H13l7-7z'],
    ['dark', 'M24 34C6 36 1 25 8 18 6 8 16 2 24 6c8-4 18 2 16 12 7 7 2 18-16 16z'],
    ['tint', 'M24 29c-14 2-18-6-12-11-1-7 6-11 12-8 6-3 13 1 12 8 6 5 2 13-12 11z'],
    [
      'light',
      'M16 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM30 16a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM24 26a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    ],
  ],
  nightOrchard: [
    ['dark', 'M3 43q21-6 42 0v3H3z'],
    ['bark', 'M21 25h6l1 11 4 7H16l4-7zM22 30l-9-7 2-2 9 6zM26 30l9-7-2-2-9 6z'],
    [
      'dark',
      'M24 2c6 0 10 3 11 7 6 1 10 5 9 11-1 6-7 9-12 8-5 2-11 2-16 0-5 1-11-2-12-8-1-6 3-10 9-11 1-4 5-7 11-7z',
    ],
    [
      'tint',
      'M23 4c5 0 8 2 9 6 5 0 8 3 8 7-3 5-9 4-12 6-4 1-8 0-10-2-5 1-11 1-12-3 0-4 3-7 8-7 1-4 4-7 9-7z',
    ],
    [
      'light',
      'M14 14a4.5 4.5 0 1 0 5 5.5 4 4 0 0 1-5-5.5zM32 13a4.5 4.5 0 1 0 5 5.5 4 4 0 0 1-5-5.5zM23 17a4.5 4.5 0 1 0 5 5.5 4 4 0 0 1-5-5.5z',
    ],
    [
      'shine',
      'M24 7l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM8 34a1 1 0 1 0 2 0 1 1 0 1 0-2 0zM38 33a1 1 0 1 0 2 0 1 1 0 1 0-2 0zM11.2 39a0.8 0.8 0 1 0 1.6 0 0.8 0.8 0 1 0-1.6 0z',
    ],
  ],
  dreamLoom: [
    ['wood', 'M6 5h5v40H6zM37 5h5v40h-5z'],
    ['bark', 'M4 8h40v5H4zM4 37h40v5H4z'],
    ['tint', 'M13 24h22v13H13z'],
    ['light line', 'M15 13v24M20 13v24M24 13v24M28 13v24M33 13v24'],
    ['dark line', 'M13 28h22M13 33h22'],
  ],
  paperMoon: [
    ['iron line', 'M27 2v8'],
    ['paper', 'M30 8C16 8 8 17 9 27c1 11 12 19 24 15-9-3-14-9-14-17S23 12 30 8z'],
    ['shine', 'M22 11c-8 4-11 10-10 17 3-8 4-12 10-17z'],
    ['tint', 'M36 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'],
    ['light', 'M42 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1z'],
  ],
  mythHeart: [
    ['dark', 'M24 44C10 34 3 26 4 16 6 5 19 3 24 12 29 3 42 5 44 16c1 10-6 18-20 28z'],
    ['tint', 'M24 40C12 31 7 24 8 17c1-8 11-9 16 0 5-9 15-8 16 0 1 7-4 14-16 23z'],
    ['light', 'M24 34l-9-12 9 3 9-3z'],
    ['light line', 'M24 25V13'],
  ],
  nameWell: [
    ['bark', 'M7 12L24 2l17 10v4H7z'],
    ['wood', 'M10 16h4v14h-4zM34 16h4v14h-4z'],
    ['iron', 'M6 28h36v16H6z'],
    ['steel', 'M6 28h36v5H6zM14 36h9v5h-9zM27 36h9v5h-9z'],
    ['light', 'M12 28h24c-2-10-22-10-24 0z'],
    ['tint', 'M24 24c-4-3-4-8 0-11 4 3 4 8 0 11z'],
  ],
  secondDawn: [
    ['light line', 'M24 4v7M8 11l5 5M40 11l-5 5M2 27h6M46 27h-6'],
    ['tint', 'M10 33a14 14 0 0 1 28 0z'],
    ['light', 'M17 33a7 7 0 0 1 14 0z'],
    ['dark', 'M3 33h42v4H3zM9 40h30v4H9z'],
  ],
  openEye: [
    ['dark', 'M2 25C10 11 38 11 46 25 38 39 10 39 2 25z'],
    ['paper', 'M6 25c8-10 28-10 36 0-8 10-28 10-36 0z'],
    ['tint', 'M24 34a9 9 0 1 0 0-18 9 9 0 0 0 0 18z'],
    ['night', 'M24 29a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
    ['shine', 'M28 22a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    ['gold line', 'M24 3v6M10 7l3 5M38 7l-3 5'],
  ],
  owlParliament: [
    ['bark', 'M2 37h44v5H2z'],
    ['dark', 'M13 6l5 4h12l5-4v22c0 7-5 11-11 11s-11-4-11-11z'],
    ['tint', 'M16 21h16v7c0 5-3 8-8 8s-8-3-8-8z'],
    ['light', 'M19 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM29 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10z'],
    ['night', 'M19 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM29 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
    ['gold', 'M22 20h4l-2 5z'],
    ['light line', 'M20 28l2 2 2-2 2 2 2-2'],
  ],
  inkwell: [
    ['dark', 'M6 30c0-5 4-7 9-7h16c5 0 9 2 9 7v10c0 4-2 6-6 6H12c-4 0-6-2-6-6z'],
    ['tint', 'M9 32c5-2 9 1 14 0s9-2 14-.5V40c0 2-1 3-3 3H12c-2 0-3-1-3-3z'],
    ['steel', 'M15 18h16v6H15z'],
    ['iron', 'M23 18h8v6h-8zM13 15h20v4H13z'],
    ['shine', 'M10 30c0-3 2-4 5-4v2c-2 0-2.5 1-2.5 3v7H10zM33 34h2v6h-2z'],
    ['paper', 'M23 17C22 8 29 2 45 0c0 10-7 17-18 18z'],
    ['light', 'M23 17C22 8 29 2 45 0 34 5 28 10 25 17z'],
    ['ink', 'M21.5 20C25 12 32 6 41 2.5l.5 1C33 7.5 27 13 23.5 20.5z'],
  ],
  mirrorLake: [
    ['iron', 'M2 25L14 9l7 8 9-14 16 22z'],
    ['steel', 'M2 25L14 9l3 16zM17 25L30 3l2 22z'],
    ['light', 'M14 9l4 4.6-2.5 1.4-2-1.5-2.7.4zM30 3l5 6.9-2.6 1.6-2-2-2.9 2-1.4-1.2z'],
    ['tint', 'M24 45c12 0 22-5 22-12 0-3-1-6-4-8H6c-3 2-4 5-4 8 0 7 10 12 22 12z'],
    ['dark', 'M6 25h36L31 41l-8-9-9 7z'],
    ['light', 'M8 32h11v1.8H8zM28 35h12v1.8H28zM17 40.5h13v1.8H17zM31 28.5h9V30h-9z'],
  ],
  cometKite: [
    ['dark', 'M30 2l15 15-20 14-9-9z'],
    ['tint', 'M30 2l-3 18-11 2z'],
    ['light', 'M30 2l15 15-18 3z'],
    ['bark line', 'M30 2l-5 29M16 22l29-5'],
    ['gold line', 'M25 31c-6 0-4 7-10 7s-4 6-11 7'],
    ['tint', 'M13 34l6 3-5 5zM5 39l5 4-6 3z'],
  ],
  fogFerry: [
    ['wood', 'M23 6h3v26h-3z'],
    ['paper', 'M26 8c11 4 14 11 14 20H26z'],
    ['tint', 'M23 11c-8 4-11 10-11 17h11z'],
    ['bark', 'M5 30h38l-6 10H11z'],
    ['light', 'M36 27h5v5h-5z'],
    ['light line', 'M2 39h14M20 43h22M32 38h14'],
  ],
  sleepingGiant: [
    ['dark', 'M1 42c1-10 7-13 12-13 1-10 7-17 15-17 9 0 13 7 13 15 4 3 6 8 6 15z'],
    ['tint', 'M5 40c1-6 5-8 11-8 0-9 5-16 12-16 6 0 9 5 9 13 3 2 5 6 5 11z'],
    ['ink line', 'M20 27c2 2 4 2 6 0M31 27c1 2 3 2 5 0M25 34c2 1 5 1 7 0'],
    ['leaf', 'M27 14C22 12 21 7 22 3c5 1 7 5 6 11zM29 14c0-5 3-8 8-8 0 5-3 8-8 8z'],
    ['dark', 'M1 40h46v5H1z'],
  ],
  candleCrown: [
    ['gold', 'M5 28l6 5 7-7 6 7 6-7 7 7 6-5-3 16H8z'],
    ['tint', 'M8 38h32l-1 6H9z'],
    ['paper', 'M9 17h5v14H9zM21 14h6v16h-6zM34 17h5v14h-5z'],
    [
      'light',
      'M11 15c-3-3-1-6 1-9 2 3 3 6 0 9zM24 12c-4-4-1-7 0-11 2 4 4 7 0 11zM36 15c-3-3-1-6 1-9 2 3 3 6 0 9z',
    ],
  ],
  starWheel: [
    ['dark line', 'M24 44a20 20 0 1 0 0-40 20 20 0 0 0 0 40z'],
    [
      'gold line',
      'M24 39a15 15 0 1 0 0-30 15 15 0 0 0 0 30zM24 9v30M9 24h30M13 13l22 22M35 13L13 35',
    ],
    ['tint', 'M24 14l3 7 7 3-7 3-3 7-3-7-7-3 7-3z'],
    [
      'light',
      'M24 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM44 27a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM24 47a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 27a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    ],
  ],
  worldEgg: [
    ['bark', 'M4 35h40c-2 7-10 11-20 11S6 42 4 35z'],
    ['dark', 'M24 2c9 0 15 13 15 22 0 10-6 16-15 16S9 34 9 24C9 15 15 2 24 2z'],
    ['tint', 'M24 5c7 0 12 11 12 19 0 8-5 13-12 13s-12-5-12-13C12 16 17 5 24 5z'],
    ['leaf', 'M18 12c5-1 7 2 5 5s-1 5-5 5-5-9 0-10zM30 23c5 0 5 5 2 8s-7 1-6-2 1-6 4-6z'],
    ['shine', 'M29 9c3 2 5 6 5 10-3-3-5-6-5-10z'],
    ['bark line', 'M6 38l14 4M42 38l-14 4M13 36l22 5'],
  ],
  everyKey: [
    [
      'gold',
      'M21.5 18h5v27h-5zM26 30h8v3h-3v3h3v3h-8zM22 40h-7v-3h3v-2h-3v-3h7zM17.5 8a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0zM8.5 17a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0zM26.5 17a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0z',
    ],
    [
      'night',
      'M21.2 7a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0zM11.2 17.5a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0zM31.2 17.5a2.8 2.8 0 1 0 5.6 0 2.8 2.8 0 1 0-5.6 0z',
    ],
    ['dark', 'M17.5 16a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0z'],
    ['tint', 'M19 16a5 5 0 1 0 10 0 5 5 0 1 0-10 0z'],
    ['light', 'M24 11.5l1.3 3.2 3.2 1.3-3.2 1.3-1.3 3.2-1.3-3.2-3.2-1.3 3.2-1.3z'],
    ['shine', 'M22.2 24h1.6v19h-1.6zM18.5 6c1-2 2.5-3 4.5-3.3l.3 1.3c-1.5.3-2.6 1.2-3.4 2.6z'],
  ],
  morrowStar: [
    ['gold line', 'M24 1v8M24 32v6M3 21h8M37 21h8M9 6l5 5M39 6l-5 5'],
    ['tint', 'M24 7l5 9 10 5-10 5-5 9-5-9-10-5 10-5z'],
    ['light', 'M24 14l3 5 5 2-5 2-3 5-3-5-5-2 5-2z'],
    ['dark', 'M2 38c12-5 32-5 44 0v7H2z'],
    ['light line', 'M8 41c10-3 22-3 32 0'],
  ],

  // Buildings.
  garden: [
    ['bark', 'M3 34h42l-4 11H7z'],
    ['wood', 'M3 32h42v6H3z'],
    ['iron line', 'M12 32V20M24 32V14M36 32V20'],
    ['tint', 'M12 24a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM36 24a6 6 0 1 0 0-12 6 6 0 0 0 0 12z'],
    ['tint', 'M24 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z'],
    [
      'light',
      'M12 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM36 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM24 13.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
    ],
    ['iron', 'M24 32c-5 0-7-3-8-6 5 0 7 2 8 6zM24 32c5 0 7-3 8-6-5 0-7 2-8 6z'],
  ],
  camp: [
    ['bark', 'M2 40h44v4H2z'],
    ['dark', 'M22 5l22 35H4z'],
    ['tint', 'M22 5l6 35H4z'],
    ['night', 'M20 20l7 20H13z'],
    ['gold', 'M19 40c-3-4 1-6 1-10 4 4 5 7 3 10z'],
    ['bark line', 'M19 2l6 8M25 2l-6 8'],
    ['light', 'M38 42a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  ],
  mine: [
    ['iron', 'M2 44L10 16 22 4l14 8 10 32z'],
    ['steel', 'M10 16L22 4l4 12-14 10z'],
    ['wood', 'M12 22h24v5H12zM13 26h5v18h-5zM30 26h5v18h-5z'],
    ['night', 'M18 27h12v17H18z'],
    ['tint', 'M5 44l3-8 7 1 2 7zM33 44l2-9 6 1 3 8z'],
    ['light', 'M8 36l7 1-6 4zM35 35l6 1-5 4z'],
    ['gold', 'M24 34a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  ],
  tower: [
    ['iron', 'M13 18h22l3 28H10z'],
    ['steel', 'M13 18h12l-1 28H10z'],
    ['shine', 'M14 26h4v1.5h-4zM13 33h4v1.5h-4zM17 29.5h3V31h-3zM30 24h4v1.5h-4zM31 35h4v1.5h-4z'],
    ['steel', 'M10 15h28v5H10z'],
    ['iron', 'M27 15h11v5H27z'],
    ['dark', 'M24 1l16 15H8z'],
    ['tint', 'M24 1l3 15H8z'],
    ['light', 'M24 1L14 10.4l-2 5.6h2.5z'],
    ['gold', 'M21 28a3.5 3.5 0 0 1 7 0v5h-7zM22 2.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0z'],
    ['bark', 'M18.5 46v-5a5.5 5.5 0 0 1 11 0v5z'],
    ['night', 'M23.3 36.5h1.4V46h-1.4z'],
  ],

  // Things to wear.
  staff: [
    ['dark line', 'M10 45L31 16'],
    ['tint line', 'M9 44L30 15'],
    ['gold line', 'M28 19c-4-9 2-16 10-15 8 2 8 12 1 16'],
    ['light', 'M35 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z'],
  ],
  tools: [
    ['wood', 'M8 44l-4-4 26-28 5 5z'],
    ['tint', 'M22 5c10-4 20 4 22 18-5-6-9-9-15-11z'],
    ['dark', 'M44 23c-4-8-9-12-18-13l3 4c6 1 11 4 15 9z'],
    ['light', 'M22 5c8-2 14 1 18 7-6-4-10-6-18-7z'],
  ],
  hood: [
    ['dark', 'M24 3c14 4 19 18 18 34-4 6-9 8-18 8S10 43 6 37C5 21 10 7 24 3z'],
    ['tint', 'M24 3c-14 4-19 18-18 34 3 4 6 6 10 7-6-20 0-32 8-41z'],
    ['night', 'M24 13c8 3 11 11 10 22-5 5-15 5-20 0-1-11 2-19 10-22z'],
    [
      'light',
      'M20 28a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM28 28a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
    ],
    ['gold', 'M24 43a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  ],
  circlet: [
    ['dark line', 'M6 26c0 14 36 14 36 0'],
    ['tint line', 'M6 24c0-13 36-13 36 0s-36 13-36 0z'],
    ['tint', 'M24 25l6 7-6 9-6-9z'],
    ['light', 'M24 25l2 7-2 9-6-9z'],
    ['shine', 'M13 33a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM35 33a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  ],
  mask: [
    ['bark line', 'M3 17h6M39 17h6'],
    ['dark', 'M7 10c10-5 24-5 34 0 2 18-5 31-17 35C12 41 5 28 7 10z'],
    ['tint', 'M7 10c5-3 11-4 17-4v39C12 41 5 28 7 10z'],
    [
      'night',
      'M12 19c4-3 7-2 9 2-3 3-7 3-9-2zM36 19c-4-3-7-2-9 2 3 3 7 3 9-2zM18 33c4 2 8 2 12 0-2 5-10 5-12 0z',
    ],
    ['light line', 'M24 9v6M14 27l-3 3M34 27l3 3'],
  ],
  robe: [
    ['dark', 'M17 4h14l13 12-6 9-4-3 5 23H9l5-23-4 3-6-9z'],
    ['tint', 'M17 4l7 8v33H9l5-23-4 3-6-9z'],
    ['light', 'M17 4h3l4 8 4-8h3l-7 14z'],
    ['gold', 'M14 26h20v4H14z'],
    ['light line', 'M24 30v15'],
  ],
  apron: [
    ['bark line', 'M15 12c0-12 18-12 18 0M4 25h40'],
    ['dark', 'M15 10h18l1 12 6 5v18H8V27l6-5z'],
    ['tint', 'M15 10h9v35H8V27l6-5z'],
    ['light', 'M15 30h18v9H15z'],
    ['bark line', 'M24 30v9'],
  ],
  boots: [
    ['dark', 'M25 5h13l-1 21c6 4 9 6 9 14H24z'],
    ['tint', 'M8 7h14l-1 21c7 3 11 6 11 14H6z'],
    ['light', 'M7 6h16v6H7z'],
    ['bark', 'M5 41h28v4H5z'],
    ['bark line', 'M13 19h7M13 25h7'],
  ],
  sandals: [
    ['light', 'M11 20C5 20 1 15 0 7c6 0 10 3 13 8zM11 26c-4 1-8-1-9-6 4-1 7 1 9 3z'],
    ['bark', 'M7 39c12 3 25 3 38 0 3 0 3 7 0 7H11c-4 0-5-3-4-7z'],
    ['wood', 'M7 37c12 3 25 3 38 0 1 1 1 4 0 4-13 2-25 2-37 0-1-1-2-3-1-4z'],
    ['dark line', 'M22 12l1 12 13 13'],
    [
      'tint line',
      'M12 13c3-3 8-3 10 0M12 22c4-2 9-1 12 3M11 31c7-4 14-3 18 1M27 38c0-6 4-9 9-9 4 1 6 4 6 8M12 12l-1 25',
    ],
    [
      'gold',
      'M9.8 13a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0zM32.8 29a2.2 2.2 0 1 0 4.4 0 2.2 2.2 0 1 0-4.4 0z',
    ],
  ],
  amulet: [
    ['gold line', 'M8 3c0 16 6 20 16 22M40 3c0 16-6 20-16 22'],
    ['dark', 'M24 45a11 11 0 1 0 0-22 11 11 0 0 0 0 22z'],
    ['tint', 'M24 42a8 8 0 1 0 0-16 8 8 0 0 0 0 16z'],
    ['light', 'M24 27l2 5 5 2-5 2-2 5-2-5-5-2 5-2z'],
  ],
  talisman: [
    ['bark line', 'M24 3v12M14 6c4 5 6 7 10 9 4-2 6-4 10-9'],
    ['dark', 'M12 16h24l4 14-16 15L8 30z'],
    ['tint', 'M12 16h12v29L8 30z'],
    ['light line', 'M24 20v17M18 26l6 5 6-5'],
    ['gold', 'M24 17a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  ],
  ring: [
    ['dark line', 'M24 45a13 13 0 1 0 0-26 13 13 0 0 0 0 26z'],
    ['tint line', 'M24 43a13 13 0 1 0 0-26 13 13 0 0 0 0 26z'],
    ['light', 'M17 8l4-5h6l4 5-7 10z'],
    ['tint', 'M24 18l-3-10h10z'],
  ],
  band: [
    [
      'dark',
      'M24 44C13 44 5 36 5 26S13 8 24 8s19 8 19 18-8 18-19 18zm0-7c8 0 13-5 13-11s-5-10-13-10-13 4-13 10 5 11 13 11z',
    ],
    [
      'tint',
      'M24 40C13 40 5 33 5 23S13 5 24 5s19 8 19 18-8 17-19 17zm0-7c8 0 13-4 13-10s-5-11-13-11-13 5-13 11 5 10 13 10z',
    ],
    ['light line', 'M9 17c3-5 7-8 13-8'],
  ],
  signet: [
    ['dark line', 'M11 31a13 13 0 1 0 26 0 13 13 0 1 0-26 0z'],
    ['tint line', 'M11 30a13 13 0 1 0 26 0 13 13 0 1 0-26 0z'],
    ['dark', 'M12 5l12-4 12 4v9c0 6-5 10-12 12-7-2-12-6-12-12z'],
    ['tint', 'M14 6.5L24 3l10 3.5V14c0 5-4 8-10 10-6-2-10-5-10-10z'],
    ['light', 'M14 6.5L24 3v21c-6-2-10-5-10-10z'],
    ['gold', 'M24 6l2 4.5 4.5 2-4.5 2-2 4.5-2-4.5-4.5-2 4.5-2z'],
  ],
  // The ancient lines from the ruins.
  crook: [
    ['dark line', 'M15 45V17c0-18 24-16 21-1-2 8-12 6-11 0'],
    ['tint line', 'M14 44V16c0-18 24-16 21-1-2 8-12 6-11 0'],
    ['gold', 'M10 24h9v3h-9zM10 30h9v3h-9z'],
    ['light', 'M36 34l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z'],
  ],
  greaves: [
    ['tint', 'M7 14c3-3 10-3 13 0l-1 18-3 13h-6l-3-13zM28 14c3-3 10-3 13 0l-1 18-3 13h-6l-3-13z'],
    ['dark', 'M14 12c2 0 4 .6 6 2l-1 18-3 13h-2zM35 12c2 0 4 .6 6 2l-1 18-3 13h-2z'],
    [
      'light',
      'M7 10a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0zM28 10a6.5 6.5 0 1 0 13 0 6.5 6.5 0 1 0-13 0z',
    ],
    ['gold', 'M7.5 34h11.5l-.7 3.5h-10zM11 8.5h5v3h-5zM28.5 34h11.5l-.7 3.5h-10zM32 8.5h5v3h-5z'],
    ['shine', 'M9 19h1.8v11H9zM30 19h1.8v11H30z'],
  ],
  mantle: [
    ['dark', 'M14 6h20c6 10 9 24 10 38-12-6-28-6-40 0C5 30 8 16 14 6z'],
    ['tint', 'M14 6h8c-4 12-5 24-4 34-5 0-10 2-14 4C5 30 8 16 14 6z'],
    ['light', 'M12 4h24l-3 8c-6 3-12 3-18 0z'],
    ['gold', 'M24 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  ],
  crown: [
    ['dark', 'M5 14l9 8L24 5l10 17 9-8-4 24H9z'],
    ['tint', 'M5 14l9 8L24 5v33H9z'],
    ['light', 'M9 34h30v8H9z'],
    [
      'gold',
      'M24 41a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM43 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM24 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    ],
  ],
  locket: [
    ['gold line', 'M10 2c1 12 6 14 14 16M38 2c-1 12-6 14-14 16'],
    ['dark', 'M24 45C13 37 9 32 10 26c2-7 11-7 14-1 3-6 12-6 14 1 1 6-3 11-14 19z'],
    ['tint', 'M24 45C13 37 9 32 10 26c2-7 11-7 14-1z'],
    ['light', 'M17 30a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  ],

  // What a bonus is about, for research, enchantments and the like.
  hourglass: [
    ['wood', 'M9 3h30v6H9zM9 39h30v6H9z'],
    ['steel', 'M13 9h22c0 8-7 11-7 15s7 7 7 15H13c0-8 7-11 7-15s-7-7-7-15z'],
    ['tint', 'M16 14h16c-2 5-6 6-7 10h-2c-1-4-5-5-7-10zM15 39c1-6 6-6 9-9 3 3 8 3 9 9z'],
    ['light line', 'M24 24v7'],
  ],
  star: [
    ['dark', 'M24 2l6.5 14L46 18 35 28.5 38 44l-14-7.5L10 44l3-15.5L2 18l15.5-2z'],
    ['tint', 'M24 2l6.5 14L46 18 24 27z'],
    ['light', 'M24 2v25L2 18l15.5-2z'],
  ],
  basket: [
    ['bark line', 'M9 22C9 0 39 0 39 22'],
    ['tint', 'M16 20a7 7 0 1 1 10-6 7 7 0 1 1 9 8H14z'],
    ['wood', 'M5 21h38l-5 23H10z'],
    ['bark line', 'M8 29h32M9 36h30M18 22l2 22M30 22l-2 22'],
  ],
  chest: [
    ['bark', 'M4 20h40v23H4z'],
    ['wood', 'M4 20C4 10 9 6 15 6h18c6 0 11 4 11 14z'],
    ['wood', 'M7 24h34v16H7z'],
    ['tint', 'M4 19h40v4H4zM10 6h5v37h-5zM33 6h5v37h-5z'],
    ['light', 'M20 18h8v10l-4 3-4-3z'],
  ],
  coin: [
    ['dark', 'M27 45a17 17 0 1 0 0-34 17 17 0 0 0 0 34z'],
    ['tint', 'M22 40a18 18 0 1 0 0-36 18 18 0 0 0 0 36z'],
    ['light', 'M22 35a13 13 0 1 0 0-26 13 13 0 0 0 0 26z'],
    ['dark', 'M22 13l2.5 6.5L31 22l-6.5 2.5L22 31l-2.5-6.5L13 22l6.5-2.5z'],
  ],
  book: [
    ['bark', 'M3 10h42v32H3z'],
    ['paper', 'M24 12C18 7 11 7 6 8v29c6-1 12 0 18 4 6-4 12-5 18-4V8c-5-1-12-1-18 4z'],
    ['ink line', 'M11 16c4 0 6 0 9 2M11 23c4 0 6 0 9 2M37 16c-4 0-6 0-9 2'],
    ['tint', 'M32 23l2 4 4 2-4 2-2 4-2-4-4-2 4-2z'],
    ['bark line', 'M24 12v29'],
  ],
  anvil: [
    ['iron', 'M3 14h42c-1 8-7 11-14 11l2 9h6v8H11v-8h6l1-9C10 25 5 22 3 14z'],
    ['steel', 'M3 14h42l-2 5H5z'],
    ['tint', 'M27 9l2-7 3 6 6-3-3 6z'],
    ['light', 'M20 10l-2-5-3 3z'],
  ],
  candle: [
    ['iron', 'M8 38h32l-4 7H12z'],
    ['paper', 'M17 20h14v19H17z'],
    ['shine', 'M17 20h4v19h-4z'],
    ['bark line', 'M24 20v-4'],
    ['dark', 'M24 17c-6 0-7-6-3-10 1-2 3-3 3-6 5 4 8 7 7 11-1 3-3 5-7 5z'],
    ['light', 'M24 16c-3 0-4-4-1-7l1-3c3 3 4 5 3 8 0 1-1 2-3 2z'],
  ],
  // Devices from the ruins.
  wheel: [
    ['dark line', 'M24 43a19 19 0 1 0 0-38 19 19 0 0 0 0 38z'],
    [
      'tint line',
      'M24 36a12 12 0 1 0 0-24 12 12 0 0 0 0 24zM24 5v38M5 24h38M11 11l26 26M37 11L11 37',
    ],
    ['light', 'M24 28a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  ],
  road: [
    ['iron', 'M3 44C8 30 4 26 14 20S20 10 22 4h8c-2 9-4 13-10 18s4 10 12 22z'],
    ['tint', 'M9 42c3-9 2-13 9-18-1 6 4 10 8 18zM23 13l2-7h4l-3 9z'],
    ['wood', 'M35 12h4v32h-4z'],
    ['paper', 'M28 14h14l4 4-4 4H28z'],
  ],
  clock: [
    ['dark', 'M24 45a21 21 0 1 0 0-42 21 21 0 0 0 0 42z'],
    ['paper', 'M24 40a16 16 0 1 0 0-32 16 16 0 0 0 0 32z'],
    ['ink line', 'M24 13v11l8 5'],
    ['tint', 'M24 27a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  ],
  mirror: [
    ['wood', 'M21 32h6v14h-6z'],
    ['gold', 'M24 36a17 17 0 1 0 0-34 17 17 0 0 0 0 34z'],
    ['tint', 'M24 32a13 13 0 1 0 0-26 13 13 0 0 0 0 26z'],
    ['light', 'M14 23L28 7c3 1 5 3 7 5L19 31c-2-2-4-4-5-8z'],
  ],
  stones: [
    ['iron', 'M3 44l2-21 7-3 4 24zM45 44l-2-20-7-3-5 23z'],
    ['steel', 'M3 44l2-21 3.5-1.5L9 44zM31 44l5-23 2.5 1.1L36 44zM14 45l3-34 7-7 8 6 2 35z'],
    ['iron', 'M25 4.8l7 5.2 2 35h-7z'],
    ['tint line', 'M24 14v18M18.5 19l11 8M29.5 19l-11 8'],
    ['shine', 'M18.5 12L24 6.5l.6 1.2-5 5zM16 38h5v1.5h-5z'],
    ['leaf', 'M1 43q23-5 46 0v4H1zM8 43l-2-5 4 4 1-4 1 5zM36 42l1-5 2 4 3-4-1 6z'],
  ],
} satisfies Record<string, Part[]>;

export type Shape = keyof typeof DRAWINGS;
export const partsOf = (shape: Shape): Part[] => DRAWINGS[shape];

/** A drawing and the colour to paint it in. */
export interface Picture {
  shape: Shape;
  tint: string;
}

// ---------------------------------------------------------------------------------------------
// Colours. The materials have 27 each, one for each tier, in the order of FAMILIES.
// ---------------------------------------------------------------------------------------------

const PLANT_TINTS =
  '#7fb95a #cfd4f2 #e2743c #8fd3e8 #f3dc7a #9fb58a #d6485a #f5b335 #a86fa0 #9a6be0 #7f97c9 #d777c4 #4fc3a1 #6fa0c4 #f08fa8 #5560b8 #c98a5a #b9a7ea #a8d0dc #c3a0d8 #ecd9a0 #e8c34a #ff9f7a #ffb59c #6fd08a #f4e6b0 #ff7fb0';
const SECOND_PLANT_TINTS =
  '#d9a066 #5f7fd6 #7be3b0 #e4556b #aebfd8 #8d9a86 #f0693a #e2b84f #8a78b0 #7b63c9 #a267a8 #8f9fe6 #4db6c4 #c4d070 #e79a5b #4a5aa8 #b0a060 #86ab8c #c0dce8 #d090d0 #ffd36b #f0c040 #ffa070 #ff8fa0 #70c890 #f0e0c0 #ff90c0';
const WOOD_TINTS =
  '#c89255 #a8743f #a9a25a #b8793a #dd9a52 #a4503c #8c5a3a #4fb0a6 #7d7468 #bd4a3a #6a5a72 #c2b28c #c9684a #b06a78 #9d7be0 #4c5a8c #d8a878 #6fa08a #a8b8b4 #a78bbd #7fbf6a #e0a838 #f08a60 #f0c878 #5aa870 #e8dcc0 #ff9fb0';
const SECOND_WOOD_TINTS =
  '#e3d6b8 #bd9159 #cdbb93 #b5613f #7f583c #5c5166 #8a8f96 #7fd0dc #8ca070 #a8323f #9fb0e0 #b9cfd0 #ded2b0 #5f8a78 #e08ac8 #6a78b0 #b89868 #92a9b8 #a8b4c4 #7a6a98 #f2b34c #f0c850 #ff8050 #c9a0ff #8a6a4a #d8e0f0 #ffc8d8';
const METAL_TINTS =
  '#d8804a #a3a9b2 #d5dde6 #f0c040 #6fb7e6 #5fae7c #53c3d1 #e89a55 #7a78a8 #8a6bb5 #6d6f9c #b85a6a #8fd0b8 #5fb0a0 #e6766c #4858a0 #c8a878 #a9c8ff #90b0d8 #c090c8 #f7d774 #e8b830 #ff8c70 #ff9e6b #58b080 #e0e8f8 #ffb0d0';
const SECOND_METAL_TINTS =
  '#c3ccd2 #9fb6c4 #c9c3ac #4d7be0 #b7f0a0 #b9c2d8 #e2603f #8fe0c0 #5a5870 #c7b8ff #f0964a #c3b5e8 #7fc7e0 #a0b8f0 #ef6f8f #5868b8 #d0b088 #8fc3f0 #d0dce8 #d8a0e0 #e4d5ff #ffd040 #ffa088 #ffe9b0 #70c0a0 #c8d8ff #ffd8a0';

const tintsOf = (list: string): string[] => list.split(' ');

/** The colours for the start of an id, such as 'log' in 'log3'. */
const TINTS: Record<string, string[]> = {
  ...forEach(['plant', 'cloth', 'plantEssence', 'tonic', 'plantRune', 'garden'], PLANT_TINTS),
  ...forEach(['hood', 'mask', 'robe', 'apron', 'mantle'], PLANT_TINTS),
  ...forEach(['berry'], SECOND_PLANT_TINTS),
  ...forEach(['log', 'plank', 'woodEssence', 'oil', 'woodRune', 'camp'], WOOD_TINTS),
  ...forEach(['staff', 'boots', 'sandals', 'talisman', 'crook'], WOOD_TINTS),
  ...forEach(['timber'], SECOND_WOOD_TINTS),
  ...forEach(['ore', 'bar', 'metalEssence', 'tincture', 'metalRune', 'mine', 'tower'], METAL_TINTS),
  ...forEach(['tools', 'circlet', 'amulet', 'ring', 'band', 'signet'], METAL_TINTS),
  ...forEach(['greaves', 'crown', 'locket'], METAL_TINTS),
  ...forEach(['stone'], SECOND_METAL_TINTS),
};

function forEach(names: string[], list: string): Record<string, string[]> {
  return Object.fromEntries(names.map((name) => [name, tintsOf(list)]));
}

// Not every plant looks the same. These are in the order of the tiers.
const PLANT_SHAPES: Shape[] = [
  'sprig',
  'flower',
  'root',
  'fern',
  'flower',
  'sprig',
  'thistle',
  'flower',
  'flower',
  'flower',
  'sprig',
  'thistle',
  'fern',
  'sprig',
  'flower',
  'flower',
  'root',
  'bell',
  'bell',
  'fern',
  'root',
  'flower',
  'flower',
  'flower',
  'sprig',
  'flower',
  'flower',
];
const BERRY_SHAPES: Shape[] = [
  'mushroom',
  'berries',
  'mushroom',
  'berries',
  'moss',
  'mushroom',
  'berries',
  'moss',
  'berries',
  'mushroom',
  'berries',
  'berries',
  'mushroom',
  'mushroom',
  'mushroom',
  'berries',
  'moss',
  'moss',
  'mushroom',
  'berries',
  'berries',
  'moss',
  'mushroom',
  'berries',
  'mushroom',
  'berries',
  'moss',
];

/** The start of an id that is drawn like something else. */
const SHAPES: Record<string, Shape> = {
  plantEssence: 'essence',
  woodEssence: 'essence',
  metalEssence: 'essence',
};

/** Everything without a tier: its drawing and its one colour. */
const SINGLES: Record<
  | MagicId
  | BonusId
  | keyof Effects
  | StoreId
  | DeviceId
  | RitualId
  | 'shards'
  | 'feyDew'
  | 'amber'
  | 'roughGems',
  [Shape, string]
> = {
  mana: ['mana', '#7fa8ff'],
  shards: ['shards', '#b9a5f5'],
  feyDew: ['feyDew', '#8fe6d8'],
  amber: ['amber', '#f0a23c'],
  roughGems: ['roughGems', '#e0607e'],

  wisp: ['wisp', '#7fc8ff'],
  lantern: ['lantern', '#f3b04a'],
  runeCircle: ['runeCircle', '#8f9cff'],
  leyLine: ['leyLine', '#5fd6b4'],
  manaSpring: ['manaSpring', '#6fb4ff'],
  arcaneGolem: ['arcaneGolem', '#b58cff'],
  phoenixNest: ['phoenixNest', '#ff7a45'],
  astralGate: ['astralGate', '#8a7bff'],
  worldTree: ['worldTree', '#6fc26a'],
  nightOrchard: ['nightOrchard', '#6f86d8'],
  dreamLoom: ['dreamLoom', '#d98be0'],
  paperMoon: ['paperMoon', '#f0d58a'],
  mythHeart: ['mythHeart', '#ef5f74'],
  nameWell: ['nameWell', '#7fe0e6'],
  secondDawn: ['secondDawn', '#ffb052'],
  openEye: ['openEye', '#4fc0b0'],
  owlParliament: ['owlParliament', '#c9a06a'],
  inkwell: ['inkwell', '#6f7fe0'],
  mirrorLake: ['mirrorLake', '#7fd0e0'],
  cometKite: ['cometKite', '#ff8a5c'],
  fogFerry: ['fogFerry', '#a8c4d8'],
  sleepingGiant: ['sleepingGiant', '#7fb878'],
  candleCrown: ['candleCrown', '#f2c040'],
  starWheel: ['starWheel', '#ff9ec0'],
  worldEgg: ['worldEgg', '#5fc89a'],
  everyKey: ['everyKey', '#e8d8a0'],
  morrowStar: ['morrowStar', '#ffa0c8'],

  magic: ['mana', '#7fa8ff'],
  herbalism: ['essence', '#8cc26a'],
  buildings: ['tower', '#e08a5c'],
  taskSpeed: ['hourglass', '#f2c063'],
  xp: ['star', '#f2b84b'],
  rareFinds: ['roughGems', '#e0607e'],
  gathering: ['basket', '#d9594c'],
  foraging: ['sprig', '#7fb95a'],
  woodcutting: ['log', '#c89255'],
  mining: ['ore', '#6fb7e6'],
  refining: ['essence', '#c58cf0'],
  processing: ['plank', '#dd9a52'],
  alchemy: ['tonic', '#5fd0a8'],
  runecrafting: ['woodRune', '#8fa8ff'],
  refineSuccess: ['essence', '#ff9a5c'],
  steadiness: ['anvil', '#f2b84b'],
  itemDiscount: ['coin', '#f0c040'],
  researchDiscount: ['book', '#5fa8d8'],
  storage: ['chest', '#b8c4cc'],
  itemCost: ['coin', '#f0c040'],
  researchCost: ['book', '#5fa8d8'],
  enchanting: ['runeCircle', '#8f9cff'],
  equipment: ['amulet', '#5fc3c0'],

  potions: ['tonic', '#c58cf0'],
  words: ['woodRune', '#f2c063'],
  trips: ['road', '#a9d08a'],
  leads: ['book', '#d9c9a0'],
  candles: ['lantern', '#f3b04a'],
  digLuck: ['openEye', '#f0c040'],
  learning: ['star', '#8cc26a'],

  plants: ['basket', '#7fb95a'],
  wood: ['timber', '#c89255'],
  metals: ['bar', '#a9b9c9'],
  rare: ['chest', '#d88ae0'],

  hourglass: ['hourglass', '#f2c063'],
  harvest: ['basket', '#d9594c'],
  moonwell: ['manaSpring', '#7fa8ff'],
  thirdEye: ['openEye', '#4fc0b0'],

  wheel: ['wheel', '#c89255'],
  road: ['road', '#d9c9a0'],
  clock: ['clock', '#f2b84b'],
  mirror: ['mirror', '#8fc3f0'],
  stones: ['stones', '#8fe3c4'],
};

const isFamiliar = (id: string): id is FamiliarId => id in FAMILIAR_TINTS;

/** Finds the drawing and the colour for an id. */
export function pictureOf(id: PictureId): Picture {
  if (isFamiliar(id)) return { shape: id, tint: FAMILIAR_TINTS[id] };
  const single = SINGLES[id as keyof typeof SINGLES];
  if (single) return { shape: single[0], tint: single[1] };

  // Such as 'log3', or 'crook', which stands for the whole line.
  const [, start, digits] = /^(\D+)(\d*)$/.exec(id)!;
  const place = digits ? Number(digits) - 1 : 8;
  const tint = TINTS[start][place];
  if (start === 'plant') return { shape: PLANT_SHAPES[place], tint };
  if (start === 'berry') return { shape: BERRY_SHAPES[place], tint };
  return { shape: SHAPES[start] ?? (start as Shape), tint };
}

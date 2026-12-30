import type { FamilyId } from './game.data';
import { disc } from './picture-shapes';
import type { Drawing } from './picture-paint';

/** The tool that works with each kind of material: a spindle, a plane and a hammer. */
export const TOOL_DRAWINGS: Record<FamilyId, Drawing> = {
  plants: {
    tint: '#d9786a',
    parts: [
      ['wood', 'M22.5 2h3v44h-3z'],
      ['dark', 'M24 8c10 5 13 15 9 24H15c-4-9-1-19 9-24z'],
      ['tint', 'M24 9c8 5 10 14 7 22H16c-3-8-1-17 8-22z'],
      ['dark line', 'M18 16q7 3 13-1M15.500 22q9 4 17-1M15 28q9 3 18-1'],
      ['bark', 'M11 32h26v5q-13 4-26 0z'],
      ['light', 'M13 33h20v1H13z'],
    ],
  },
  wood: {
    tint: '#c89255',
    parts: [
      ['steel', 'M20 27l7-17h6l-5 17z'],
      ['bark', 'M34 27c-1-7 1-10 0-14 6-2 9 2 8 7l-1 7z'],
      ['bark', disc(10, 22, 4.5)],
      ['dark', 'M3 26h42v13H3z'],
      ['tint', 'M4 26h40v8H4z'],
      ['steel', 'M2 38h44v4H2z'],
      ['light', 'M5 27h36v1.200H5z'],
    ],
  },
  metals: {
    tint: '#a9b9c9',
    parts: [
      ['wood', 'M21 14h6v32h-6z'],
      ['bark', 'M21 34h6v12h-6z'],
      ['iron', 'M8 5h26l8 7-8 8H8z'],
      ['steel', 'M8 5h26l8 7H8z'],
      ['light', 'M10 6.500h22v1.500H10z'],
    ],
  },
};

import { dot, dots } from './night-scene';
import type { Drawing } from './picture';
import type { SealGiftId } from './seal-gifts.data';

/** What is in each parcel, on the grid of 48 by 48 that all small drawings have. */
export const SEAL_GIFT_DRAWINGS: Record<SealGiftId, Drawing> = {
  candleEnds: {
    tint: '#d9605a',
    parts: [
      ['paper', 'M10 14h7v18h-7zM20 9h7v22h-7zM30 16h7v15h-7z'],
      ['dark', 'M4 27h40v14c0 5-40 5-40 0z'],
      ['tint', 'M4 26h40v13c0 5-40 5-40 0z'],
      ['paper', 'M13 31h22v8H13z'],
      ['ink line', 'M17 35h14'],
      ['bark', 'M13 11h1v3h-1zM23 6h1v3h-1zM33 13h1v3h-1z'],
      [
        'gold',
        'M13.500 5c2.500 3 2 6 0 6s-2.500-3 0-6zM23.500 0c2.500 3 2 6 0 6s-2.500-3 0-6zM33.500 7c2.500 3 2 6 0 6s-2.500-3 0-6z',
      ],
      ['shine', 'M4 26h40v1.500H4z'],
    ],
  },
  nightLamp: {
    tint: '#ffc95c',
    parts: [
      ['wood', 'M3 3h42v38H3z'],
      ['night', 'M7 7h34v30H7z'],
      ['light', dots(0.9, [12, 12], [35, 11], [37, 21], [11, 22])],
      ['bark', 'M23 7h2v7h-2zM1 38h46v5H1z'],
      ['tint', 'M17 18h14l3 13H14z'],
      ['light', 'M24 19c4 4 5 6 4 9s-7 3-8 0 1-5 4-9z'],
      ['gold', 'M20 14h8l3 4H17zM13 31h22v3H13zM17 34h14l2 4H15z'],
    ],
  },
  cellar: {
    tint: '#e0b04a',
    parts: [
      ['dark', 'M14 45a11 11 0 1 1 8-18L38 9l8 8-3 3-4-4-3 3 4 4-3 3-5-4-7 8a11 11 0 0 1-13 15z'],
      ['tint', 'M13 43a10 10 0 1 1 8-17L37 7l7 7-2 3-5-4-4 4 4 5-3 2-4-4-7 8a10 10 0 0 1-10 15z'],
      ['night', dot(13, 33, 5)],
      ['shine', 'M22 25L36 9l1.500 1.500-14 16zM5 32c1-4 4-7 8-7-3 2-6 4-8 7z'],
      ['paper', 'M22 33l14 6-3 8-14-6z'],
      ['ink line', 'M24.500 38l7 3'],
    ],
  },
  wispPairs: {
    tint: '#7fc4e8',
    parts: [
      ['dark', 'M3 32h42c-2 8-10 12-21 12S5 40 3 32z'],
      ['tint', 'M3 31h42c-3 6-10 9-21 9S6 37 3 31z'],
      ['paper', 'M4 31c4-5 36-5 40 0-4 5-36 5-40 0z'],
      ['shine', 'M8 30.500c6-3 26-3 32 0-6 1-26 1-32 0z'],
      [
        'gold',
        'M15 25c-6 0-8-4-7-8s5-5 6-12c7 5 10 9 9 14-1 4-4 6-8 6zM34 25c-5 0-7-3-6-7s4-4 5-9c6 4 8 7 7 11-1 3-3 5-6 5z',
      ],
      [
        'light',
        'M15 23c-3 0-5-2-4-5s3-3 4-6c4 3 5 5 4 8-.5 2-2 3-4 3zM34 23c-3 0-4-2-3-4s2-2 3-5c3 2 4 4 3.500 6-.5 2-1.500 3-3.500 3z',
      ],
      ['night', dots(1.1, [13, 19], [17, 19], [32.5, 19.5], [36, 19.5])],
    ],
  },
  stoppers: {
    tint: '#6fc49a',
    parts: [
      ['steel', 'M12 31c-4 6-2 14 6 14h12c8 0 10-8 6-14l-8-11h-8z'],
      ['tint', 'M12 34h24c2 5 0 9-6 9H18c-6 0-8-4-6-9z'],
      ['steel', 'M18 14h12v8H18z'],
      ['wood', 'M18.500 3h11l-1.500 13h-8z'],
      ['bark', 'M25 3h4.500L28 16h-3z'],
      ['gold line', 'M17 18h14M30 18l7 5M37 23l-3 4M37 23l5 2'],
      ['shine', 'M16 32c-2 3-2 6-1 8 0-3 1-6 4-10l-1-1z'],
      ['light', dots(1.5, [22, 38], [28, 36.5])],
    ],
  },
  wicks: {
    tint: '#ffb04f',
    parts: [
      ['paper', 'M4 22h10v18H4zM19 17h10v23H19zM34 24h10v16H34z'],
      ['dark', 'M2 40h44v5H2z'],
      ['wood line', 'M9 22c-1-3 1-4 0-6M24 17c-1-3 1-4 0-6M39 24c-1-3 1-4 0-6'],
      [
        'tint',
        'M9 5c5 6 4 12 0 12S4 11 9 5zM24 0c5 6 4 12 0 12S19 6 24 0zM39 7c5 6 4 12 0 12s-5-6 0-12z',
      ],
      [
        'light',
        'M9 10c2 3 2 5.500 0 5.500S7 13 9 10zM24 5c2 3 2 5.500 0 5.500S22 8 24 5zM39 12c2 3 2 5.500 0 5.500S37 15 39 12z',
      ],
      ['gold line', 'M14 30q2.500 4 5 0M29 30q2.500 4 5 0'],
    ],
  },
  clamp: {
    tint: '#d09058',
    parts: [
      ['dark', 'M4 9h34v9H4zM4 31h34v9H4z'],
      ['tint', 'M4 7h34v8H4zM4 29h34v8H4z'],
      ['light', 'M4 7h34v2H4zM4 29h34v2H4z'],
      ['steel', 'M29 2h4v44h-4zM19 5h3.500v38H19z'],
      ['iron', 'M29 18h4v2h-4zM29 22h4v2h-4zM29 26h4v2h-4zM19 19h3.500v2H19zM19 24h3.500v2H19z'],
      ['bark', 'M26 41h10v6H26zM16 1h9.500v6H16z'],
      ['gold', 'M5 16l9 3v9H5z'],
      ['shine', 'M5 16l9 3v2l-9-3z'],
    ],
  },
  patience: {
    tint: '#6f9fe0',
    parts: [
      ['bark', 'M7 7l30-4 5 38-30 4z'],
      ['paper', 'M6 5l30-4 5 38-30 4z'],
      ['ink line', 'M12 14l17-2.300M13 20l19-2.600M14 26l11-1.500'],
      ['tint', 'M34 24c5-4 12 0 11 6-1 5-6 8-11 13-5-3-11-6-12-11-1-6 7-10 12-8z'],
      ['light', 'M26 28c1-2 3-2.500 5-2-3 1-4 3-4 5-1 0-2-1-1-3z'],
    ],
  },
  callingCards: {
    tint: '#b98ae0',
    parts: [
      ['dark', 'M4 27h40v16H4z'],
      ['paper', 'M8 9l22-5 6 24H12zM16 6l24 1-2 24H14z'],
      ['ink line', 'M21 13l13 .6M20.500 18.500l9 .4'],
      ['gold', 'M33 18l1 2 2.200.3-1.600 1.600.4 2.200-2-1-2 1 .4-2.200-1.600-1.600 2.200-.3z'],
      ['tint', 'M4 25h40v16H4z'],
      ['light', 'M4 25h40v3H4z'],
      ['gold', 'M20 30h8v6h-8z'],
      ['night', dot(24, 33, 1.2)],
    ],
  },
  dreamcatcher: {
    tint: '#9f8fe8',
    parts: [
      ['wood line', 'M24 33a14 14 0 1 0 0-28 14 14 0 0 0 0 28zM24 5V1'],
      ['tint line', 'M24 6l7.500 20L12 13h24L16.500 26z'],
      ['light', dots(2.2, [24, 19], [17, 13], [31, 13])],
      ['wood line', 'M13 29v5M24 33v4M35 29v5'],
      ['tint', 'M13 32c4 4 3 10 0 14-3-4-4-10 0-14zM35 32c4 4 3 10 0 14-3-4-4-10 0-14z'],
      ['light', 'M24 34c4 4 3 9 0 13-3-4-4-9 0-13z'],
      ['dark line', 'M13 36v7M24 38v6M35 36v7'],
    ],
  },
  oldStones: {
    tint: '#a9b08a',
    parts: [
      ['dark', 'M9 34L11 8l9-5 8 7 1 24z'],
      ['tint', 'M7 34L10 7l8-3 7 7 1 23z'],
      ['light line', 'M17 12a5 5 0 1 0 1 9 3 3 0 1 0-2-5'],
      ['leaf', 'M2 38c4-6 30-7 42 0v7H2z'],
      ['wood', 'M30 38c-2-8 2-13 7-13 4 0 6 3 9 5 1 2-1 4-4 4-2 2-2 4-3 5z'],
      ['night', dot(46, 31, 1.6) + dot(39.5, 29, 1.1)],
      ['bark', 'M31 27c-2-5 1-7 4-6l2 5c-1 3-4 4-6 1z'],
    ],
  },
  treats: {
    tint: '#c9905a',
    parts: [
      ['dark', 'M11 18h26c5 9 8 26 2 27H9c-6-1-3-18 2-27z'],
      ['tint', 'M12 17h22c5 9 7 25 1 27H10C5 42 7 26 12 17z'],
      ['dark', 'M9 6c6 3 24 3 30 0-1 5-3 8-4 11H13C12 14 10 11 9 6z'],
      ['gold line', 'M12 17.500h24M34 18l6 5'],
      ['paper', 'M14 31c4-5 11-5 15 0l5-4v8l-5-4c-4 5-11 5-15 0z'],
      ['ink', dot(18.5, 30, 1.2)],
      ['shine', 'M14 19c-3 5-4 10-4 14 1-5 3-10 6-14z'],
    ],
  },
  blottingPaper: {
    tint: '#e08fa8',
    parts: [
      ['paper', 'M3 28l34-7 8 17-34 8z'],
      ['ink line', 'M14 33c3-3 4 2 7-1s4 2 7-1M18 39l13-3'],
      ['dark', 'M9 21C9 34 37 32 40 15l-5-4-22 4z'],
      ['paper', 'M9 19c1 13 28 11 31-4l-3-3-25 5z'],
      ['tint', 'M8 14l28-6 5 7-28 6z'],
      ['wood', 'M20 11c-3-7 9-10 9-2z'],
      ['shine', 'M9 14.500l27-5.500.7 1L10 15.500z'],
    ],
  },
  pencil: {
    tint: '#f0b43f',
    parts: [
      ['steel', 'M2 40h36v5H2z'],
      [
        'iron',
        'M6 40h1v3H6zM11 40h1v2h-1zM16 40h1v3h-1zM21 40h1v2h-1zM26 40h1v3h-1zM31 40h1v2h-1z',
      ],
      ['dark', 'M37 3l8 8-25 24-8-8z'],
      ['tint', 'M37 3l4 4-25 24-4-4z'],
      ['light', 'M37 3l1.500 1.500-25 24L12 27z'],
      ['paper', 'M12 27l8 8-13 5z'],
      ['night', 'M8.700 35.500l3 3L7 40z'],
      ['steel', 'M34 6l8 8-3 3-8-8z'],
      ['dark', 'M37 3c3-3 11 5 8 8z'],
      ['ink line', 'M24 38l7-5'],
    ],
  },
  oldFavour: {
    tint: '#d9574f',
    parts: [
      ['bark', 'M10 5h27v34H10z'],
      ['paper', 'M8 3h27v34H8zM5 3a4 4 0 0 1 8 0v4H5zM30 37h11a4 4 0 0 1-8 4H14c4 0 4-4 4-4z'],
      ['ink line', 'M16 11h14M16 17h14M16 23h8'],
      ['dark', 'M34 38l4 9-5-1.500-3 1.500-1-9z'],
      ['tint', dot(32, 31, 8)],
      [
        'light',
        'M32 26l1.500 3.500 3.500.2-2.700 2.400.9 3.600-3.200-2-3.200 2 .9-3.600-2.700-2.400 3.500-.2z',
      ],
    ],
  },
  gloves: {
    tint: '#6fa8d8',
    parts: [
      [
        'dark',
        'M4 27C2 22 6 20 8 23V9c0-3 4-3 4 0V6c0-3 4-3 4 0v2c0-3 4-3 4 0v3c0-3 4-2 4 1v16c0 4-2 6-3 8H10c-1-4-4-6-6-9z',
      ],
      [
        'tint',
        'M44 29c2-5-2-7-4-4V11c0-3-4-3-4 0V8c0-3-4-3-4 0v2c0-3-4-3-4 0v3c0-3-4-2-4 1v16c0 4 2 6 3 8h11c1-4 4-6 6-9z',
      ],
      ['light', 'M10 36h11v7H10zM27 38h11v7H27z'],
      ['dark line', 'M27 41.500h11M12 14v9M16 13v10M32 16v9M36 16v9'],
      ['gold line', 'M21 40q3 5 6 2'],
    ],
  },
  tea: {
    tint: '#4fae98',
    parts: [
      ['dark', 'M9 14h18v27c0 5-18 5-18 0z'],
      ['tint', 'M9 14h13v30c-6 0-13-1-13-3z'],
      ['shine', 'M11 16h2.500v24H11z'],
      ['steel', 'M10 9h16v6H10zM9 22h18v3H9z'],
      ['wood', 'M12 2h12v8H12z'],
      ['paper', 'M29 28h15c0 9-2 15-7 15s-8-6-8-15z'],
      ['wood', 'M30.500 28h12c0 2-.2 3-.5 4H31c-.3-1-.5-2-.5-4z'],
      ['steel line', 'M44 31c4 0 3 7-2 7'],
      ['light line', 'M34 24c-3-3 3-5 0-9M40 24c-3-3 3-5 0-8'],
    ],
  },
  openDoor: {
    tint: '#c9703f',
    parts: [
      ['iron', 'M6 45V17C6 0 42 0 42 17v28z'],
      ['gold', 'M10 45V18C10 5 38 5 38 18v27z'],
      ['light', 'M17 45V20c0-8 14-8 14 0v25z'],
      ['dark', 'M10 45V18c0-5 3-8 7-9v38z'],
      ['tint', 'M10 44V18c0-4 2-7 5-8v35z'],
      ['gold', dot(13.5, 28, 1.4)],
      ['steel', 'M3 44h42v4H3z'],
      ['paper', 'M29 22c3 3 3.500 5 3 7-.5 2-1.500 3-3 3s-2.500-1-3-3 .5-4 3-7z'],
      ['night', dots(0.8, [28, 28.5], [30.5, 28.5])],
    ],
  },
  signpost: {
    tint: '#b0c46a',
    parts: [
      ['bark', 'M21 3h6v36l-3 8-3-8z'],
      ['dark', 'M9 7h24l8 6-8 6H9z'],
      ['wood', 'M9 5h24l8 6-8 6H9z'],
      ['paper', 'M13 8h18v1.500H13zM13 12h13v1.500H13z'],
      ['tint', 'M39 21H17l-8 5.500 8 5.500h22z'],
      ['light', 'M39 21H17l-2 1.500h24z'],
      ['ink line', 'M20 27h14'],
      ['iron', 'M20 38c1-3 3 0 4-2s3 1 4 2l-4 9z'],
    ],
  },
  magpie: {
    tint: '#5f8fe0',
    parts: [
      ['dark', 'M3 45L18 22l8 8z'],
      ['tint', 'M7 41l12-18 5 6z'],
      ['night', 'M14 27C14 13 22 6 31 6c7 0 10 5 9 10-1 11-9 19-19 19-5 0-7-4-7-8z'],
      ['paper', 'M27 20c6-1 10 0 11 1-3 8-9 13-16 13 4-3 6-8 5-14z'],
      ['tint', 'M15 27c0-8 4-12 10-13 2 8-2 14-9 18z'],
      ['iron', 'M39 10l8 3-8 3z'],
      ['paper', dot(33.5, 11.5, 1.7)],
      ['iron line', 'M23 35v8M28 33v10'],
      ['gold', 'M40 19l4 5-4 6-4-6z'],
      ['shine', 'M40 19l1.500 5L40 30l-4-6z'],
    ],
  },
  chalk: {
    tint: '#7f8fd8',
    parts: [
      ['dark', 'M3 45L8 14c8-7 24-7 32 0l5 31z'],
      ['tint', 'M5 40L9 15c7-6 23-6 30 0l4 25z'],
      ['dark', 'M4 38h40v7H4z'],
      ['paper line', 'M17 31V18l6 3-6 4 6 6M32 31V18M32 23l4-4M32 27l-4-4'],
      ['paper', 'M27 39l13-9 3 4-13 9z'],
      ['shine', 'M27 39l13-9 1 1.300-13 9z'],
    ],
  },
};

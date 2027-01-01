import { Component, computed, input } from '@angular/core';
import type { SeatId } from './divinity.data';
import { SEAT_DRAWINGS } from './lodge-drawings.data';
import { dot } from './night-scene';
import { Drawing, PictureComponent } from './picture';
import { Part, PictureId } from './pictures.data';
import { INTRODUCTION_NAME, OPENING_NAMES } from './story.data';
import { TOOL_DRAWINGS } from './tool-drawings.data';

const drawing = (tint: string, ...parts: Part[]): Drawing => ({ tint, parts });

/** What the title of each chapter makes you think of. Some of it is in the game already. */
export const CHAPTER_ART: Record<string, PictureId | Drawing> = {
  'The last lit window': drawing(
    '#4a5f9e',
    ['dark', 'M2 45C10 33 22 29 46 31v14z'],
    ['tint', 'M12 18h24v17H12z'],
    ['bark', 'M7 19L16 6h16l9 13z'],
    ['gold', 'M18 21h11v10H18z'],
    ['bark line', 'M23.5 21v10M18 26h11'],
    ['light', dot(8, 8, 2.5)],
  ),
  'The book in the crate': drawing(
    '#5f7fb8',
    ['bark', 'M4 26h40v18H4z'],
    ['dark', 'M13 9l22-4 5 21H16z'],
    ['tint', 'M13 9l19-3.5 4.5 20.5H16z'],
    ['gold', 'M20 12l9-1.7 1 4.5-9 1.7z'],
    ['paper', 'M36 24l2.5-1L40 27h-3.5z'],
    ['wood', 'M3 27h42v5H3zM3 34h42v5H3zM3 41h42v4H3z'],
    ['bark', 'M7 27h3v18H7zM38 27h3v18h-3z'],
    ['light', dot(40, 9, 3.5)],
  ),
  'The first word': 'inkwell',
  'Cloth, plank and bar': 'processing',
  'Under the washing': drawing(
    '#6f9a58',
    ['wood', 'M33 8h6v14h-6z'],
    ['dark', 'M2 44c4-32 40-32 44 0z'],
    ['tint', 'M2 44C5 20 24 14 34 22 20 22 14 32 14 44z'],
    ['paper', 'M17 44V33a7 7 0 0 1 14 0v11z'],
    ['bark', 'M19 44V33.5a5 5 0 0 1 10 0V44z'],
    ['gold', dot(27, 38, 1.2)],
    ['light', 'M4 12l8 2-1 9-8-2zM14 14l8 1v8l-9-1z'],
    ['bark line', 'M2 10q12 6 22 4'],
  ),
  'Lights on the hill': 'lantern',
  'The neighbour’s bees': drawing(
    '#e0a83f',
    [
      'dark',
      'M24 4c10 0 14 5 15 10 5 4 6 10 3 14 1 7-3 12-18 12S5 35 6 28C3 24 4 18 9 14c1-5 5-10 15-10z',
    ],
    [
      'tint',
      'M24 5c9 0 13 4 14 8H10c1-4 5-8 14-8zM8 16h32q4 5 2 9H6q-2-4 2-9zM7 28h34q-2 10-17 10T7 28z',
    ],
    ['night', dot(24, 27, 5.5)],
    ['light line', 'M13 10q4-3 9-3M9 19h6'],
    ['gold line', 'M4 44q4-4 8 0t8 0 8 0 8 0 8 0'],
  ),
  'Something to sweep with': drawing(
    '#e0b45c',
    ['wood', 'M35 2l4 3-16 22-4-3z'],
    ['dark', 'M17 22l9 7-8 16L4 34z'],
    ['tint', 'M17 22l5 4-10 14-8-6z'],
    ['bark line', 'M14 26l9 7M10 37l7-9M15 41l6-9'],
    ['light', dot(32, 40, 1.6) + dot(38, 43, 1.2) + dot(37, 36, 1)],
  ),
  'A swept floor': drawing(
    '#d9a85a',
    ['gold line', 'M8 38a18 6 0 1 0 32 0 18 6 0 1 0-32 0'],
    ['bark', 'M31 2l4 2-10 23-4-2z'],
    ['dark', 'M19 23l9 4-1 15q-9 2-18-6z'],
    ['tint', 'M19 23l5 2-6 15q-5-1-9-4z'],
    ['light', 'M18 25l10 4-1 3-10-4z'],
  ),
  'What the fire leaves': 'refining',
  'The kitchen shelf': 'potions',
  'Four small candles': drawing(
    '#f4bd58',
    ['paper', 'M4 24h7v19H4zM15 18h7v25h-7zM26 24h7v19h-7zM37 18h7v25h-7z'],
    [
      'tint',
      'M7.5 9q6 8 0 13-6-5 0-13zM18.5 3q6 8 0 13-6-5 0-13zM29.5 9q6 8 0 13-6-5 0-13zM40.5 3q6 8 0 13-6-5 0-13z',
    ],
    ['bark line', 'M2 44h44'],
  ),
  'The river at a walk': drawing(
    '#6fb0cc',
    ['paper', 'M6 22L13 32h22l7-10-12 4L24 8l-6 18z'],
    ['light', 'M24 8l6 18-6 5-6-5z'],
    ['tint line', 'M3 37q5-4 10 0t11 0 11 0 10 0'],
    ['light line', 'M9 43q4-3 8 0t8 0 8 0 7 0'],
  ),
  'A line missing': drawing(
    '#5a6f8c',
    ['dark', 'M9 4h30v41H9z'],
    ['paper', 'M13 6h24v37H13z'],
    ['tint', 'M8 4h5v41H8z'],
    ['ink line', 'M17 13h16M17 19h16M17 37h9'],
    ['light', 'M16 24h18v7H16z'],
    ['bark line', 'M18 29l4-3M24 29l4-3M30 29l3-2'],
  ),
  Noon: drawing(
    '#f2b84b',
    ['light line', 'M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M13 35l-4 4'],
    ['dark', dot(24, 24, 12)],
    ['tint', dot(22.5, 22.5, 10)],
    ['shine', dot(19, 19, 3.5)],
  ),
  // Nothing but a hood in the lamplight.
  'A spare pair of hands': TOOL_DRAWINGS.wood,
  'The Unwriter': 'hood16',
  'The second telling': 'leads',
  'A gap in the stars': drawing(
    '#5a6fb8',
    ['dark', dot(24, 24, 21)],
    ['tint', dot(23, 23, 18.5)],
    ['night', dot(30, 17, 9.5)],
    ['light', dot(12, 16, 1.6) + dot(9, 25, 1.3) + dot(15, 33, 1.7) + dot(25, 37, 1.4)],
    ['light', dot(34, 33, 1.7) + dot(17, 24, 1.2) + dot(18, 9, 1.3) + dot(38, 28, 1.1)],
  ),
  'Even the ants': drawing(
    '#b5603c',
    [
      'dark line',
      'M20 25L8 16M20 27L6 28M21 29l-9 12M28 25l12-9M28 27l14 1M27 29l9 12M21 12L15 4M27 12l6-8',
    ],
    ['dark', dot(24, 36, 8.5)],
    ['tint', dot(23, 35, 6.5)],
    ['dark', dot(24, 24, 5.5)],
    ['tint', dot(23.5, 23.5, 4)],
    ['dark', dot(24, 14, 6)],
    ['tint', dot(23.5, 13.5, 4.5)],
    ['night', dot(21.5, 13, 1.2) + dot(26.5, 13, 1.2)],
  ),
  'The first alphabet': 'runecrafting',
  'Whose hand': quill('#8fa8d8'),
  'What the others left': drawing(
    '#b9a06a',
    ['dark', 'M30 4h6v26h-6z'],
    ['tint', 'M8 13a7 10 0 1 1 11 6l2 26h-5l-2-25a8 10 0 0 1-6-7z'],
    ['light', 'M11 12q1-6 5-7-3 4-3 9z'],
    ['tint', 'M29 4h13v11H29z'],
    ['bark', 'M29 15h2.5v13H29zM33 15h2.5v13H33zM37 15h2.5v13H37zM40.5 15H43v13h-2.5z'],
    ['dark line', 'M42 34c-6-2-4 6-10 4'],
  ),
  'The last evening': drawing(
    '#7a86a8',
    ['bark', 'M9 8h4v24H9zM35 8h4v24h-4zM5 5h38v4H5z'],
    ['dark', 'M6 28h36v15q-18 5-36 0z'],
    ['tint', 'M6 28h30v16q-16 2-30-1z'],
    ['night', 'M10 28a14 3.500 0 0 1 28 0z'],
    ['bark line', 'M24 9v10'],
    ['light', 'M20 18h8v9h-8z'],
    ['dark line', 'M6 36q18 4 36 0'],
  ),
  'Something like a cat': 'cat',
  'A thistle that dreams': 'plant12',
  'A word with the rain': drawing(
    '#9db6cc',
    ['dark', 'M12 28c-9 0-11-11-2-13C10 6 20 1 26 5c5-2 11 1 11 7 9 1 9 15 0 16z'],
    ['tint', 'M12 24c-7 0-8-8-1-9 0-8 9-12 14-7 5-2 10 1 9 7 7 1 6 9 0 9z'],
    ['light hair', 'M13 15q3-6 9-5M28 9q4 0 5 4M10 21q-2-2 0-4'],
    [
      'light',
      'M12 32q4 6 0 8-4-2 0-8zM24 34q4 6 0 8-4-2 0-8zM36 32q4 6 0 8-4-2 0-8zM18 40q3 4.5 0 6-3-1.5 0-6zM30 40q3 4.5 0 6-3-1.5 0-6z',
    ],
  ),
  'Don’t tell me': drawing(
    '#c9705a',
    ['dark', 'M9 4h15v22l9 8q4 5-1 9t-10 1L9 33z'],
    ['tint', 'M10 5h13v21l8 8q3 4-1 7t-8 1L10 32z'],
    ['light', 'M9 4h15v5H9zM9 13h15v3H9z'],
    ['light line', 'M22 42q0-6 6-9'],
  ),
  'The workshop at the end': drawing(
    '#c9803f',
    ['iron', 'M33 5h6v14h-6z'],
    ['wood', 'M8 22h32v23H8z'],
    ['bark', 'M28 22h12v23H28z'],
    ['dark', 'M3 25L24 7l21 18-3 3-18-15L6 28z'],
    ['tint', 'M3 25L24 7l3 2.5L6 28z'],
    ['light', 'M13 29h9v8h-9zM29 45V31h8v14z'],
    ['bark line', 'M17.5 29v8M13 33h9'],
  ),
  'What people keep': 'researchCost',
  'Market day': drawing(
    '#c9574a',
    ['wood', 'M7 18h3v27H7zM38 18h3v27h-3z'],
    ['bark', 'M4 31h40v5H4z'],
    ['tint', 'M8 6h32l5 13H3z'],
    ['light', 'M15 6h6l-1 13h-8zM27 6h6l3 13h-8z'],
    ['paper', dot(15, 28, 3) + dot(22, 28, 3) + dot(29, 28, 3)],
  ),
  Floorboards: 'foraging',
  'A knot in an apron': drawing(
    '#d8c4a4',
    ['dark', 'M2 6L22 20 18 28 2 18zM46 6L26 20l4 8 16-10z'],
    ['tint', 'M3 7l18 13-3 5L3 15zM45 7L27 20l3 5 15-10z'],
    ['dark', 'M20 26l-9 19 9-3 4-13zM28 26l9 19-9-3-4-13z'],
    ['tint', 'M21 27l-7 14 5-2 4-11zM27 27l7 14-5-2-4-11z'],
    ['dark', dot(24, 23, 7)],
    ['light', dot(23, 22, 5)],
  ),
  'The eight': drawing(
    '#8fb8d8',
    [
      'tint line',
      Array.from({ length: 8 }, (_, index) => {
        const angle = (index * Math.PI) / 4;
        return dot(
          Math.round((24 + 15 * Math.cos(angle)) * 10) / 10,
          Math.round((24 + 15 * Math.sin(angle)) * 10) / 10,
          4.5,
        );
      }).join(''),
    ],
    ['light', dot(24, 24, 5)],
  ),
  Mythwood: 'worldTree',
  'The light in the trench': drawing(
    '#f2c063',
    ['bark', 'M2 34h13l4 11H2zM46 34H33l-4 11h17z'],
    ['light', 'M17 34h14l-3 11h-8z'],
    ['tint', 'M22 30l2-12 2 12zM14 29l-5-9 8 7zM34 29l5-9-8 7z'],
    ['wood', 'M37 3l3 1.5-9 21-3-1.5z'],
    ['steel', 'M25 22l9 4-5 11q-7-2-6-9z'],
  ),
  'Ten past three': drawing(
    '#c9a86a',
    ['dark', dot(24, 24, 21)],
    ['tint', dot(23, 23, 18.5)],
    ['paper', dot(24, 24, 15)],
    ['ink line', 'M24 24l8 1.500M24 24l11-6.500'],
    ['dark', dot(24, 24, 2) + dot(24, 12, 1.2) + dot(24, 36, 1.2) + dot(12, 24, 1.2)],
  ),
  'More than two sides': 'astralGate',
  'Halfway up the hill': drawing(
    '#7fa06a',
    ['dark', 'M2 45Q8 12 30 8t16 37z'],
    ['tint', 'M4 44Q10 15 29 11q10 3 14 33z'],
    ['light', 'M10 45q16-6 8-14t9-12 1-9l3 1q3 5-4 10t0 13-6 11z'],
    ['gold', dot(20, 27, 3)],
  ),
  'The missing chapter': drawing(
    '#5f8fb0',
    ['shine', 'M17 4q-5 5 0 9t0 7h2q4-4 0-8t0-8zM29 4q-5 5 0 9t0 7h2q4-4 0-8t0-8z'],
    ['paper', 'M5 25q19-8 38 0l-2 4H7z'],
    ['dark', 'M4 25h40c0 11-7 18-14 18H18C11 43 4 36 4 25z'],
    ['tint', 'M4 25h27c-1 9-5 16-11 18h-2C11 43 4 36 4 25z'],
    ['light', 'M4 25h40v3.5H4z'],
  ),
  'Nine lamps': 'candleCrown',
  'Moonwell Pass': drawing(
    '#7f9ad0',
    ['tint', 'M1 34L13 8l8 12 3-4 3 4 8-12 12 26z'],
    ['paper', 'M13 8l5 8-3 2-2-2-2 3-2-3zM35 8l5 9-3 1-2-2-2 3-3-3z'],
    ['wood', 'M11 32h26v5H11zM13 37h22v8H13z'],
    ['dark', 'M27 37h8v8h-8z'],
    ['light', 'M15 32a9 4 0 0 1 18 0z' + dot(24, 22, 2) + dot(20, 14, 1.2) + dot(28, 11, 1.2)],
  ),
  'A night of yours': 'paperMoon',
  'How Hester tells it': drawing(
    '#c9705a',
    ['dark', 'M4 6h40v27H24L13 44V33H4z'],
    ['tint', 'M6 8h36v23H23l-8 8v-8H6z'],
    ['light', dot(15, 20, 2.6) + dot(24, 20, 2.6) + dot(33, 20, 2.6)],
  ),
  'Whose dream it is': 'sleepingGiant',
  Practice: drawing(
    '#c9854a',
    ['gold', 'M20 41l-2 5h5zM27 41l-1 5h5z'],
    ['dark', 'M40 6c7 12 4 36-15 36C11 42 8 32 10 22l10-3c6 6 16 2 20-13z'],
    ['tint', 'M10 24C8 14 12 7 17 7c6 0 7 6 6 12 8 6 5 21-3 22-7-2-10-8-10-17z'],
    ['light', 'M24 26c5-1 10-3 13-8 1 10-4 16-13 15z'],
    ['gold', 'M10 14l-6 3 7 2z'],
    ['light', 'M12 7q0-4 3-4 1-3 4-1 3 0 2 4-4-1-9 1z'],
    ['night', dot(14.5, 13, 1.5)],
  ),
  'The bottom of the trench': 'runeCircle',
  'The north window': drawing(
    '#5f73a8',
    ['wood', 'M7 4h34v36H7z'],
    ['night', 'M10 7h28v30H10z'],
    ['bark', 'M22.500 7h3v30h-3zM10 20h28v3H10z'],
    ['tint', 'M4 3h9q2 18-3 36H4zM44 3h-9q-2 18 3 36h6z'],
    ['bark', 'M3 39h42v5H3z'],
    ['light', 'M19 28h10v11H19z'],
    ['gold', 'M18 26h12v3H18z'],
  ),
  'The hook by the window': drawing(
    '#c89255',
    ['night', 'M3 4h18v22H3z'],
    ['bark', 'M1 26h22v3H1zM11 4h2v22h-2z'],
    ['iron line', 'M34 4v6q0 4 4 3'],
    ['wood', 'M29 11h4v22h-4z'],
    ['dark', 'M27 30h16v11H27z'],
    ['tint', 'M27 30h12v11H27z'],
    ['steel', 'M42 29h3v13h-3z'],
  ),
  'The Circle of the Name': 'nameWell',
  'Door to door': drawing(
    '#8f6a9c',
    ['bark', 'M8 45V14Q8 3 24 3t16 11v31z'],
    ['tint', 'M12 45V15q0-8 12-8t12 8v30z'],
    ['bark line', 'M20 8v37M28 8v37'],
    ['iron line', 'M20 20a4 5 0 1 0 8 0'],
    ['gold', dot(32, 28, 1.8)],
  ),
  'Good advice': drawing(
    '#d98a6a',
    ['shine', 'M18 3q-5 5 0 8t0 6h2q4-3 0-7t0-7zM27 3q-5 5 0 8t0 6h2q4-3 0-7t0-7z'],
    ['dark line', 'M36 24c9-2 9 11-1 11'],
    ['dark', 'M8 20h29c0 13-4 20-11 20h-7C12 40 8 33 8 20z'],
    ['tint', 'M8 20h19c0 12-2 18-6 20h-2C12 40 8 33 8 20z'],
    ['light', 'M8 20h29v3.5H8z'],
    ['paper', 'M4 40h37q-3 5-9 5H13q-6 0-9-5z'],
  ),
  'The first things': 'plant24',
  'Nine valleys lend a hand': 'gathering',
  'The night before': 'morrowStar',
  'Forgotten what?': drawing(
    '#d9a85a',
    ['dark', 'M4 24Q4 10 24 10t20 14q0 5-4 5v12H8V29q-4 0-4-5z'],
    ['tint', 'M6 24q0-11 18-11t18 11q0 3-4 3v11H10V27q-4 0-4-3z'],
    ['light line', 'M15 17l4 7M24 15l4 7M33 17l3 6'],
  ),
  'A proper letter': drawing(
    '#c98a9a',
    ['dark', 'M4 12h40v28H4z'],
    ['paper', 'M6 14h36v24H6z'],
    ['bark line', 'M6 14l18 14 18-14'],
    ['tint line', 'M12 6q8-5 14 0t14 0'],
    ['steel line', 'M36 3l8 7'],
  ),
  'Which side is the front': drawing(
    '#a87440',
    ['bark', 'M12 44V8h24v36z'],
    ['tint', 'M15 44V11h18v33z'],
    ['dark line', 'M21 11v33M27 11v33'],
    ['night', dot(30, 27, 1.6) + 'M29.400 28h1.2v4h-1.2z'],
    ['light line', 'M36 24q6-3 9 0M37 30q5-2 8 1'],
    ['gold line', 'M3 44h42'],
  ),
  'Moved, that it be raised': drawing(
    '#e6c06a',
    ['dark', 'M16 14h16l4 22H12z'],
    ['light', 'M18 16h12l3 18H15z'],
    ['tint', 'M13 34h22v6H13zM17 10h14v5H17z'],
    ['bark line', 'M17 10L3 44M31 10l14 34M24 10V3'],
  ),
  'Have you got a minute?': drawing(
    '#c9a06a',
    ['dark', 'M5 27Q5 12 20 12t16 13q1 15-15 16T5 27z'],
    ['tint', 'M7 27Q7 14 20 14t14 11q0 13-13 14T7 27z'],
    ['dark', dot(15, 23, 1.4) + dot(25, 20, 1.4) + dot(22, 32, 1.4)],
    ['light line', 'M34 18q9 2 6 10t3 13'],
    ['steel', 'M28 14L42 3l2 3-13 12z'],
  ),
  'It was fine': drawing(
    '#a8733f',
    ['bark', 'M4 38h40v7H4zM8 30h32v7H8zM12 22h30v7H12zM16 14h16v7H16z'],
    ['tint', dot(8, 41.5, 2.6) + dot(12, 33.5, 2.6) + dot(38, 25.5, 2.6) + dot(20, 17.5, 2.6)],
    ['night', 'M21 14q-1-7 4-7l0-4 3 2 3-2v5q2 3 0 6z'],
  ),
  'How high a step is': drawing(
    '#9aa4b4',
    ['dark', 'M3 24l6-7h32l5 7v18H3z'],
    ['tint', 'M5 25h39v15H5z'],
    ['light', 'M10 18h30l4 6H5z'],
    ['ink line', 'M14 37v-7h10v7M24 30l4-5 3 3M14 30l-3 3'],
  ),
  'One leaf of sage': drawing(
    '#a4b89a',
    ['dark', 'M24 3Q40 14 34 30 30 38 24 40 18 38 14 30 8 14 24 3z'],
    ['tint', 'M24 6q13 10 8 23-3 7-8 9-5-2-8-9-5-13 8-23z'],
    ['light line', 'M24 10v35M24 20l6-4M24 20l-6-4M24 28l6-4M24 28l-6-4'],
  ),
  'The night we’ve got': drawing(
    '#6f8fa0',
    ['dark', 'M4 8h18l2 2 2-2h18v34H26l-2 2-2-2H4z'],
    ['paper', 'M6 10h15l2 2v28l-2-1H6zM42 10H27l-2 2v28l2-1h15z'],
    ['ink line', 'M9 16h10M9 21h10M9 26h10M29 16h10'],
    ['tint', 'M29 30q0-4 4-4 1-3 4-1 4 0 3 5z'],
  ),
  'The butter knife': drawing(
    '#b4c0cc',
    ['steel', 'M20 3q8 2 8 12l-1 14h-7z'],
    ['night', 'M29 9l-3 1.500 3 1.500zM29 15l-3 1.500 3 1.500zM29 21l-3 1.500 3 1.500z'],
    ['wood', 'M19 29h9v16h-9z'],
    ['gold', 'M18 4q5 0 5 5t-5 4z'],
    ['light', dot(37, 38, 3) + dot(11, 40, 3)],
  ),
  'The Waking': 'secondDawn',
  'The child with the book': drawing(
    '#f0b84a',
    ['dark', 'M34 4l9 9-24 24-9-9z'],
    ['tint', 'M34 4l4.5 4.5-24 24L10 28z'],
    ['light', 'M37 1l9 9-4 4-9-9z'],
    ['paper', 'M10 28l9 9-14 5z'],
    ['ink', 'M7 36l4 4-6 2z'],
    ['ink line', 'M26 44h16'],
  ),
  'Borrowed tools': 'tools9',
  'Two endings': 'road',
  'The hand in the margin': quill('#d98c9a'),
  'What everybody knows': 'mythHeart',
};

/** The gate with its three lamps, for the pages about the Listening Temple. */
const TEMPLE_ART = drawing(
  '#7f8fc0',
  ['dark', 'M4 44V26h40v18zM9 26V14h30v12z'],
  ['tint', 'M6 44V28h34v16zM11 26V16h24v10zM6 14L24 3l18 11z'],
  ['light', 'M16 44V33a8 8 0 0 1 16 0v11z'],
  ['gold', dot(10, 32, 2) + dot(24, 20, 2.5) + dot(38, 32, 2)],
);

function quill(tint: string): Drawing {
  return drawing(
    tint,
    ['dark', 'M44 3C26 3 12 15 11 33l4 2C31 34 43 22 44 3z'],
    ['tint', 'M44 3C26 3 12 15 11 33 24 27 36 17 44 3z'],
    ['light line', 'M8 41C14 27 24 15 38 8'],
    ['ink line', 'M8 41l-3 4M14 45c6-3 9 2 14-1s7 1 11 0'],
  );
}

/**
 * The small round picture beside the title of a chapter. It repeats what the title says, so screen
 * readers skip it.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-chapter-art',
  styles: `
    .round {
      box-sizing: border-box;
      width: 2.25rem;
      height: 2.25rem;
      padding: 0.3125rem;
      border: 1px solid var(--accent-deep);
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 35%,
        color-mix(in srgb, var(--tint) 45%, var(--well)),
        color-mix(in srgb, var(--tint) 8%, var(--well)) 80%
      );
    }
  `,
  template: `<app-picture class="round" [of]="picture()" />`,
})
export class ChapterArt {
  /** The title of the chapter, without its number, or the seat of the god who wrote the page. */
  readonly of = input.required<string>();
  protected readonly picture = computed(
    () =>
      (this.of().startsWith('temple.') ? TEMPLE_ART : CHAPTER_ART[this.of()]) ??
      SEAT_DRAWINGS[this.of() as SeatId] ??
      (OPENING_NAMES.includes(this.of()) ? CHAPTER_ART[INTRODUCTION_NAME] : null) ??
      'leads',
  );
}

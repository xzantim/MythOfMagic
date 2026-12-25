import { Component, booleanAttribute, computed, input } from '@angular/core';
import { dot } from './night-scene';
import { Drawing, PictureComponent } from './picture';
import { Part, PictureId } from './pictures.data';

const drawing = (tint: string, ...parts: Part[]): Drawing => ({ tint, parts });

/** What the title of each chapter makes you think of. Some of it is in the game already. */
export const CHAPTER_ART: Record<string, PictureId | Drawing> = {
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
  Noon: drawing(
    '#f2b84b',
    ['light line', 'M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4 4M35 35l4 4M39 9l-4 4M13 35l-4 4'],
    ['dark', dot(24, 24, 12)],
    ['tint', dot(22.5, 22.5, 10)],
    ['shine', dot(19, 19, 3.5)],
  ),
  // Nothing but a hood in the lamplight.
  'The Unwriter': 'hood16',
  'The second telling': 'leads',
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
  'Something like a cat': 'cat',
  'A thistle that dreams': 'plant12',
  'A word with the rain': drawing(
    '#9db6cc',
    ['dark', dot(15, 18, 9) + dot(26, 13, 11) + dot(36, 19, 8) + 'M14 16v11h24V16z'],
    ['tint', dot(15, 17, 7) + dot(25, 12, 9) + dot(35, 18, 6) + 'M14 14v9h20v-9z'],
    ['light', 'M12 33q4 6 0 8-4-2 0-8zM24 35q4 6 0 8-4-2 0-8zM36 33q4 6 0 8-4-2 0-8z'],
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
  Floorboards: 'foraging',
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
  'More than two sides': 'astralGate',
  'The missing chapter': drawing(
    '#5f8fb0',
    ['shine', 'M17 4q-5 5 0 9t0 7h2q4-4 0-8t0-8zM29 4q-5 5 0 9t0 7h2q4-4 0-8t0-8z'],
    ['paper', 'M5 25q19-8 38 0l-2 4H7z'],
    ['dark', 'M4 25h40c0 11-7 18-14 18H18C11 43 4 36 4 25z'],
    ['tint', 'M4 25h27c-1 9-5 16-11 18h-2C11 43 4 36 4 25z'],
    ['light', 'M4 25h40v3.5H4z'],
  ),
  'Nine lamps': 'candleCrown',
  'A night of yours': 'paperMoon',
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
  'The Circle of the Name': 'nameWell',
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
 * The picture that belongs to a chapter: large between two gold flourishes above the newest one, or
 * small beside a title. It repeats what the title says, so screen readers skip it.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-chapter-art',
  styles: `
    :host {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      justify-content: center;
    }
    svg {
      flex: 0 1 9rem;
      min-width: 0;
      height: 2rem;
      fill: none;
      stroke: var(--accent);
      stroke-width: 1.25;
      stroke-linecap: round;
      opacity: 0.75;
    }
    svg:last-child {
      scale: -1 1;
    }
    .leaf {
      fill: var(--accent);
      stroke: none;
    }
    /* A round window with a double gold edge. */
    .round {
      flex: none;
      box-sizing: border-box;
      width: 5rem;
      height: 5rem;
      padding: 0.875rem;
      border: 2px solid var(--accent-deep);
      border-radius: 50%;
      background: radial-gradient(
        circle at 50% 35%,
        color-mix(in srgb, var(--tint) 45%, var(--well)),
        color-mix(in srgb, var(--tint) 8%, var(--well)) 80%
      );
      box-shadow:
        inset 0 0 0 3px var(--well),
        inset 0 0 0 4px #f4bd5880,
        0 0 1.5rem color-mix(in srgb, var(--tint) 30%, transparent);
    }
    :host(.small) .round {
      width: 2.25rem;
      height: 2.25rem;
      padding: 0.3125rem;
      border-width: 1px;
      box-shadow: none;
    }
  `,
  template: `
    @if (!small()) {
      <svg viewBox="0 0 144 32" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
        <path
          d="M2 16H92c14 0 16-12 28-12 9 0 12 10 4 12-6 1-8-6-3-7M92 16c14 0 16 12 28 12 9 0 12-10 4-12-6-1-8 6-3 7"
        />
        <path
          class="leaf"
          d="M138 16l4-4 2 4-2 4zM78 16q-8-8-18-6 4 7 18 6zM78 16q-8 8-18 6 4-7 18-6zM44 16l4-2.5 4 2.5-4 2.5z"
        />
      </svg>
    }
    <app-picture class="round" [of]="picture()" />
    @if (!small()) {
      <svg viewBox="0 0 144 32" preserveAspectRatio="xMaxYMid meet" aria-hidden="true">
        <path
          d="M2 16H92c14 0 16-12 28-12 9 0 12 10 4 12-6 1-8-6-3-7M92 16c14 0 16 12 28 12 9 0 12-10 4-12-6-1-8 6-3 7"
        />
        <path
          class="leaf"
          d="M138 16l4-4 2 4-2 4zM78 16q-8-8-18-6 4 7 18 6zM78 16q-8 8-18 6 4-7 18-6zM44 16l4-2.5 4 2.5-4 2.5z"
        />
      </svg>
    }
  `,
  host: { '[class.small]': 'small()' },
})
export class ChapterArt {
  /** The title of the chapter, without its number. */
  readonly of = input.required<string>();
  readonly small = input(false, { transform: booleanAttribute });
  protected readonly picture = computed(() => CHAPTER_ART[this.of()] ?? 'leads');
}

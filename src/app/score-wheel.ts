import { Component, computed, input } from '@angular/core';
import { FULL_SCORE, ScoreLine } from './divinity.data';
import { SCORE_DRAWINGS } from './lodge-drawings.data';
import { PictureComponent } from './picture';

/** A small gap between two parts of the wheel, in points. */
const GAP = 1.6;
/** How far from the middle the drawings are, in percent of the wheel. */
const DRAWINGS_AT = 29;

/**
 * How strong the god of a book is, as a circle with a part for each line of the score. A part is as long as the
 * strength that it can give, and fills up with gold. The list beside it says the same in words.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-score-wheel',
  styles: `
    :host {
      position: relative;
      display: block;
      width: 13rem;
      aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(
        circle,
        color-mix(in srgb, var(--accent) calc(var(--share) * 34%), transparent),
        transparent 66%
      );
    }
    svg {
      display: block;
      width: 100%;
      height: 100%;
      fill: none;
      overflow: visible;
      transform: rotate(-90deg);
    }
    .room {
      stroke: var(--line);
      stroke-width: 7;
    }
    .got {
      stroke: var(--accent);
      stroke-width: 7;
      transition: stroke-dasharray 0.6s;
      animation: fill 0.8s ease-out;
    }
    @keyframes fill {
      from {
        stroke-dasharray: 0 100;
      }
    }
    /* A part that is full shines. */
    .full {
      stroke: #ffe3a0;
      filter: drop-shadow(0 0 2px var(--accent));
    }
    .edge {
      stroke: #f4bd5859;
      stroke-width: 0.6;
    }
    app-picture {
      position: absolute;
      width: 13%;
      height: 13%;
      translate: -50% -50%;
      opacity: 0.4;
      filter: saturate(0.4);
      transition: opacity 0.6s;
    }
    app-picture.some {
      opacity: 1;
      filter: none;
    }
    .sum {
      position: absolute;
      inset: 0;
      display: grid;
      align-content: center;
      justify-items: center;
      font-family: var(--story-font);
      font-size: 2.75rem;
      font-variant-numeric: lining-nums;
      font-weight: 700;
      line-height: 1;
      text-shadow: 0 2px 8px #000000a6;
    }
    @media (prefers-reduced-motion: reduce) {
      .got {
        animation: none;
        transition: none;
      }
    }
  `,
  template: `
    <svg viewBox="0 0 100 100">
      <circle class="edge" cx="50" cy="50" r="49" />
      <circle class="edge" cx="50" cy="50" r="39.500" />
      @for (part of parts(); track part.id) {
        <circle
          class="room"
          cx="50"
          cy="50"
          r="44.300"
          [attr.pathLength]="full"
          [attr.stroke-dasharray]="part.room + ' ' + full"
          [attr.stroke-dashoffset]="-part.start"
        />
        @if (part.got > 0) {
          <circle
            class="got"
            cx="50"
            cy="50"
            r="44.300"
            [class.full]="part.got === part.room"
            [attr.pathLength]="full"
            [attr.stroke-dasharray]="part.got + ' ' + full"
            [attr.stroke-dashoffset]="-part.start"
          />
        }
      }
    </svg>
    @for (part of parts(); track part.id) {
      <app-picture
        [of]="part.drawing"
        [class.some]="part.got > 0"
        [style.left.%]="part.x"
        [style.top.%]="part.y"
      />
    }
    <span class="sum">{{ score() }}</span>
  `,
  host: { 'aria-hidden': 'true', '[style.--share]': 'score() / full' },
})
export class ScoreWheel {
  /** The lines of the score, with how many of each the player has. */
  readonly lines = input.required<(ScoreLine & { have: number })[]>();
  protected readonly full = FULL_SCORE;
  protected readonly score = computed(() =>
    this.lines().reduce((sum, { have, points }) => sum + have * points, 0),
  );
  protected readonly parts = computed(() => {
    let start = 0;
    return this.lines().map(({ id, have, most, points }) => {
      const length = most * points;
      const angle = (2 * Math.PI * (start + length / 2)) / FULL_SCORE;
      const room = length - GAP;
      const part = {
        id,
        drawing: SCORE_DRAWINGS[id],
        start: start + GAP / 2,
        room,
        got: room * (have / most),
        x: 50 + DRAWINGS_AT * Math.sin(angle),
        y: 50 - DRAWINGS_AT * Math.cos(angle),
      };
      start += length;
      return part;
    });
  });
}

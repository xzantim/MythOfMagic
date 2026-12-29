import { Component, computed, effect, input, output, signal } from '@angular/core';
import { WORDS, WordId } from './game.data';
import { WALL_SOUNDS, WRONG_WORD } from './listening-texts.data';

/** How many places on the wall the stone can be at. */
const PLACES = 9;
/** How long the stone has to stay at the right one, in seconds. */
const LISTEN_SECONDS = 8;
const TICK_MS = 250;

/** Where on the wall there's something to hear, counted from 0. It's never in the middle, where the stone starts. */
export function placeToHear(stage: number): number {
  const place = (stage * 5) % (PLACES - 1);
  return place >= (PLACES - 1) / 2 ? place + 1 : place;
}

/**
 * Listening at a wall. The player moves a stone along it, and the rings around it are wider the closer
 * it is. At the right place it only has to stay there. There's no hurry, and the arrow keys do it too.
 */
@Component({
  selector: 'app-wall-to-hear',
  styles: `
    :host {
      display: grid;
      gap: 0.375rem;
    }
    svg {
      display: block;
      box-sizing: border-box;
      width: 100%;
      height: auto;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--well);
    }
    .joints {
      fill: none;
      stroke: var(--line);
    }
    .ring {
      fill: none;
      stroke: var(--accent);
      transform-box: fill-box;
      transform-origin: center;
      animation: widen 2s ease-out infinite;
    }
    .stone {
      fill: var(--muted);
    }
    .is-there .stone {
      fill: var(--accent);
    }
    @keyframes widen {
      from {
        transform: scale(0.5);
        opacity: 1;
      }
      to {
        transform: scale(1);
        opacity: 0.15;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .ring {
        animation: none;
      }
    }
    label {
      display: grid;
      gap: 0.25rem;
    }
    input {
      width: 100%;
      min-height: 2.75rem;
      margin: 0;
      accent-color: var(--accent);
    }
    p {
      margin: 0;
    }
    progress {
      width: 100%;
    }
  `,
  template: `
    <svg viewBox="0 0 180 40" aria-hidden="true" [class.is-there]="away() === 0">
      <path
        class="joints"
        d="M0 13h180M0 27h180M22 0v13M64 0v13M112 0v13M150 0v13M40 13v14M88 13v14M134 13v14M18 27v13M70 27v13M118 27v13M160 27v13"
      />
      @for (radius of rings(); track $index) {
        <circle
          class="ring"
          cy="20"
          [attr.cx]="x()"
          [attr.r]="radius"
          [style.animation-delay.s]="$index * 0.5"
        />
      }
      <circle class="stone" cy="20" r="4" [attr.cx]="x()" />
    </svg>
    <label>
      Move the stone along the wall
      <input
        type="range"
        min="0"
        step="1"
        [max]="last"
        [value]="place()"
        [attr.aria-valuetext]="sound()"
        (input)="move($event)"
      />
    </label>
    <p role="status">{{ sound() }}</p>
    <progress aria-hidden="true" [value]="seconds()" [max]="needed"></progress>
  `,
})
export class WallToHear {
  readonly stage = input.required<number>();
  readonly heard = output<void>();
  protected readonly last = PLACES - 1;
  protected readonly needed = LISTEN_SECONDS;
  protected readonly place = signal(this.last / 2);
  /** How long the stone has been at the right place. Going away from it loses nothing. */
  protected readonly seconds = signal(0);

  protected readonly x = computed(() => 10 + this.place() * 20);
  protected readonly away = computed(() => Math.abs(this.place() - placeToHear(this.stage())));
  protected readonly sound = computed(
    () => WALL_SOUNDS[Math.min(WALL_SOUNDS.length - 1, this.away())],
  );
  protected readonly rings = computed(() => [6, 11, 16, 21].slice(0, Math.max(1, 4 - this.away())));

  constructor() {
    effect((onCleanup) => {
      if (this.away() > 0) return;
      const timer = setInterval(() => {
        this.seconds.update((seconds) => seconds + TICK_MS / 1000);
        if (this.seconds() < LISTEN_SECONDS) return;
        clearInterval(timer);
        this.heard.emit();
      }, TICK_MS);
      onCleanup(() => clearInterval(timer));
    });
  }

  protected move(event: Event): void {
    this.place.set(Number((event.target as HTMLInputElement).value));
  }
}

/**
 * A page of an almanac with gaps in it. A word of power belongs in each, and what it means is on its
 * button. A wrong one costs nothing, and El knows them all.
 */
@Component({
  selector: 'app-almanac-page',
  styles: `
    :host {
      display: grid;
      gap: 0.5rem;
    }
    p {
      margin: 0;
    }
    .page {
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: 8px;
      background: var(--well);
      color: var(--paper);
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.6;
    }
    .gap {
      display: inline-block;
      min-width: 3.5rem;
      border-bottom: 2px solid var(--edge);
      text-align: center;
    }
    .gap.now {
      border-color: var(--accent);
    }
    .gap.filled {
      color: var(--accent);
    }
    .words {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
      gap: 0.375rem;
    }
    .words button {
      display: grid;
      justify-items: center;
    }
    .words small {
      color: var(--muted);
    }
    [aria-disabled='true'] {
      opacity: 0.45;
    }
  `,
  template: `
    <p class="page">
      @for (part of parts(); track $index) {
        @if (part.gap === null) {
          {{ part.text }}
        } @else {
          <span
            class="gap"
            [class.now]="part.gap === filled()"
            [class.filled]="part.gap < filled()"
            >{{ part.gap < filled() ? part.text : '…' }}</span
          >
        }
      }
    </p>
    <p role="status">{{ news() }}</p>
    <div class="words" role="group" aria-label="Words for the gap">
      @for (word of words; track word.id) {
        <button
          type="button"
          [attr.aria-disabled]="tried().includes(word.id)"
          (click)="fill(word.id)"
        >
          {{ word.name }}
          <small>{{ word.meaning }}</small>
        </button>
      }
    </div>
    <button type="button" (click)="fill(next())">Ask El for this one</button>
  `,
})
export class AlmanacPage {
  readonly page = input.required<(string | { gap: WordId })[]>();
  readonly read = output<void>();
  protected readonly words = WORDS;
  /** How many gaps have their word, and the wrong words for the next one. */
  protected readonly filled = signal(0);
  protected readonly tried = signal<WordId[]>([]);
  protected readonly gaps = computed(() =>
    this.page().flatMap((part) => (typeof part === 'string' ? [] : [part.gap])),
  );
  protected readonly next = computed(() => this.gaps()[this.filled()]);
  protected readonly news = computed(() =>
    this.tried().length > 0
      ? WRONG_WORD
      : `Which word belongs in gap ${this.filled() + 1} of ${this.gaps().length}?`,
  );
  protected readonly parts = computed(() => {
    let gap = 0;
    const [start] = this.page();
    const isFirst = (index: number) =>
      index === 1 && typeof start === 'string' && !/[a-z]/i.test(start);
    return this.page().map((part, index) => {
      if (typeof part === 'string') return { text: part, gap: null };
      const { name } = WORDS.find(({ id }) => id === part.gap)!;
      // Only the first word of the sentence has a capital.
      return { text: isFirst(index) ? name : name.toLowerCase(), gap: gap++ };
    });
  });

  protected fill(word: WordId): void {
    if (this.tried().includes(word)) return;
    if (word !== this.next()) {
      this.tried.update((tried) => [...tried, word]);
      return;
    }
    this.tried.set([]);
    this.filled.update((count) => count + 1);
    if (this.filled() === this.gaps().length) this.read.emit();
  }
}

import {
  Component,
  DestroyRef,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { ViewState } from './view-state';
import { CIRCLES, Circle, TENTH_CIRCLE } from './waking.data';
import {
  AURA,
  GLOWS,
  LAMPS_AT,
  LAMP_GLASS,
  LAMP_SHAPE,
  MIDDLE,
  OUTSIDE,
  STEP,
  WIDEST,
  auraOf,
  glowOf,
  widthOf,
} from './waking-circles';
import { LONGEST_NAME, WakingService } from './waking.service';

/** The line is made of this many short pieces. The circle is closed once all of them are there. */
const PIECES = 90;
const PIECE_ANGLE = (2 * Math.PI) / PIECES;
/** How far from the line a finger may be, in pixels. The first is easy, and each next one is finer. */
const FIRST_REACH = 34;
const REACH_STEP = 2;
/** A jump over more pieces than this means that the finger left the line and came back. */
const LONGEST_JUMP = 12;
/** How long it takes when the player lets the hand do it by itself. */
const BY_ITSELF_MS = 3_000;

/** How wide the glow of the line is while it is drawn, next to the line itself. Together these fade out softly. */
const LINE_GLOWS = [10, 8.6, 7.4, 6.3, 5.3, 4.4, 3.6, 2.9, 2.3];
/** How many sparks each piece of the line throws. */
const SPARKS = 3;
/** A number from 0 up to 1 that looks random, but is always the same for the same spark. */
const scatter = (seed: number): number => {
  const long = Math.sin(seed * 12.9898 + 4.1) * 43_758.5453;
  return long - Math.floor(long);
};

/** Where a point is, seen from the middle of the circle. */
interface Spot {
  /** Which piece of the line is in this direction. */
  piece: number;
  /** How far from the line it is, in pixels. */
  off: number;
}

/**
 * The player draws a circle of the Waking by following the line with a finger or the mouse. Lifting
 * the finger or slipping costs nothing: the line stays, and they go on where it ends.
 */
@Component({
  selector: 'app-circle-drawing',
  styles: `
    dialog {
      box-sizing: border-box;
      width: 100vw;
      max-width: none;
      height: 100dvh;
      max-height: none;
      margin: 0;
      padding: 1rem 1.25rem calc(1rem + env(safe-area-inset-bottom));
      border: none;
      background: radial-gradient(circle at 50% 45%, #223f5c, var(--background) 65%);
      color: var(--text);
      overflow-y: auto;
    }
    .inside {
      display: grid;
      gap: 0.75rem;
      align-content: center;
      justify-items: center;
      max-width: 34rem;
      min-height: 100%;
      margin: 0 auto;
      text-align: center;
    }
    h2,
    p {
      margin: 0;
    }
    .quote,
    .sign {
      font-family: var(--story-font);
      font-size: 1.1875rem;
      line-height: 1.5;
    }
    .quote {
      font-style: italic;
    }
    svg {
      display: block;
      width: min(100%, 26rem, 58dvh);
      height: auto;
      /* The older circles go on outside the picture, so give it a round edge. */
      border-radius: 50%;
      fill: none;
      stroke-linecap: round;
      cursor: crosshair;
      /* Otherwise a phone would scroll instead of draw. */
      touch-action: none;
      user-select: none;
      -webkit-user-select: none;
    }
    /* All the circles fit in by then, and the glow and the sparks may go past the edge. */
    svg.closed {
      overflow: visible;
    }
    .before {
      stroke: var(--accent);
      opacity: 0.45;
      transition: opacity 1.4s;
    }
    .closed .before {
      opacity: 0.85;
    }
    .guide {
      stroke: var(--bonus);
      stroke-dasharray: 1 4;
      opacity: 0.8;
    }
    .aura {
      fill: url(#drawing-aura);
      animation: dawn 1.4s ease-out;
    }
    @keyframes dawn {
      from {
        opacity: 0;
      }
    }
    .line,
    .shine {
      stroke: var(--accent);
    }
    /* Wide, faint lines under it. A blur would be much more work for the browser with every new piece. */
    .glow {
      stroke: var(--accent);
      opacity: 0.05;
      animation: smoulder 1.6s ease-in-out infinite alternate;
    }
    /* After that it only glows as much as the other finished circles. */
    .closed .glow {
      opacity: 0;
      animation: settle 1.4s ease-out;
    }
    @keyframes settle {
      from {
        opacity: 0.11;
      }
    }
    @keyframes smoulder {
      to {
        opacity: 0.09;
      }
    }
    /* Each piece of the line throws its sparks once, when it appears, and again when the circle closes. */
    .spark {
      stroke: none;
      fill: #fff0c2;
      opacity: 0;
      pointer-events: none;
      animation: fly 0.9s ease-out;
    }
    .spark:nth-of-type(even) {
      fill: #ffc95e;
    }
    .closed .spark {
      animation: burst 1.5s ease-out;
    }
    @keyframes fly {
      0% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translate(var(--x), var(--y));
      }
    }
    @keyframes burst {
      0% {
        opacity: 1;
      }
      100% {
        opacity: 0;
        transform: translate(calc(1.6 * var(--x)), calc(1.6 * var(--y)));
      }
    }
    .tip {
      stroke: none;
      fill: #fff6d5;
      filter: drop-shadow(0 0 3px var(--accent));
    }
    /* All five burn before the player can draw their circle. */
    .lamp {
      stroke: var(--accent);
      stroke-width: 1.5;
      fill: var(--surface);
      filter: drop-shadow(0 0 4px var(--accent));
    }
    .glass {
      stroke: none;
      fill: #fff6d5;
    }
    .closed .line {
      animation: close 1.4s ease-out;
    }
    @keyframes close {
      0% {
        stroke: #fff6d5;
        filter: drop-shadow(0 0 0 var(--accent));
      }
      30% {
        stroke: #fff6d5;
        filter: drop-shadow(0 0 10px var(--accent));
      }
    }
    progress {
      width: min(100%, 16rem);
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: center;
    }
    label {
      display: grid;
      gap: 0.375rem;
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--edge);
      border-radius: var(--radius);
      background: var(--raised);
      color: inherit;
      font: inherit;
      font-size: 1.125rem;
      text-align: center;
    }
    @media (prefers-reduced-motion: reduce) {
      .closed .line,
      .aura,
      .glow {
        animation: none;
      }
      .spark {
        display: none;
      }
    }
  `,
  template: `
    <dialog #dialog aria-label="Draw the circle" (close)="waking.drawing.set(false)">
      @if (circle(); as circle) {
        <div class="inside">
          <h2>{{ circle.name }}</h2>
          @if (!closed()) {
            <p class="quote">“{{ circle.page }}”</p>
          }
          <svg
            #ground
            [attr.viewBox]="box()"
            [class.closed]="closed()"
            aria-hidden="true"
            (pointerdown)="press($event)"
            (pointermove)="move($event)"
            (pointerup)="lift()"
            (pointercancel)="lift()"
          >
            <defs>
              <radialGradient id="drawing-aura">
                <stop offset="0.84" stop-color="#f4bd58" stop-opacity="0" />
                <stop offset="0.855" stop-color="#f4bd58" stop-opacity="0.75" />
                <stop offset="0.91" stop-color="#f4bd58" stop-opacity="0.28" />
                <stop offset="1" stop-color="#f4bd58" stop-opacity="0" />
              </radialGradient>
            </defs>
            @if (closed()) {
              <circle
                class="aura"
                [attr.cx]="middle"
                [attr.cy]="middle"
                [attr.r]="auraRadius()"
                [attr.opacity]="aura()"
              />
            }
            @for (ring of finished(); track ring.radius) {
              @for (wider of glows; track wider) {
                <circle
                  class="shine"
                  [attr.cx]="middle"
                  [attr.cy]="middle"
                  [attr.r]="ring.radius"
                  [attr.stroke-width]="ring.width + wider"
                  [attr.opacity]="shine()"
                />
              }
            }
            @for (ring of before(); track ring.radius) {
              <circle
                class="before"
                [attr.cx]="middle"
                [attr.cy]="middle"
                [attr.r]="ring.radius"
                [attr.stroke-width]="ring.width"
              />
            }
            <circle
              class="guide"
              [attr.cx]="middle"
              [attr.cy]="middle"
              [attr.r]="radius()"
              [attr.stroke-width]="width()"
            />
            @for (wide of lineGlows; track wide) {
              <path class="glow" [attr.d]="line()" [attr.stroke-width]="width() * wide" />
            }
            <path class="line" [attr.d]="line()" [attr.stroke-width]="width() * 1.4" />
            @if (isTenth()) {
              @for (lamp of lamps; track $index) {
                <g class="lamp" [attr.transform]="'translate(' + lamp.x + ' ' + lamp.y + ')'">
                  <path [attr.d]="lampShape" />
                  <path class="glass" [attr.d]="lampGlass" />
                </g>
              }
            }
            @for (spark of sparks(); track spark.id) {
              <circle
                class="spark"
                [attr.cx]="spark.at.x"
                [attr.cy]="spark.at.y"
                [attr.r]="spark.size"
                [style.--x]="spark.x"
                [style.--y]="spark.y"
              />
            }
            @if (tip(); as at) {
              <circle class="tip" [attr.cx]="at.x" [attr.cy]="at.y" [attr.r]="width() * 1.3" />
            }
          </svg>
          @if (closed()) {
            <p class="sign" role="status">{{ circle.sign }}</p>
            <p class="bonus">
              {{ circle.rewardText }}{{ isTenth() ? '' : ', kept through every rewrite' }}
            </p>
            @if (asksName()) {
              <label>
                The name in the middle
                <input
                  #name
                  autocomplete="off"
                  [maxLength]="longestName"
                  [value]="waking.name()"
                  (input)="waking.name.set(name.value)"
                />
              </label>
            }
            <button type="button" class="special" (click)="waking.drawing.set(false)">
              Step out of the circle
            </button>
          } @else {
            <progress aria-label="How much is drawn" [value]="count()" [max]="pieces"></progress>
            <p class="hint" [class.risky]="isShort()" role="status">{{ hint() }}</p>
            <div class="buttons">
              <button type="button" (click)="waking.drawing.set(false)">Not now</button>
              <button type="button" [disabled]="byItself() || isShort()" (click)="drawByItself()">
                Let your hand do it
              </button>
            </div>
          }
        </div>
      }
    </dialog>
  `,
})
export class CircleDrawing {
  protected readonly waking = inject(WakingService);
  private readonly game = inject(GameService);
  private readonly view = inject(ViewState);
  private readonly divinity = inject(DivinityService);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly ground = viewChild<ElementRef<SVGSVGElement>>('ground');

  protected readonly middle = MIDDLE;
  protected readonly pieces = PIECES;
  protected readonly lineGlows = LINE_GLOWS;
  protected readonly glows = GLOWS;
  protected readonly lamps = LAMPS_AT;
  protected readonly lampShape = LAMP_SHAPE;
  protected readonly lampGlass = LAMP_GLASS;
  protected readonly longestName = LONGEST_NAME;

  /** Which circle this is, counted from 0 and from the outside in. It stays the same after the circle is closed. The tenth goes round the first one. */
  private readonly index = signal(0);
  protected readonly circle = signal<Circle | null>(null);
  /** The pieces of the line that are there. */
  private readonly drawn = signal<ReadonlySet<number>>(new Set());
  protected readonly count = computed(() => this.drawn().size);
  protected readonly closed = signal(false);
  protected readonly byItself = signal(false);
  /** Where the finger was last, or null while it isn't on the line. */
  private readonly last = signal<number | null>(null);
  private readonly slipped = signal(false);
  /** Whether the line is there, but the player can't pay for the circle any more. */
  protected readonly isShort = signal(false);
  private timer: ReturnType<typeof setInterval> | undefined;

  protected readonly radius = computed(() => WIDEST - STEP * this.index());
  protected readonly width = computed(
    () => widthOf(this.index()) * (this.radius() / WIDEST) ** 0.5,
  );
  /** The part of the picture that shows. It comes closer for the smaller circles, and shows all of them at the end. */
  private readonly half = computed(() => {
    const widest = Math.max(WIDEST, this.radius());
    // The lamps of the tenth circle need some room outside it.
    if (this.closed()) return widest * (this.isTenth() ? 1.16 : 1.08);
    return this.radius() * 1.22;
  });
  protected readonly box = computed(() => {
    const start = MIDDLE - this.half();
    return `${start} ${start} ${2 * this.half()} ${2 * this.half()}`;
  });
  protected readonly before = computed(() =>
    CIRCLES.slice(0, this.index() === OUTSIDE ? CIRCLES.length : this.index()).map((_, each) => ({
      radius: WIDEST - STEP * each,
      width: widthOf(each),
    })),
  );
  /** All the finished circles, with this one once it's closed. They glow more the more there are. */
  protected readonly finished = computed(() =>
    this.closed()
      ? [...this.before(), { radius: this.radius(), width: this.width() }]
      : this.before(),
  );
  protected readonly shine = computed(() => glowOf(this.finished().length));
  protected readonly aura = computed(() => auraOf(this.finished().length));
  protected readonly auraRadius = computed(() => AURA * Math.max(WIDEST, this.radius()));
  protected readonly line = computed(() => {
    const radius = this.radius();
    const at = (piece: number) => {
      const { x, y } = this.pointAt(piece);
      return `${x.toFixed(2)} ${y.toFixed(2)}`;
    };
    return [...this.drawn()]
      .map((piece) => `M${at(piece)}A${radius} ${radius} 0 0 1 ${at(piece + 1)}`)
      .join('');
  });
  /** The sparks of all pieces that are there. Each one flies once and can't be seen after that. */
  protected readonly sparks = computed(() => {
    if (this.view.effects() === 'off') return [];
    // The picture comes closer for the smaller circles, so their sparks are smaller too.
    const scale = this.radius() / WIDEST;
    return [...this.drawn()].flatMap((piece) =>
      Array.from({ length: SPARKS }, (_, each) => {
        const id = piece * SPARKS + each;
        const angle = 2 * Math.PI * scatter(id);
        const far = scale * (5 + 13 * scatter(id + 0.5));
        return {
          id,
          at: this.pointAt(piece + each / SPARKS),
          size: scale * (0.5 + 0.7 * scatter(id + 0.25)),
          x: `${(far * Math.cos(angle)).toFixed(2)}px`,
          // They rise a little, like those of a fire.
          y: `${(far * Math.sin(angle) - 4 * scale).toFixed(2)}px`,
        };
      }),
    );
  });
  protected readonly tip = computed(() => {
    const last = this.last();
    return last === null || this.closed() ? null : this.pointAt(last + 0.5);
  });
  protected readonly isTenth = computed(() => this.index() === OUTSIDE);
  /**
   * Where on the line somebody is drawing, counted from the player. Only the tenth circle has more than
   * one: all the gods draw it together, and each does a part of it.
   */
  private readonly starts = computed(() => {
    const gods = this.divinity.gods().length;
    const hands = this.isTenth() ? gods + (this.divinity.isFull() ? 0 : 1) : 1;
    return Array.from({ length: hands }, (_, hand) => Math.round((hand * PIECES) / hands));
  });
  protected readonly asksName = computed(() => this.index() === CIRCLES.length - 1);
  protected readonly hint = computed(() => {
    if (this.isShort()) {
      return 'Something else has used up what this circle needs, so it doesn’t close. You haven’t lost anything. Come back once you have enough again.';
    }
    if (this.slipped()) return 'You slipped. The line is still there, so carry on where it ends.';
    if (this.isTenth() && this.count() < PIECES * 0.75) {
      return 'Trace the dotted line. All your gods are drawing with you, each from their own lamp.';
    }
    if (this.count() === 0) return 'Trace the dotted line, all the way round.';
    return this.count() > PIECES * 0.75 ? 'Nearly there.' : 'Keep going. You can stop and rest.';
  });

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.waking.drawing()) {
        // Closing the circle changes what start() reads, and that must not start it again.
        untracked(() => this.start());
        // The tests run without a real browser, which has no dialogs.
        if (!dialog.open) dialog.showModal?.();
      } else {
        clearInterval(this.timer);
        if (dialog.open) dialog.close();
      }
    });
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  private start(): void {
    const circle = this.game.toDraw();
    this.index.set(circle === TENTH_CIRCLE ? OUTSIDE : this.waking.drawn());
    this.circle.set(circle);
    this.drawn.set(new Set());
    this.closed.set(false);
    this.byItself.set(false);
    this.last.set(null);
    this.slipped.set(false);
    this.isShort.set(false);
  }

  protected press(event: PointerEvent): void {
    // Follow this finger, also when it leaves the picture.
    this.ground()?.nativeElement.setPointerCapture?.(event.pointerId);
    const spot = this.spotAt(event);
    if (spot && spot.off <= this.reach()) this.draw(spot.piece, spot.piece);
  }

  protected move(event: PointerEvent): void {
    // A mouse also moves without its button down.
    if (event.buttons === 0 || this.closed()) return;
    const spot = this.spotAt(event);
    if (!spot) return;
    if (spot.off > this.reach()) {
      if (this.last() !== null) this.slipped.set(true);
      this.last.set(null);
      return;
    }
    const last = this.last();
    // The shortest way round from the last piece to this one, forwards or backwards.
    const jump = last === null ? 0 : ((spot.piece - last + PIECES * 1.5) % PIECES) - PIECES / 2;
    this.draw(spot.piece - (Math.abs(jump) > LONGEST_JUMP ? 0 : jump), spot.piece);
  }

  protected lift(): void {
    this.last.set(null);
  }

  /** For whoever can't or would rather not trace it, such as someone who uses the keyboard. */
  protected drawByItself(): void {
    this.byItself.set(true);
    clearInterval(this.timer);
    let piece = 0;
    this.timer = setInterval(() => {
      this.draw(piece, piece);
      piece++;
      if (this.closed()) clearInterval(this.timer);
    }, BY_ITSELF_MS / PIECES);
  }

  /** Draws all pieces from one to another, and closes the circle with the last one. */
  private draw(from: number, to: number): void {
    if (this.closed() || this.isShort()) return;
    const drawn = new Set(this.drawn());
    const way = Math.sign(to - from) || 1;
    for (let piece = from; piece !== to + way; piece += way) {
      for (const start of this.starts()) drawn.add((piece + start + PIECES) % PIECES);
    }
    this.drawn.set(drawn);
    this.last.set((to + PIECES) % PIECES);
    this.slipped.set(false);
    if (drawn.size < PIECES) return;

    // The player's tasks go on while they draw, and can use up what the circle costs.
    if (!this.game.drawCircle()) {
      clearInterval(this.timer);
      this.byItself.set(false);
      this.isShort.set(true);
      return;
    }
    this.closed.set(true);
    if (this.view.effects() === 'on') navigator.vibrate?.(60);
  }

  private reach(): number {
    return FIRST_REACH - REACH_STEP * this.index();
  }

  private pointAt(piece: number): { x: number; y: number } {
    const angle = piece * PIECE_ANGLE - Math.PI / 2; // the first piece starts at the top
    return {
      x: MIDDLE + this.radius() * Math.cos(angle),
      y: MIDDLE + this.radius() * Math.sin(angle),
    };
  }

  private spotAt({ clientX, clientY }: PointerEvent): Spot | null {
    const ground = this.ground()?.nativeElement;
    if (!ground) return null;
    const { left, top, width, height } = ground.getBoundingClientRect();
    const x = clientX - left - width / 2;
    const y = clientY - top - height / 2;
    const line = (this.radius() / this.half()) * (width / 2);
    const turn = (Math.atan2(y, x) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
    return {
      piece: Math.floor(turn / PIECE_ANGLE) % PIECES,
      off: Math.abs(Math.hypot(x, y) - line),
    };
  }
}

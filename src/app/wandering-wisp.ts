import { Component, DestroyRef, afterRenderEffect, inject, signal, untracked } from '@angular/core';
import { GameService } from './game.service';
import { MomentService } from './moment.service';
import { SoundService } from './sound.service';
import { ViewState } from './view-state';
import { Spot, WISP_SIZE, findSpot, isClear, isOnScreen } from './wisp-spot';
import { WispService } from './wisp.service';

/** How long the player sees what a wisp brought. */
const GIFT_MS = 3_000;

/** What a wisp must never cover: the bars of the page and the card of the tutorial. */
const BARS = 'header, .top-bar, nav, footer, app-tutorial section, app-tips section';
/** What it only covers if there is no other room. Cards are so big that most of one stays free. */
const CONTROLS = ':is(button, a, input, select, summary):not(app-wandering-wisp *)';

const boxesOf = (selector: string) =>
  [...document.querySelectorAll(selector)].map((element) => element.getBoundingClientRect());

/** A light that floats over the page now and then. A tap catches it, and it brings something. */
@Component({
  selector: 'app-wandering-wisp',
  styles: `
    button {
      position: fixed;
      z-index: 2;
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      padding: 0;
      border: none;
      border-radius: 50%;
      box-shadow: none;
      background: radial-gradient(circle, #fffbe6 0 12%, #ffd77a 26%, #5fb8ff80 48%, #5fb8ff00 70%);
      font-weight: 700;
      animation: drift 6s ease-in-out infinite alternate;
    }
    button:active:enabled {
      background: radial-gradient(circle, #ffffff 0 20%, #ffd77a 40%, #5fb8ff00 70%);
    }
    .count {
      position: absolute;
      top: 0;
      right: 0;
      min-width: 1.25rem;
      border-radius: 999px;
      background: var(--accent);
      color: var(--on-accent);
      font-size: 0.75rem;
      line-height: 1.25rem;
    }
    p {
      position: fixed;
      z-index: 2;
      max-width: 50vw;
      margin: 0;
      pointer-events: none;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--accent);
      border-radius: 6px;
      background: var(--surface);
      font-variant-numeric: tabular-nums;
    }
    p:empty {
      display: none;
    }
    @keyframes drift {
      0% {
        transform: translate(0, 0) scale(0.92);
      }
      50% {
        transform: translate(-10px, -14px) scale(1.06);
      }
      100% {
        transform: translate(2px, -24px) scale(0.96);
      }
    }
    /* It holds still while a tip points at it. */
    button[data-tour-now] {
      border-radius: 50%;
      animation: none;
    }
    /* Some people get dizzy from movement and tell their device so. */
    @media (prefers-reduced-motion: reduce) {
      button {
        animation: none;
      }
    }
  `,
  template: `
    <!-- On the side of the wisp where there is more room. -->
    @let from = giftSpot();
    <p
      role="status"
      [style.top.px]="from.y"
      [style.left.px]="from.isLeft ? from.x : null"
      [style.right.px]="from.isLeft ? null : from.x"
      [textContent]="gift()"
    ></p>
    @if (wisps.waiting(); as waiting) {
      <button
        type="button"
        data-tour="wandering-wisp"
        [style.left.px]="spot().x"
        [style.top.px]="spot().y"
        [attr.aria-label]="'Catch a wandering wisp. Waiting: ' + waiting"
        (click)="catch()"
      >
        @if (waiting > 1) {
          <span class="count">{{ waiting }}</span>
        }
      </button>
    }
  `,
})
export class WanderingWisp {
  private readonly game = inject(GameService);
  protected readonly wisps = inject(WispService);
  /** What the last wisp brought. Empty again after a few seconds. */
  protected readonly gift = signal('');
  /** Where the wisp is. It is somewhere else each time. */
  protected readonly spot = signal<Spot>({ x: 0, y: 0 });
  /** Where to say what the last one brought: beside it, on the left or the right. */
  protected readonly giftSpot = signal({ x: 0, y: 0, isLeft: true });
  private readonly view = inject(ViewState);
  private readonly moments = inject(MomentService);
  private readonly sounds = inject(SoundService);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const place = () => this.place(false);
    window.addEventListener('resize', place);
    inject(DestroyRef).onDestroy(() => {
      clearTimeout(this.timer);
      window.removeEventListener('resize', place);
    });
    // Unlike a plain effect, this one runs when the page has been drawn, so it can measure things.
    let last = 0;
    afterRenderEffect(() => {
      const waiting = this.wisps.waiting();
      // These put other buttons on the page.
      this.view.activeTab();
      this.moments.waiting();
      const isNew = waiting > 0 && (last === 0 || waiting < last);
      last = waiting;
      if (waiting > 0) untracked(() => this.place(isNew));
    });
  }

  /** Finds a place for a new wisp. One that is there already only moves if it is in the way. */
  private place(isNew: boolean): void {
    const { innerWidth: width, innerHeight: height } = window;
    const bars = boxesOf(BARS);
    const small = boxesOf(`${CONTROLS}:not(.card)`);
    const isFine =
      isOnScreen(this.spot(), width, height) && isClear(this.spot(), [...bars, ...small]);
    if (!isNew && isFine) return;
    this.spot.set(findSpot(width, height, [bars, small, boxesOf(`${CONTROLS}.card`)]));
  }

  protected catch(): void {
    const { x, y } = this.spot();
    const isLeft = x < window.innerWidth / 2;
    this.giftSpot.set({ x: isLeft ? x + WISP_SIZE : window.innerWidth - x, y, isLeft });
    this.gift.set(this.game.catchWisp() ?? '');
    this.sounds.play('wisp');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.gift.set(''), GIFT_MS);
  }
}

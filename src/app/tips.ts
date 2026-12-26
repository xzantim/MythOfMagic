import { Component, DestroyRef, ElementRef, inject } from '@angular/core';
import { TipService } from './tip.service';
import { addRing, findTarget, removeRing } from './tour-target';

/** How often to look where the target is. It can move, or only appear once a screen has opened. */
const LOOK_MS = 200;
/** The room between the bubble and what it points at, for the arrow. */
const GAP = 14;
/** The least room between the bubble and the edge of the screen. */
const EDGE = 8;
/** How much of something big may be out of sight, to keep the bubble beside it. */
const SPARE = 40;

type Side = 'above' | 'below' | 'right';

/** A bubble with an arrow, next to what it explains. It moves along when the page scrolls. */
@Component({
  selector: 'app-tips',
  styles: `
    section {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 3;
      box-sizing: border-box;
      display: grid;
      gap: 0.375rem;
      width: min(21rem, calc(100vw - 1rem));
      padding: 0.625rem 0.875rem 0.75rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: var(--raised);
      box-shadow:
        inset 0 1px 0 #ffffff26,
        0 8px 28px #000000cc;
      font-size: 0.9375rem;
      line-height: 1.4;
      /* Until it knows where it belongs. */
      visibility: hidden;
    }
    .placed {
      visibility: visible;
      animation: appear 0.2s ease-out;
    }
    /* Half of a small square that is turned on its corner. */
    .arrow {
      position: absolute;
      left: var(--arrow);
      width: 0.875rem;
      height: 0.875rem;
      margin-left: -0.4375rem;
      border: solid var(--accent);
      border-width: 1px 0 0 1px;
      background: var(--raised);
    }
    .below .arrow {
      top: -0.5rem;
      rotate: 45deg;
    }
    .above .arrow {
      bottom: -0.5rem;
      rotate: 225deg;
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    .right .arrow {
      top: var(--arrow);
      left: -0.5rem;
      margin: -0.4375rem 0 0;
      rotate: -45deg;
    }
    h2,
    p {
      margin: 0;
    }
    h2 {
      font-size: 1.125rem;
    }
    [aria-live] {
      display: grid;
      gap: 0.375rem;
    }
    .buttons {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      justify-content: space-between;
      margin-top: 0.25rem;
    }
    .stop {
      padding-inline: 0;
      border: none;
      background: none;
      box-shadow: none;
      color: var(--muted);
      font-size: 0.8125rem;
    }
    @media (prefers-reduced-motion: reduce) {
      .placed {
        animation: none;
      }
    }
  `,
  template: `
    @for (tip of tips.tip() ? [tips.tip()!] : []; track tip.id) {
      <section aria-label="Tip">
        <span class="arrow" aria-hidden="true"></span>
        <div aria-live="polite">
          <h2>{{ tip.title }}</h2>
          @for (paragraph of tips.text(); track $index) {
            <p>{{ paragraph }}</p>
          }
        </div>
        <div class="buttons">
          <button type="button" class="stop" (click)="tips.stop()">
            {{ tips.isBasic() ? 'No more of these tips' : 'No more tips here' }}
          </button>
          <button type="button" class="special" (click)="tips.next()">Got it</button>
        </div>
      </section>
    }
  `,
})
export class Tips {
  protected readonly tips = inject(TipService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private target: Element | null = null;
  /** The bubble that has its place, and the side of its target that it's on. */
  private placed: { bubble: HTMLElement; side: Side; beside: Element } | null = null;

  constructor() {
    const look = () => this.look();
    const timer = setInterval(look, LOOK_MS);
    // Scrolling doesn't bubble up, but with `capture` the document hears it from every part.
    document.addEventListener('scroll', look, { capture: true, passive: true });
    window.addEventListener('resize', look);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      document.removeEventListener('scroll', look, { capture: true });
      window.removeEventListener('resize', look);
      removeRing(this.target);
    });
  }

  /** Puts the ring around the target, and the bubble next to it. */
  private look(): void {
    const bubble = this.host.querySelector<HTMLElement>('section');
    const name = this.tips.target();
    const target = name && bubble ? findTarget(name) : null;
    if (target !== this.target) {
      removeRing(this.target);
      addRing(target);
      this.target = target;
      this.placed = null;
    }
    // Without its target, such as while a screen is still loading, a tip makes no sense.
    if (!bubble || !target) {
      bubble?.classList.remove('placed');
      this.placed = null;
      return;
    }
    const beside = this.tips.tip()?.beside;
    this.place(bubble, target, (beside && findTarget(beside)) || target);
  }

  private place(bubble: HTMLElement, target: Element, beside: Element): void {
    const spot = target.getBoundingClientRect();
    const isNew = this.placed?.bubble !== bubble;
    if (isNew) beside = this.fits(bubble, beside) ? beside : target;
    else beside = this.placed!.beside;
    const around = beside.getBoundingClientRect();
    if (isNew) {
      const side = this.sideFor(bubble, target, around);
      this.placed = { bubble, side, beside };
      bubble.classList.remove('above', 'below', 'right');
      bubble.classList.add('placed', side);
      const height = bubble.offsetHeight + GAP + EDGE;
      this.scrollTo(
        side === 'above' ? around.top - height : around.top - EDGE,
        side === 'below' ? around.bottom + height : around.bottom + EDGE,
        target,
      );
    }
    const { offsetWidth: width, offsetHeight: height } = bubble;
    const within = (least: number, value: number, most: number) =>
      Math.max(least, Math.min(most, value));
    const middle = spot.left + spot.width / 2;
    const centre = spot.top + spot.height / 2;
    let x = within(EDGE, middle - width / 2, window.innerWidth - width - EDGE);
    const { side } = this.placed!;
    let y = side === 'below' ? around.bottom + GAP : around.top - height - GAP;
    let arrow = middle - x;
    if (side === 'right') {
      x = around.right + GAP;
      y = within(around.top, centre - height / 2, Math.max(around.top, around.bottom - height));
      arrow = centre - y;
    }
    bubble.style.translate = `${Math.round(x)}px ${Math.round(y)}px`;
    bubble.style.setProperty('--arrow', `${Math.round(arrow)}px`);
  }

  /**
   * Whether there's room for the bubble and this next to each other. It may be a little too much,
   * because then only the edge is out of sight.
   */
  private fits(bubble: HTMLElement, beside: Element): boolean {
    const { top, bottom } = this.view(beside);
    const isNarrow =
      beside.getBoundingClientRect().right + bubble.offsetWidth + GAP + EDGE > window.innerWidth;
    const height =
      beside.getBoundingClientRect().height + (isNarrow ? bubble.offsetHeight + GAP : 0);
    return height <= bottom - top + SPARE;
  }

  /** Where the bubble fits best. Beside something big is best of all, but phones are too narrow. */
  private sideFor(bubble: HTMLElement, target: Element, around: DOMRect): Side {
    const { top, bottom } = this.view(target);
    const height = bubble.offsetHeight + GAP;
    const isBig = around.height >= bubble.offsetHeight / 2;
    if (isBig && around.right + GAP + bubble.offsetWidth + EDGE <= window.innerWidth) {
      return 'right';
    }
    const fitsBelow = around.bottom + height <= bottom;
    return !fitsBelow && around.top - height >= top ? 'above' : 'below';
  }

  /** The part of the screen where the player can see something: between the bars, and in its scroller. */
  private view(target: Element): { top: number; bottom: number } {
    const bar = document.querySelector('.top-bar')?.getBoundingClientRect();
    // On a phone, the tabs are at the bottom of the screen.
    const tabs = document.querySelector('.top-bar nav')?.getBoundingClientRect().top ?? 0;
    const scroller = scrollerOf(target)?.getBoundingClientRect();
    return {
      top: Math.max(0, bar?.bottom ?? 0, scroller?.top ?? 0),
      bottom: Math.min(
        window.innerHeight,
        scroller?.bottom ?? window.innerHeight,
        tabs > window.innerHeight / 2 ? tabs : window.innerHeight,
      ),
    };
  }

  /** Scrolls until the player can see everything between two heights, or at least the lower end. */
  private scrollTo(from: number, to: number, target: Element): void {
    const { top, bottom } = this.view(target);
    const by = to > bottom ? to - bottom : from < top ? from - top : 0;
    if (by === 0) return;
    const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    // The tests have no real screen to scroll.
    (scrollerOf(target) ?? document.scrollingElement)?.scrollBy?.({
      top: by,
      behavior: calm ? 'auto' : 'smooth',
    });
  }
}

/** The part of the page that scrolls with this in it, or null if that's the whole page. */
function scrollerOf(target: Element): Element | null {
  let parent = target.parentElement;
  while (parent && parent !== document.body) {
    if (/auto|scroll/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
  return null;
}

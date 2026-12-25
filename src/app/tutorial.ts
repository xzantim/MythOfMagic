import { Component, DestroyRef, ElementRef, computed, inject } from '@angular/core';
import { TUTORIAL_TEXTS } from './tutorial-texts.data';
import { TutorialService } from './tutorial.service';
import { addRing, findTarget, removeRing } from './tour-target';
import { ViewState } from './view-state';

/** How often to look where the target is. It can move, or only appear once a tab has opened. */
const LOOK_MS = 200;

/** The card of the tutorial. It also puts a ring around what the card talks about. */
@Component({
  selector: 'app-tutorial',
  styles: `
    section {
      position: fixed;
      right: 1rem;
      bottom: 6.75rem;
      z-index: 3;
      box-sizing: border-box;
      display: grid;
      gap: 0.5rem;
      width: min(24rem, calc(100vw - 2rem));
      padding: 0.75rem 1rem 1rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: linear-gradient(#f4bd5814, transparent 6rem), var(--raised);
      box-shadow:
        inset 0 1px 0 #ffffff26,
        0 8px 32px #000000d9;
      line-height: 1.4;
    }
    h2,
    p {
      margin: 0;
    }
    h2 {
      font-size: 1.25rem;
    }
    [aria-live] {
      display: grid;
      gap: 0.375rem;
    }
    ul {
      display: grid;
      gap: 0.25rem;
      margin: 0;
      padding-left: 1.25rem;
    }
    .top,
    .buttons {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
    .top {
      color: var(--muted);
      font-size: 0.8125rem;
    }
    .top span {
      margin-right: auto;
    }
    .top button {
      padding-inline: 0.5rem;
      border: none;
      background: none;
      box-shadow: none;
    }
    .buttons button {
      flex: 1;
      padding-inline: 0.5rem;
      white-space: nowrap;
    }
    .now {
      color: var(--bonus);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
    }
    progress {
      width: 100%;
    }
    .small {
      width: auto;
      padding: 0;
      border: none;
    }
    .small button {
      border-color: var(--accent);
      background: var(--surface);
    }
    /* Above the tabs on a phone. */
    @media (max-width: 600px) {
      section {
        right: 0.5rem;
        bottom: calc(var(--tabs-height) + 0.5rem + env(safe-area-inset-bottom));
        width: calc(100vw - 1rem);
        padding: 0.25rem 0.75rem 0.75rem;
        font-size: 0.9375rem;
      }
      .small {
        width: auto;
        padding: 0;
      }
    }
  `,
  template: `
    @if (tutorial.isOffered()) {
      <section aria-label="Tutorial">
        <h2>Welcome to Myth of Magic</h2>
        <p>
          You’ve found an old book with a ritual in it, and you want to perform it. To get strong
          enough, you’ll gather materials, make magic, build, craft and explore old ruins.
        </p>
        <p>
          The tutorial shows you how everything works while you play. It has
          {{ tutorial.parts.length }} short parts, about 15 minutes in all, and you can take a break
          after each one.
        </p>
        <p>You can also skip it, and start it later from Settings.</p>
        <div class="buttons">
          <button type="button" (click)="tutorial.stop()">Skip</button>
          <button type="button" class="special" (click)="tutorial.start()">Show me around</button>
        </div>
      </section>
    } @else if (tutorial.isOn() && view.tutorialHidden()) {
      <section class="small" aria-label="Tutorial">
        <button type="button" (click)="view.tutorialHidden.set(false)">
          Tutorial: {{ tutorial.indexInPart() === 0 ? tutorial.part().name : text().title }}
        </button>
      </section>
    } @else if (tutorial.isOn()) {
      @let step = tutorial.step();
      @let advice = tutorial.advice();
      <section aria-label="Tutorial">
        <div class="top">
          <span>
            Part {{ tutorial.partIndex() + 1 }} of {{ tutorial.parts.length }}, step
            {{ tutorial.indexInPart() + 1 }} of {{ tutorial.part().steps.length }}
          </span>
          <button type="button" (click)="view.tutorialHidden.set(true)">Hide</button>
          <button type="button" (click)="tutorial.stop()">Skip all</button>
        </div>
        <div aria-live="polite">
          <h2>{{ text().title }}</h2>
          @for (paragraph of text().text; track paragraph) {
            <p>{{ paragraph }}</p>
          }
          @if (text().ideas; as ideas) {
            <ul>
              @for (idea of ideas; track idea) {
                <li>{{ idea }}</li>
              }
            </ul>
          }
        </div>
        @if (advice?.text) {
          <p class="now">{{ advice?.text }}</p>
        } @else if (tutorial.hasDone()) {
          <p class="now">You’ve done this already.</p>
        }
        @if (advice?.progress; as progress) {
          <progress
            aria-label="Progress of this step"
            [value]="progress.have"
            [max]="progress.need"
          ></progress>
        }
        <div class="buttons">
          @if (tutorial.index() > 0) {
            <button type="button" (click)="tutorial.back()">Back</button>
          }
          @if (step.isRest) {
            <button type="button" (click)="tutorial.takeBreak()">Take a break</button>
          }
          <button type="button" [class.special]="tutorial.isDone()" (click)="tutorial.next()">
            {{
              tutorial.index() === tutorial.count - 1
                ? 'Finish'
                : step.isRest
                  ? 'Carry on'
                  : tutorial.isDone()
                    ? 'Next'
                    : 'Skip this step'
            }}
          </button>
        </div>
      </section>
    }
  `,
})
export class Tutorial {
  protected readonly tutorial = inject(TutorialService);
  protected readonly view = inject(ViewState);
  protected readonly text = computed(() => TUTORIAL_TEXTS[this.tutorial.step().id]);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private target: Element | null = null;
  private wasShown = false;

  constructor() {
    const timer = setInterval(() => this.look(), LOOK_MS);
    inject(DestroyRef).onDestroy(() => {
      clearInterval(timer);
      this.mark(null);
    });
  }

  /** Finds what the card talks about, and makes room for the card. */
  private look(): void {
    const isShown = this.tutorial.isOffered() || this.tutorial.isOn();
    if (!isShown && !this.wasShown) return;
    // Once more after it has gone, to take away the ring and the room.
    this.wasShown = isShown;

    // The page uses this height to keep things out from under the card. See app.css.
    const height = this.host.querySelector('section')?.offsetHeight ?? 0;
    const room = height > 0 ? `${height + 16}px` : '0px';
    const { style } = document.documentElement;
    if (style.getPropertyValue('--tutorial-room') !== room) {
      style.setProperty('--tutorial-room', room);
    }

    const name =
      this.tutorial.isOn() && !this.view.tutorialHidden() && this.tutorial.advice()?.target;
    this.mark(name ? findTarget(name) : null);
  }

  /** Puts the ring around an element, and takes it off the last one. */
  private mark(target: Element | null): void {
    if (target === this.target) return;
    removeRing(this.target);
    addRing(target);
    this.target = target;
    // The bar at the top and the tabs are always in view.
    if (target?.closest('.top-bar')) return;
    // Only scrolls if the player can't see it. The tests have no real screen to scroll.
    target?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }
}

import { Component, computed, inject } from '@angular/core';
import { PrestigeService, countOf } from './prestige.service';
import { Price } from './price';
import { DECORATIONS, Decoration } from './valley.data';
import { VALLEY_DRAWINGS } from './valley-drawings';
import { ValleyService } from './valley.service';
import { ValleyView } from './valley-view';
import { WakingService } from './waking.service';

/** What the player can put in the picture of their valley, with the picture itself above it. */
@Component({
  imports: [Price, ValleyView],
  selector: 'app-valley-shop',
  styles: `
    :host {
      --sky: #b0694a;
      display: block;
    }
    .picture {
      max-width: var(--game-width);
      min-height: 6.25rem;
      margin-bottom: 0.75rem;
      box-sizing: border-box;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--well);
      overflow: hidden;
    }
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
    }
    svg,
    .sky {
      flex: none;
      box-sizing: border-box;
      width: 4.5rem;
      height: 3.75rem;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: linear-gradient(
        color-mix(in srgb, var(--sky) 18%, #080f1c),
        color-mix(in srgb, var(--sky) 58%, #14203c) 50%,
        color-mix(in srgb, var(--sky) 66%, #ffb76b)
      );
    }
    .meadow {
      background: color-mix(in srgb, var(--sky) 14%, #1a2f27);
    }
    .lights {
      fill: #ffe7ad;
    }
    .card:disabled:not(.active) :is(svg, .sky) {
      filter: saturate(0.65) brightness(0.88);
    }
    .state {
      margin-top: auto;
      color: var(--bonus);
    }
    .away .state {
      color: var(--muted);
    }
  `,
  template: `
    <div class="picture"><app-valley-view /></div>
    <p class="hint">
      You see this picture on the Buildings tab. What you put in it is permanent, and it doesn’t
      make you any stronger. You have {{ countOf(prestige.glyphs(), 'glyph') }} left.
    </p>
    <div class="cards">
      @for (each of decorations(); track each.id) {
        <button
          type="button"
          class="card"
          [class.active]="each.isShown"
          [class.away]="each.isOwned && !each.isShown"
          [disabled]="!each.isOwned && !prestige.canDecorate(each.decoration)"
          [attr.aria-pressed]="each.isOwned ? each.isShown : null"
          (click)="tap(each.decoration)"
        >
          <span class="card-top">
            @if (each.box) {
              <svg
                [class.meadow]="each.place === 'meadow'"
                [attr.viewBox]="each.box"
                aria-hidden="true"
              >
                @for (stroke of each.strokes; track $index) {
                  <path [attr.fill]="stroke[0]" [attr.d]="stroke[1]" />
                }
                <path class="lights" [attr.d]="each.light" />
              </svg>
            } @else {
              <span class="sky" [style.--sky]="each.decoration.sky"></span>
            }
            <span class="card-name">{{ each.name }}</span>
          </span>
          <span>{{ each.text }}</span>
          @if (each.isOwned) {
            <span class="state">
              {{
                each.isShown
                  ? 'In the picture. Tap to put it away.'
                  : 'Put away. Tap to put it back.'
              }}
            </span>
          } @else {
            @if (each.missing) {
              <span class="missing">Needs {{ each.decoration.pages }} pages in Linnet’s book</span>
            }
            <app-price [amount]="each.decoration.cost" [have]="prestige.glyphs()" one="glyph" />
          }
        </button>
      }
    </div>
  `,
})
export class ValleyShop {
  protected readonly countOf = countOf;
  protected readonly prestige = inject(PrestigeService);
  private readonly valley = inject(ValleyService);
  private readonly waking = inject(WakingService);

  protected readonly decorations = computed(() => {
    const owned = this.valley.owned();
    const shown = this.valley.shown();
    const written = this.prestige.tellingsDone().length;
    return (
      DECORATIONS
        // Nobody has heard of Linnet's book before the Waking.
        .filter(({ pages }) => !pages || this.waking.hasWoken())
        .map((decoration) => ({
          ...VALLEY_DRAWINGS[decoration.id],
          id: decoration.id,
          decoration,
          isOwned: owned.includes(decoration.id),
          isShown: shown.includes(decoration.id),
          missing: (decoration.pages ?? 0) > written,
        }))
    );
  });

  protected tap(decoration: Decoration): void {
    if (this.valley.owned().includes(decoration.id)) this.valley.toggle(decoration);
    else this.prestige.decorate(decoration, VALLEY_DRAWINGS[decoration.id].name);
  }
}

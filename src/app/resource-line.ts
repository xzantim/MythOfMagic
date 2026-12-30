import { Component, inject, input } from '@angular/core';
import { AmountPipe, formatRate } from './amount.pipe';
import { ExamineService } from './examine.service';
import { Resource } from './game.data';
import { GameService } from './game.service';
import { NEARLY_FULL } from './storage.data';
import { PictureComponent } from './picture';
import { TOOL_DRAWINGS } from './tool-drawings.data';

/** One line of the resource list: the name, how much there is, how much fits, and how much comes in. */
@Component({
  imports: [AmountPipe, PictureComponent],
  selector: 'app-resource-line',
  styles: `
    button {
      display: grid;
      /* The name is never narrower than its longest word, so it can't end up under the numbers. */
      grid-template-columns: 1.5rem minmax(min-content, 1fr) auto auto;
      gap: 0 0.375rem;
      align-items: center;
      width: 100%;
      min-height: 0;
      padding: 0.3125rem 0;
      border: none;
      background: none;
      box-shadow: none;
      font-size: 0.9375rem;
      text-align: left;
      font-variant-numeric: tabular-nums;
    }
    /* Room for a fingertip. */
    @media (pointer: coarse) {
      button {
        min-height: 44px;
      }
    }
    app-picture {
      grid-row: 1 / 3;
      width: 1.5rem;
      height: 1.5rem;
    }
    /* Without enough room, what fits goes on a line of its own. */
    .amount {
      text-align: right;
    }
    .cap,
    .rate {
      color: var(--muted);
      font-size: 0.8125rem;
      white-space: nowrap;
    }
    .rate {
      text-align: right;
    }
    /* Something takes a part of the mana. */
    .taker {
      display: inline-block;
      width: 0.875rem;
      height: 0.875rem;
      vertical-align: -0.125rem;
    }
    .rate.risky {
      color: var(--warning);
    }
    /* A thin line under the text that shows how full the store is. */
    progress {
      grid-column: 2 / -1;
      width: 100%;
      height: 4px;
      margin-top: 0.1875rem;
      color: var(--stone-light);
    }
    progress.full {
      color: var(--warning);
    }
  `,
  template: `
    @let rate = game.balance(resource().id);
    <button type="button" title="Examine" (click)="examine.show(resource())">
      <app-picture [of]="resource().id" />
      <span>{{ resource().name }}</span>
      @let have = game.amounts()[resource().id];
      @let cap = game.caps()[resource().id];
      @let full = have >= cap;
      <span class="amount">
        {{ floor(have) | amount }}
        @if (!resource().isKept) {
          <span class="cap">/ {{ cap | amount }}</span>
        }
      </span>
      <span class="rate" [class.risky]="full">
        @if (resource().id === 'mana' && game.toolDrain() > 0) {
          <app-picture class="taker" [of]="toolDrawing" title="Your tools take a part" />
        }
        {{ full ? 'Full' : rate === 0 ? '' : formatRate(rate) }}
      </span>
      @if (!resource().isKept) {
        <progress
          [class.full]="have >= cap * nearlyFull"
          [attr.aria-label]="'Storage for ' + resource().name"
          [value]="have"
          [max]="cap"
        ></progress>
      }
    </button>
  `,
})
export class ResourceLine {
  protected readonly game = inject(GameService);
  protected readonly examine = inject(ExamineService);
  readonly resource = input.required<Resource>();
  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
  protected readonly nearlyFull = NEARLY_FULL;
  protected readonly formatRate = formatRate;
  protected readonly toolDrawing = TOOL_DRAWINGS.wood;
}

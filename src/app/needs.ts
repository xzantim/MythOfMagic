import { Component, computed, input } from '@angular/core';
import { PictureId } from './pictures.data';
import { PictureComponent } from './picture';

/** One thing that a player must have reached, but doesn't pay with, such as a skill level. */
export interface Need {
  name: string;
  picture: PictureId;
  /** What stands before the number, such as "Level". */
  unit?: string;
  have: number;
  need: number;
  /** How to get there, for as long as the player isn't. */
  help?: string;
}

/**
 * Lists requirements, one per line, in the style of <app-cost>. Those that the player meets have a
 * tick. The others are marked, and show how far the player is: Level 12 / 15.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-needs',
  styles: `
    :host {
      display: grid;
      gap: 0.25rem;
      box-sizing: border-box;
      padding: 0.5rem 0.625rem;
      border-top: 1px solid var(--line);
      border-radius: 8px;
      background: #0a131c80;
      color: var(--text);
    }
    /* The same warm light as under a price that the player can pay. */
    :host(.ready) {
      border-top-color: #f4bd5880;
      background: linear-gradient(#f4bd5817, transparent), #0a131c99;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 14rem), 1fr));
      gap: 0.25rem 1.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: 1.125rem minmax(0, 1fr) auto;
      gap: 0.375rem;
      align-items: center;
      font-variant-numeric: tabular-nums;
    }
    li.wide {
      grid-column: 1 / -1;
    }
    app-picture {
      width: 1.125rem;
      height: 1.125rem;
    }
    .value {
      color: var(--bonus);
    }
    .short .value {
      color: var(--warning);
    }
    small {
      grid-column: 2 / -1;
      font-size: 0.8125rem;
    }
  `,
  template: `
    <span class="caption">Requirements</span>
    <ul>
      @for (each of needs(); track each.name) {
        @let isShort = each.have < each.need;
        <li [class.short]="isShort" [class.wide]="isShort && each.help">
          <app-picture [of]="each.picture" />
          <span>{{ each.name }}</span>
          <span class="value">
            {{ isShort ? '' : '✓ ' }}{{ each.unit }} {{ isShort ? each.have + ' / ' : ''
            }}{{ each.need }}
          </span>
          @if (isShort && each.help) {
            <small>{{ each.help }}</small>
          }
        </li>
      }
    </ul>
    <ng-content />
  `,
  host: { '[class.ready]': 'areMet()' },
})
export class Needs {
  /** Set by the parent's template: <app-needs [needs]="..." />. */
  readonly needs = input.required<Need[]>();
  protected readonly areMet = computed(() => this.needs().every(({ have, need }) => have >= need));
}

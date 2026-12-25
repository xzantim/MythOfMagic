import { Component, input } from '@angular/core';
import { QuietPainting } from './quiet-painting';
import type { QuietPlace } from './quiet-paintings.data';

/** Keeps room for a picture of what is still to come, and loads it. The words are beside it. */
@Component({
  imports: [QuietPainting],
  selector: 'app-quiet-place',
  styles: `
    :host {
      display: block;
      width: 100%;
      max-width: 34rem;
      margin-bottom: 1rem;
      border: 1px solid var(--edge);
      border-radius: 10px;
      background: #0b1420;
      box-shadow: var(--lift);
      aspect-ratio: 2;
      overflow: hidden;
    }
  `,
  template: `
    @defer (on immediate) {
      <app-quiet-painting [of]="of()" />
    }
  `,
})
export class QuietPlaceComponent {
  readonly of = input.required<QuietPlace>();
}

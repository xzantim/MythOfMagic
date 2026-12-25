import { Component, input } from '@angular/core';
import { Painting, PaintingComponent } from './painting';

/** Somebody's face in a small gold frame, beside their name. */
@Component({
  imports: [PaintingComponent],
  selector: 'app-portrait',
  styles: `
    :host {
      display: block;
      flex: none;
      box-sizing: border-box;
      width: 4rem;
      height: 4rem;
      border: 1px solid var(--accent-deep);
      border-radius: 12px;
      box-shadow:
        0 0 0 2px var(--well),
        0 0 0 3px #f4bd5859,
        0 4px 12px #00000073;
      overflow: hidden;
    }
  `,
  template: `<app-painting [of]="of()" />`,
})
export class Portrait {
  readonly of = input.required<Painting>();
}

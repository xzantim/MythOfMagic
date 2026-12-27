import { Component, input } from '@angular/core';
import { KEEPSAKE_BOX } from './keepsake-drawings.data';
import { Drawing, PictureComponent } from './picture';

/** The keepsake alone, as tall as its grid is. The parent's styles say how wide. */
@Component({
  imports: [PictureComponent],
  selector: 'app-keepsake-picture',
  styles: `
    :host {
      position: relative;
      display: block;
      flex: none;
      aspect-ratio: 1 / 2;
    }
    app-picture {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
    }
  `,
  template: `
    @for (drawing of of(); track $index) {
      <app-picture [box]="box" [of]="drawing" />
    }
  `,
})
export class KeepsakePicture {
  /** From the back to the front. */
  readonly of = input.required<Drawing[]>();
  protected readonly box = KEEPSAKE_BOX;
}

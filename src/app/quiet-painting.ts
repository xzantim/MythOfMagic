import { Component, computed, input } from '@angular/core';
import { PaintingComponent } from './painting';
import { QUIET_PAINTINGS, QuietPlace } from './quiet-paintings.data';

/**
 * A picture for a screen where nothing has happened yet. The drawings are a big file, so
 * quiet-place.ts only loads this component when it is needed.
 */
@Component({
  imports: [PaintingComponent],
  selector: 'app-quiet-painting',
  template: `<app-painting [of]="painting()" />`,
})
export class QuietPainting {
  readonly of = input.required<QuietPlace>();
  protected readonly painting = computed(() => QUIET_PAINTINGS[this.of()]());
}

import { Component, computed, input } from '@angular/core';
import { Tool } from './dig';
import { Drawing, PictureComponent } from './picture';

const TOOLS: Record<Tool, Drawing> = {
  pick: {
    tint: '#aab7c2',
    finish: 'metal',
    parts: [
      ['wood', 'M15.5 18.5l3-3L45 41q1.5 1.5-.5 3.5t-3.5.5z'],
      ['bark hair', 'M20 20.5l20 20M24 21.5l18 18'],
      ['dark', 'M2 36C1.5 16 16 1.5 36 2l1.5 4.5C22.5 8 12 14 6.5 37.5z'],
      ['tint', 'M2 36C1.5 16 16 1.5 36 2 19 5.5 7.5 15.5 2 36z'],
      ['iron', 'M11 15.5l4.5-4.5 7 7-4.5 4.5z'],
      ['light hair', 'M4 30Q8 13 30 4'],
    ],
  },
  trowel: {
    tint: '#aab7c2',
    finish: 'metal',
    parts: [
      ['wood', 'M29.5 14.5L40 4q2.5-2 4.5 0t0 4.5L33.5 19z'],
      ['bark hair', 'M32 15.5L42 5.5M33.5 17L44 7'],
      ['gold', 'M28 14.5l2.5-2.5 5.5 5.5-2.5 2.5z'],
      ['iron', 'M20 25l9-9 3 3-9 9z'],
      ['dark', 'M3.5 44.5L10 17.5Q22 22 30.5 38z'],
      ['tint', 'M3.5 44.5L10 17.5Q17 20 22.5 26z'],
      ['shine', 'M6 39l5-18.5 3 1.5z'],
    ],
  },
};

/** A drawing of a trowel or a pickaxe. Its point is at the bottom left, where it hits the ground. */
@Component({
  imports: [PictureComponent],
  selector: 'app-tool-icon',
  styles: `
    app-picture {
      width: 1.5rem;
      height: 1.5rem;
    }
  `,
  template: `<app-picture [of]="drawing()" />`,
})
export class ToolIcon {
  readonly tool = input.required<Tool>();
  protected readonly drawing = computed(() => TOOLS[this.tool()]);
}

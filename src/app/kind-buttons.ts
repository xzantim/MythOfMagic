import { Component, input, model } from '@angular/core';
import { FAMILIES, FamilyId } from './game.data';
import { PictureComponent } from './picture';

/**
 * The choice between plants, wood and metals as three small pictures, for a phone. There they go beside
 * the name of the skill, where <app-switch> would need a row of its own.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-kind-buttons',
  styles: `
    :host {
      display: flex;
      gap: 0.25rem;
    }
    button {
      display: grid;
      place-items: center;
      width: 44px;
      padding: 0;
      border-color: transparent;
      background: var(--well);
      box-shadow: none;
    }
    button.active {
      border-color: var(--accent);
      background: var(--chosen);
    }
    app-picture {
      width: 1.75rem;
      height: 1.75rem;
    }
  `,
  template: `
    @for (option of options(); track option.id) {
      <button
        type="button"
        [attr.data-tour]="'area.' + option.id"
        [class.active]="option.id === value()"
        [attr.aria-pressed]="option.id === value()"
        [attr.aria-label]="option.name"
        [title]="option.name"
        (click)="value.set(option.id)"
      >
        <app-picture [of]="option.id" />
      </button>
    }
  `,
  host: { role: 'group', 'aria-label': 'Kind of material' },
})
export class KindButtons {
  readonly options = input<{ id: FamilyId; name: string }[]>(FAMILIES);
  readonly value = model.required<FamilyId>();
}

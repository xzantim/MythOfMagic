import { Component, input, model } from '@angular/core';

/**
 * A row of buttons where one is chosen. T stands for whatever ids the parent uses, so the same
 * component can switch between families, buildings or areas.
 */
@Component({
  selector: 'app-switch',
  template: `
    <div class="switch" role="group" [attr.aria-label]="label()">
      @for (option of options(); track option.id) {
        <button
          type="button"
          [class.active]="option.id === value()"
          [attr.aria-pressed]="option.id === value()"
          (click)="value.set(option.id)"
        >
          {{ option.name }}
        </button>
      }
    </div>
  `,
})
export class Switch<T extends string> {
  readonly label = input.required<string>();
  readonly options = input.required<{ id: T; name: string }[]>();
  /** A model is an input that can also be changed here. The parent uses [(value)] to share it. */
  readonly value = model.required<T>();
}

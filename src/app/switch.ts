import { Component, booleanAttribute, input, model } from '@angular/core';

/**
 * A row of buttons where one is chosen. T stands for whatever ids the parent uses, so the same
 * component can switch between families, buildings or areas. With only one there's nothing to choose.
 */
@Component({
  selector: 'app-switch',
  template: `
    @if (options().length > 1) {
      <div class="switch" [class.areas]="areas()" role="group" [attr.aria-label]="label()">
        @for (option of options(); track option.id) {
          <button
            type="button"
            [attr.data-tour]="'area.' + option.id"
            [class.active]="option.id === value()"
            [attr.aria-pressed]="option.id === value()"
            (click)="value.set(option.id)"
          >
            @if (option.name.endsWith(news)) {
              {{ option.name.slice(0, -news.length) }}<span class="news">{{ news }}</span>
            } @else {
              {{ option.name }}
            }
          </button>
        }
      </div>
    }
  `,
})
export class Switch<T extends string> {
  readonly label = input.required<string>();
  readonly options = input.required<{ id: T; name: string }[]>();
  /** Whether these are the areas of a tab, which look different from a smaller choice. */
  readonly areas = input(false, { transform: booleanAttribute });
  /** What a name ends with if there is something new in it. */
  protected readonly news = ' •';
  /** A model is an input that can also be changed here. The parent uses [(value)] to share it. */
  readonly value = model.required<T>();
}

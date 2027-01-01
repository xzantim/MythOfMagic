import { Directive, ElementRef, computed, inject, input } from '@angular/core';
import { ViewState } from './view-state';

/** A part of a long page that the player can open and close. The game remembers which are open. */
@Directive({
  selector: 'details[appFold]',
  host: { '[open]': 'isOpen()', '(toggle)': 'remember()' },
})
export class Fold {
  private readonly view = inject(ViewState);
  private readonly element = inject<ElementRef<HTMLDetailsElement>>(ElementRef).nativeElement;
  /** A name of its own, such as 'settings.sound'. */
  readonly appFold = input.required<string>();
  protected readonly isOpen = computed(() => this.view.openFolds().includes(this.appFold()));

  protected remember(): void {
    if (this.element.open !== this.isOpen()) this.view.setFold(this.appFold(), this.element.open);
  }
}

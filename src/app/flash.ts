import { Directive, ElementRef, computed, effect, inject, input } from '@angular/core';
import { ResourceId } from './game.data';
import { AmountChange, FeedbackService, animate } from './feedback.service';

/**
 * Lights up an element for a moment when some of its resources are used or made: coral for used,
 * gold for made. A directive adds behaviour to an element that is there already, such as
 * <span [appFlash]="['mana']">.
 */
@Directive({ selector: '[appFlash]' })
export class Flash {
  private readonly feedback = inject(FeedbackService);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** The resources to watch. */
  readonly appFlash = input.required<ResourceId[]>();

  private readonly latest = computed(() => {
    const changes = this.feedback.changes();
    return this.appFlash()
      .map((id) => changes[id])
      .reduce<AmountChange | null>(
        (latest, each) => (each && each.key > (latest?.key ?? 0) ? each : latest),
        null,
      );
  });

  constructor() {
    let seen: number | null = null;
    effect(() => {
      const latest = this.latest();
      const key = latest?.key ?? 0;
      // What happened before this element was on the page is old news.
      if (latest && seen !== null && key > seen) {
        const colour = latest.kind === 'used' ? 'var(--warning)' : 'var(--accent)';
        animate(this.element, [
          { backgroundColor: `color-mix(in srgb, ${colour} 35%, transparent)` },
          { backgroundColor: 'transparent' },
        ]);
      }
      seen = Math.max(key, seen ?? 0);
    });
  }
}

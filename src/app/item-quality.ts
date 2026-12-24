import { Component, computed, inject, input } from '@angular/core';
import { Item } from './game.data';
import { GameService } from './game.service';
import { inSentence } from './qualities.data';

/** Says on an item's card how well it turned out. It shows nothing for an ordinary item. */
@Component({
  selector: 'app-quality',
  styles: `
    :host:empty {
      display: none;
    }
    span {
      color: var(--accent);
    }
  `,
  template: `
    @if (quality(); as quality) {
      <span aria-hidden="true">{{ quality.stars }}</span> {{ text() }}
    }
  `,
})
export class ItemQuality {
  private readonly game = inject(GameService);
  readonly item = input.required<Item>();
  protected readonly quality = computed(() => this.game.itemQuality(this.item()));
  /** A legendary item has a name of its own, so this also says what it is. */
  protected readonly text = computed(() => {
    const quality = this.quality()!;
    const text = quality.text.charAt(0).toUpperCase() + quality.text.slice(1);
    return quality.id === 'legendary'
      ? `Legendary ${inSentence(this.item().name)}, ${quality.text}`
      : text;
  });
}

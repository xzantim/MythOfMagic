import { Component, computed, inject, input, model } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { FAMILIES, TIERS, Tier, runeId } from './game.data';
import { GameService } from './game.service';

/**
 * Lets the player choose the tier of the runes that they write or cast with, and shows how many they
 * have of each. Null stands for the best that they have enough of. With one tier there's no choice.
 */
@Component({
  selector: 'app-rune-tier',
  styles: `
    /* On a phone, a long line of runes is cut off instead of making the page wider. */
    select {
      min-width: 0;
      text-overflow: ellipsis;
    }
  `,
  template: `
    @if (options().length > 1) {
      <label class="choice">
        Runes
        <select #picker (change)="choose(picker.value)">
          <option value="" [selected]="shown() === null">The best you have enough of</option>
          @for (option of options(); track option.tier) {
            <option [value]="option.tier" [selected]="option.tier === shown()">
              Tier {{ option.tier }}: {{ option.stock }}
            </option>
          }
        </select>
      </label>
    }
  `,
})
export class RuneTier {
  private readonly game = inject(GameService);
  /** The highest tier that the player can use here. */
  readonly most = input.required<Tier>();
  readonly tier = model.required<Tier | null>();
  /** What the player chose, as far as they can use it here. */
  protected readonly shown = computed(() => {
    const tier = this.tier();
    return tier && Math.min(tier, this.most());
  });

  /** The best tier first, because that's what the player wants most often. */
  protected readonly options = computed(() =>
    TIERS.filter((tier) => tier <= this.most())
      .reverse()
      .map((tier) => ({ tier, stock: this.stockOf(tier) })),
  );

  /** How many runes of a tier the player has, such as "12 plant, 8 wood, 3 metal". */
  private stockOf(tier: Tier): string {
    return FAMILIES.map((family) => {
      const have = Math.floor(this.game.amounts()[runeId(family, tier)]);
      return `${formatAmount(have)} ${KINDS[family.id]}`;
    }).join(', ');
  }

  protected choose(value: string): void {
    this.tier.set(TIERS.find((tier) => tier === Number(value)) ?? null);
  }
}

const KINDS = { plants: 'plant', wood: 'wood', metals: 'metal' };

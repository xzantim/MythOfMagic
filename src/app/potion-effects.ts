import { Component, computed, inject, input } from '@angular/core';
import { Potion, Step, potionGains, potionText } from './potions.data';
import { PotionService } from './potion.service';
import { PrestigeService } from './prestige.service';

/** What a potion does for this player, one line for each effect. Its drawbacks come last. */
@Component({
  selector: 'app-potion-effects',
  styles: `
    :host {
      display: grid;
      gap: 0.125rem;
    }
  `,
  template: `
    @for (effect of gains(); track effect.id) {
      <span class="bonus">{{ potionText(effect) }}</span>
    }
    @for (effect of losses(); track effect.id) {
      <span class="risky">{{ potionText(effect) }}</span>
    }
  `,
})
export class PotionEffects {
  readonly potion = input.required<Potion>();
  readonly step = input<Step>(0);
  private readonly potions = inject(PotionService);
  private readonly prestige = inject(PrestigeService);
  protected readonly gains = computed(() =>
    potionGains(this.potion(), this.step(), this.prestige.effects().potions),
  );
  protected readonly losses = computed(() => this.potions.losses(this.potion(), this.step()));
  protected readonly potionText = potionText;
}

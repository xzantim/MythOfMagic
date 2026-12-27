import { Component, computed, inject, input } from '@angular/core';
import { DivinityService } from './divinity.service';
import { EXAMINE_NOTES } from './examine.data';
import { BONUS_NAMES, FAMILIES, FamilyId, TIERS, Tier, WORDS, runeId } from './game.data';
import { GameService } from './game.service';
import {
  POTIONS,
  Potion,
  STEPS_UP,
  oilTiles,
  potionGains,
  potionText,
  stepLevel,
  tonicSaves,
} from './potions.data';
import { PotionService } from './potion.service';
import { PrestigeService } from './prestige.service';
import { godNote } from './god-texts.data';
import { formatTime } from './time.pipe';
import { useOf } from './uses.data';

interface Details {
  intro: string;
  lines: string[];
  /** What comes below the lines, if anything. */
  after?: string;
}

/** A share as a percentage with at most one decimal: 0.065 is 6.5%. */
const percent = (share: number): string => `${Math.round(share * 1_000) / 10}%`;

/** What the player sees when they look closely at something. */
@Component({
  selector: 'app-examine-text',
  template: `
    @if (text(); as text) {
      <p>{{ text }}</p>
    }
    @if (saying(); as saying) {
      <p class="saying">{{ saying }}</p>
    }
    @if (use(); as use) {
      <p class="use"><strong>What it’s for:</strong> {{ use }}</p>
    }
    @if (details(); as details) {
      <p class="use">{{ details.intro }}</p>
      <ul>
        @for (line of details.lines; track line) {
          <li>{{ line }}</li>
        }
      </ul>
      @if (details.after; as after) {
        <p class="use">{{ after }}</p>
      }
    }
  `,
  styles: `
    p {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.5;
    }
    .saying {
      margin-top: 0.75rem;
    }
    .use {
      margin-top: 0.75rem;
      font-family: inherit;
      font-size: 1rem;
    }
    ul {
      display: grid;
      gap: 0.25rem;
      margin: 0.375rem 0 0;
      padding-left: 1.25rem;
      color: var(--bonus);
    }
  `,
})
export class ExamineText {
  readonly of = input.required<string>();
  private readonly game = inject(GameService);
  private readonly divinity = inject(DivinityService);
  private readonly potions = inject(PotionService);
  private readonly prestige = inject(PrestigeService);
  protected readonly text = computed(() => EXAMINE_NOTES[this.of()]);
  /** What people say about it because of one of the gods, if there is anything. */
  protected readonly saying = computed(() => godNote(this.of(), this.divinity));
  protected readonly use = computed(() => useOf(this.of()));
  /** The exact numbers, for a potion or a rune. */
  protected readonly details = computed(() => {
    const potion = POTIONS.find(({ id }) => id === this.of());
    if (potion) return this.potionDetails(potion);
    for (const family of FAMILIES) {
      const tier = TIERS.find((each) => runeId(family, each) === this.of());
      if (tier) return this.runeDetails(family.id, tier);
    }
    return null;
  });

  private potionDetails(potion: Potion): Details {
    const { tier, family } = potion;
    const strength = this.prestige.effects().potions;
    const lines = potionGains(potion, 0, strength).map(potionText);
    if (family.id === 'wood') {
      lines.push(`Or light a dig, to see into ${oilTiles(tier)} tiles from the start`);
    }
    if (family.id === 'plants') {
      lines.push(
        `Or give it to a familiar, to make a trip ${percent(tonicSaves(tier))} shorter (one bottle for each hour of the trip)`,
      );
    }
    const steps = STEPS_UP.map(({ step, name }) => `${name} at ${stepLevel(potion, step)}`);
    return {
      intro: `A bottle works for ${formatTime(this.potions.bottleSeconds())} and gives you:`,
      lines,
      after: `Alchemy levels to concentrate it: ${steps.join(', ')}.`,
    };
  }

  private runeDetails(family: FamilyId, tier: Tier): Details {
    const lines = WORDS.filter(({ letters }) => letters[family] > 0).map((word) => {
      const bonuses = this.game
        .wordBonuses(word, tier)
        .map(({ id, amount }) => `+${percent(amount)} ${BONUS_NAMES[id]}`);
      return `${word.name}: ${bonuses.join(', ')}`;
    });
    return { intro: `Words you can write with it, in runes of tier ${tier}:`, lines };
  }
}

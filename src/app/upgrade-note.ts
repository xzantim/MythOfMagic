import { Component, computed, input } from '@angular/core';
import { MAGIC_UPGRADES, PerTier, Upgrade } from './game.data';
import {
  CAMP_LINES,
  GARDEN_LINES,
  MAGIC_LINES,
  MINE_LINES,
  TOWER_LINES,
} from './upgrade-notes.data';

/** Every line, by the id of its upgrade: 'wisp', 'garden1' and so on. */
export const UPGRADE_NOTES: Record<string, string> = Object.fromEntries([
  ...MAGIC_UPGRADES.map(({ id }, index) => [id, MAGIC_LINES[index]]),
  ...Object.entries({
    garden: GARDEN_LINES,
    camp: CAMP_LINES,
    mine: MINE_LINES,
    tower: TOWER_LINES,
  }).flatMap(([line, lines]: [string, PerTier<string>]) =>
    lines.map((text, index) => [`${line}${index + 1}`, text]),
  ),
]);

/** What the player sees when they visit the newest thing that they have bought. */
@Component({
  selector: 'app-upgrade-note',
  template: `
    <p>
      <strong>{{ upgrade().name }}.</strong> {{ text() }}
    </p>
  `,
  styles: `
    p {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.4;
    }
    strong {
      color: var(--accent);
      font-weight: 600;
    }
  `,
})
export class UpgradeNote {
  readonly upgrade = input.required<Upgrade>();
  protected readonly text = computed(() => UPGRADE_NOTES[this.upgrade().id]);
}

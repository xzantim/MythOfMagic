import { Component, computed, inject } from '@angular/core';
import { MONSTERS, Monster, PLACES, SpellType, TYPE_NAMES } from './delve-fight.data';
import { DelveFighter } from './delve-fighter.service';
import { DelveService } from './delve.service';
import { lookOf } from './delve-stage';
import { MONSTER_TEXTS } from './delve-texts.data';
import { PictureComponent } from './picture';

/** Everything that the player has met on the Long Stair, and what they know about it. */
@Component({
  imports: [PictureComponent],
  selector: 'app-delve-bestiary',
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 21rem), 1fr));
      gap: 0.5rem;
      margin: 0 0 1rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.125rem 0.75rem;
      align-content: start;
      padding: 0.625rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    li app-picture {
      grid-row: 1 / 6;
      width: 5rem;
      height: 5rem;
    }
    li > :not(app-picture) {
      grid-column: 2;
    }
    strong {
      font-family: var(--story-font);
      font-size: 1.25rem;
      line-height: 1.2;
    }
    .muted {
      color: var(--muted);
    }
  `,
  template: `
    <h2>What you’ve met: {{ metCount() }} of {{ total }}</h2>
    <p class="hint">
      You learn what works on a monster by trying different spells. Once you’ve beaten it often
      enough, you know everything about it. So far, that’s {{ knownCount() }} of them.
    </p>
    @for (place of places(); track place.name) {
      <h3>{{ place.name }}</h3>
      <ul>
        @for (monster of place.monsters; track monster.id) {
          <li>
            <app-picture [of]="look(monster)" />
            <strong>{{ monster.name }}</strong>
            <span class="muted">
              {{ monster.isBoss ? 'Boss. ' : '' }}Beaten:
              {{ delve.known()[monster.id]?.beaten ?? 0 }}
            </span>
            <span [class.bonus]="fighter.isKnown(monster)">{{ knowledge(monster) }}</span>
            <span class="muted">{{ texts[monster.id] }}</span>
          </li>
        }
      </ul>
    }
  `,
})
export class DelveBestiary {
  protected readonly delve = inject(DelveService);
  protected readonly fighter = inject(DelveFighter);
  protected readonly texts = MONSTER_TEXTS;
  protected readonly total = MONSTERS.length;

  private readonly met = computed(() => MONSTERS.filter(({ id }) => this.delve.known()[id]));
  protected readonly metCount = computed(() => this.met().length);
  protected readonly knownCount = computed(
    () => this.met().filter((each) => this.fighter.isKnown(each)).length,
  );
  protected readonly places = computed(() =>
    PLACES.map(({ name }, index) => ({
      name,
      monsters: this.met().filter(({ floor }) => Math.floor((floor - 1) / 10) === index),
    })).filter(({ monsters }) => monsters.length > 0),
  );

  protected look(monster: Monster) {
    return lookOf(monster, 'usual');
  }

  /** What the player has found out about a monster. */
  protected knowledge(monster: Monster): string {
    const knows = (type: SpellType) => this.fighter.verdict(monster, type) !== null;
    const parts: string[] = [];
    if (knows(monster.weak)) parts.push(`${TYPE_NAMES[monster.weak]} works well`);
    if (knows(monster.resists)) parts.push(`${TYPE_NAMES[monster.resists]} works badly`);
    return parts.length > 0 ? `${parts.join(', and ')}.` : 'You don’t know its weakness yet.';
  }
}

import { Component, computed, inject, signal } from '@angular/core';
import { Cost } from './cost';
import { DelveFighter } from './delve-fighter.service';
import { DelveService, LONGEST_ENDING } from './delve.service';
import { LAST_PAGE, LAST_PAGE_FLOOR, MAP_TEXT, STAIR_NOTES } from './delve-texts.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { SpellCaster } from './spell-caster.service';
import { RUNE_LETTERS, RuneLetter } from './spells.data';

/** What Isaura wrote on the walls, and two spells that she wiped off them again. */
@Component({
  imports: [Cost, PictureComponent],
  selector: 'app-delve-writing',
  styles: `
    :host {
      display: grid;
      gap: 0.75rem;
      max-width: 40rem;
      margin-bottom: 1rem;
    }
    h2,
    p {
      margin: 0;
    }
    .panel {
      display: grid;
      gap: 0.75rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    label {
      display: grid;
      gap: 0.25rem;
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--edge);
      border-radius: var(--radius);
      background: var(--well);
      color: var(--text);
      font: inherit;
    }
    .story p,
    .story label,
    details p {
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.5;
    }
    details p + p {
      margin-top: 0.5rem;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
    .row {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 0.5rem;
    }
    .row button {
      display: grid;
      justify-items: center;
      padding: 0.5rem 0.25rem;
    }
    ul {
      display: grid;
      gap: 0.25rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .close {
      color: var(--bonus);
    }
  `,
  template: `
    @if (delve.best() >= lastFloor) {
      <h2>The last page</h2>
      <div class="panel story">
        @for (line of page.lines; track $index) {
          <p>{{ line }}</p>
        }
        @if (delve.ending(); as ending) {
          <p>
            “{{ page.start }}” <strong class="bonus">{{ ending }}</strong>
          </p>
          <p>{{ page.done }}</p>
        } @else {
          <p>{{ page.after }}</p>
          <label>
            {{ page.start }}
            <input
              #end
              autocomplete="off"
              [maxLength]="longest"
              [value]="ending()"
              (input)="ending.set(end.value)"
            />
          </label>
          <button
            type="button"
            class="special"
            [disabled]="!ending().trim()"
            (click)="fighter.finishPage(ending())"
          >
            Write it down
          </button>
          <p class="hint">You can only write this once, and it stays in every book.</p>
        }
      </div>
    }

    @if (left(); as count) {
      <h2>The wiped-out writing</h2>
      <div class="panel">
        <p>
          Isaura wrote {{ count === 1 ? 'one more spell' : 'two spells' }} here in runes, and then
          wiped the wall clean. You can still see that {{ count === 1 ? 'it' : 'each one' }} had
          four runes in a row.
        </p>
        <div class="row" role="group" aria-label="Runes to try">
          @for (letter of row(); track $index) {
            <button
              type="button"
              [attr.aria-label]="'Rune ' + ($index + 1) + ': ' + nameOf(letter)"
              (click)="change($index)"
            >
              <app-picture [of]="caster.runeOf(letter, tier())" />
              {{ nameOf(letter) }}
            </button>
          }
        </div>
        <app-cost [cost]="cost()" />
        <button
          type="button"
          class="special"
          [disabled]="isTried() || !game.canAfford(cost())"
          (click)="attempt()"
        >
          Trace these runes
        </button>
        <p role="status">
          {{ isTried() ? 'You’ve tried that. ' + hint(runes()) : 'Tap a rune to change it.' }}
        </p>
        @if (tried().length > 0) {
          <ul>
            @for (each of tried(); track each) {
              <li [class.close]="fighter.wrongIn(each) === 1">
                {{ namesOf(each) }}. {{ hint(each) }}
              </li>
            }
          </ul>
        }
      </div>
    }

    <h2>What she wrote</h2>
    <details class="panel" [open]="delve.best() === 0">
      <summary>The map</summary>
      @for (line of mapText; track $index) {
        <p>{{ line }}</p>
      }
    </details>
    @for (note of notes(); track note.floor) {
      <details class="panel">
        <summary>On the wall of floor {{ note.floor }}</summary>
        @for (line of note.lines; track $index) {
          <p>{{ line }}</p>
        }
      </details>
    }
  `,
})
export class DelveWriting {
  protected readonly delve = inject(DelveService);
  protected readonly fighter = inject(DelveFighter);
  protected readonly caster = inject(SpellCaster);
  protected readonly game = inject(GameService);
  protected readonly mapText = MAP_TEXT;
  protected readonly page = LAST_PAGE;
  protected readonly lastFloor = LAST_PAGE_FLOOR;
  protected readonly longest = LONGEST_ENDING;
  /** What the player is writing at the end of the last page. */
  protected readonly ending = signal('');

  protected readonly notes = computed(() =>
    STAIR_NOTES.filter(({ floor }) => floor <= this.delve.best()),
  );
  protected readonly left = computed(() => this.fighter.wiped().length);
  protected readonly row = signal<RuneLetter[]>(['P', 'P', 'P', 'P']);
  protected readonly runes = computed(() => this.row().join(''));
  /** Always the best that the player has enough of. Only the spells on the Magic tab have a choice. */
  protected readonly tier = computed(() => this.caster.bestPaid(this.runes()));
  protected readonly cost = computed(() => this.caster.cost(this.runes(), this.tier()));
  protected readonly isTried = computed(() => this.delve.triedRunes().includes(this.runes()));
  protected readonly tried = computed(() => [...this.delve.triedRunes()].reverse());

  protected nameOf(letter: string): string {
    return RUNE_LETTERS.find((each) => each.letter === letter)!.name;
  }
  protected namesOf(runes: string): string {
    return [...runes].map((letter) => this.nameOf(letter)).join(', ');
  }

  protected change(place: number): void {
    const letters = RUNE_LETTERS.map(({ letter }) => letter);
    this.row.update((row) =>
      row.map((letter, index) =>
        index === place ? letters[(letters.indexOf(letter) + 1) % letters.length] : letter,
      ),
    );
  }

  protected attempt(): void {
    this.fighter.tryRunes(this.runes(), this.cost());
  }

  protected hint(runes: string): string {
    const wrong = this.fighter.wrongIn(runes);
    return wrong === 1 ? 'Only one rune is wrong.' : `${wrong} runes are wrong.`;
  }
}

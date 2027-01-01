import { Component, computed, inject, signal } from '@angular/core';
import { Cost } from './cost';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { Attempt, SpellCaster } from './spell-caster.service';
import { RuneTier } from './rune-tier';
import { SpellService } from './spell.service';
import { RUNE_LETTERS, RuneLetter, SELF_CASTING, SPELLS, SpellId } from './spells.data';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { TotalsService } from './totals.service';

/** The Spells area of the Magic tab: a place to try rows of runes, and the spells that came of it. */
@Component({
  imports: [Cost, PictureComponent, RuneTier, Switch, TimePipe],
  selector: 'app-spell-book',
  styles: `
    .bench {
      display: grid;
      gap: 0.75rem;
      box-sizing: border-box;
      max-width: 28rem;
      margin-bottom: 0.75rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    .bench p {
      margin: 0;
    }
    .bench app-cost {
      margin: 0 -0.75rem;
    }
    .row {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 0.375rem;
    }
    .row button {
      display: grid;
      justify-items: center;
      gap: 0.125rem;
      min-width: 0;
      padding: 0.375rem 0;
      font-size: 0.8125rem;
    }
    /* Small runes in a row, to show how a spell is spelt. */
    .runes {
      display: inline-flex;
      gap: 0.125rem;
    }
    .runes app-picture {
      width: 1.375rem;
      height: 1.375rem;
    }
    .tried {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
      margin: 0 0 1.25rem;
      padding: 0;
      list-style: none;
    }
    .tried li {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      padding: 0.25rem 0.5rem;
      border: 1px solid var(--line);
      border-radius: 8px;
      color: var(--muted);
      font-size: 0.8125rem;
    }
    .tried .close {
      border-color: color-mix(in srgb, var(--bonus) 45%, var(--line));
      color: var(--bonus);
    }
  `,
  template: `
    <app-rune-tier
      [most]="caster.mostTier()"
      [limits]="caster.familyTiers()"
      [(tier)]="spells.tier"
    />
    @if (caster.mostTier() > 1) {
      <p class="hint">
        A spell is as good as its runes. Lower tiers bring lower materials and do less, or make you
        rest for longer. Any runes will do to discover one.
      </p>
    }
    @if (spells.known().length < total) {
      @let length = this.length();
      <h2>Discover a spell</h2>
      <div class="halves">
        <div>
          @if (spells.known().length === 0) {
            <p class="hint">
              There used to be spells in your book, but those pages are blank now, so you have to
              find them again. Put some runes in a row and try them. If they spell something, you’ve
              discovered a spell and it’s cast straight away. If they don’t, you find out how close
              you were.
            </p>
          }
          @if (totals.totals().carved < 1) {
            <p class="hint">
              You need runes for this. You can carve some under Runecrafting on the Crafting tab.
            </p>
          }
          @if (spells.longest() > 3) {
            <app-switch
              label="How many runes"
              [options]="lengths()"
              [value]="lengthId()"
              (valueChange)="chosenLength.set($event)"
            />
          }
          <div class="bench">
            <p>Tap a rune to change it.</p>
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
            @if (whyNot(); as why) {
              <p role="status">{{ why }}</p>
            } @else {
              @if (hiddenLeft() === 0) {
                <p>
                  You’ve discovered every spell with {{ length }} runes. You can still try other
                  rows, but they won’t be spells.
                </p>
              } @else {
                <p>
                  {{ hiddenLeft() }} {{ hiddenLeft() === 1 ? 'spell' : 'spells' }} with
                  {{ length }} runes left to discover.
                </p>
              }
              <app-cost [cost]="cost()" />
            }
            <button
              type="button"
              class="special"
              [disabled]="whyNot() || !game.canAfford(cost())"
              (click)="attempt()"
            >
              Try these runes
            </button>
          </div>
          @if (spells.nextLength(); as next) {
            <p class="hint">
              Once you know {{ next.known }} spells, you can try rows of {{ next.length }} runes.
            </p>
          }
        </div>
        @if (hiddenLeft() > 0 && tried().length > 0) {
          <div>
            <h3>What you’ve tried</h3>
            <ul class="tried">
              @for (each of tried(); track each.runes) {
                <li [class.close]="each.wrong === 1">
                  <span class="runes" role="img" [attr.aria-label]="spell(each.runes)">
                    @for (letter of each.letters; track $index) {
                      <app-picture [of]="caster.runeOf(letter, tier())" />
                    }
                  </span>
                  {{ each.wrong > 2 ? 'not close' : each.wrong + ' wrong' }}
                </li>
              }
            </ul>
          </div>
        }
      </div>
    }

    <h2>Your spells: {{ spells.known().length }} of {{ total }}</h2>
    @if (spells.known().length === 0) {
      <p class="hint">You haven’t discovered any spells yet.</p>
    } @else {
      <p class="hint">
        @if (spells.isRested()) {
          You can cast a spell now. After that you need to rest for
          {{ spells.restLength() / 60 }} minutes.
        } @else {
          You need to rest before you cast another spell: {{ spells.rest() | time }} left.
        }
      </p>
      @if (spells.canCastItself()) {
        <label class="choice">
          Cast this one by itself while the game is open
          <select #picker (change)="chooseSelf(picker.value)">
            <option value="" [selected]="!spells.self()">None of them</option>
            @for (each of spells.known(); track each.id) {
              <option [value]="each.id" [selected]="each.id === spells.self()">
                {{ each.name }}
              </option>
            }
          </select>
        </label>
      } @else {
        <p class="hint">Once you know {{ selfCasting }} spells, one of them can cast itself.</p>
      }
      <div class="cards">
        @for (each of spells.known(); track each.id) {
          @let isBlocked = caster.isBlocked(each);
          @let tier = caster.tierFor(each.runes);
          <button
            type="button"
            class="card"
            [class.active]="each.id === spells.self()"
            [disabled]="!caster.canCast(each)"
            (click)="caster.cast(each)"
          >
            <span class="card-top">
              <app-picture class="well" [of]="each.picture" />
              <span class="card-name">
                {{ each.name }}
                <span class="tier">Tier {{ tier }}</span>
              </span>
            </span>
            <span class="runes" role="img" [attr.aria-label]="spell(each.runes)">
              @for (letter of lettersOf(each.runes); track $index) {
                <app-picture [of]="caster.runeOf(letter, tier)" />
              }
            </span>
            @if (isBlocked) {
              <span class="risky">{{ caster.describe(each) }}</span>
            } @else {
              <span class="gives">
                <span class="caption">You get</span>
                <span>{{ caster.describe(each) }}</span>
                @if (caster.restAfter(each) > spells.restLength()) {
                  <span class="risky">{{ caster.restAfter(each) | time }} of rest after it</span>
                }
              </span>
            }
            <app-cost [cost]="caster.cost(each.runes, tier)" />
          </button>
        }
      </div>
    }
  `,
})
export class SpellBook {
  protected readonly game = inject(GameService);
  protected readonly spells = inject(SpellService);
  protected readonly caster = inject(SpellCaster);
  protected readonly totals = inject(TotalsService);
  protected readonly total = SPELLS.length;
  protected readonly selfCasting = SELF_CASTING;

  /** The length that the player picked, or null before they pick one. */
  protected readonly chosenLength = signal<string | null>(null);
  /** That length, or else the longest one that still has something to discover. */
  protected readonly length = computed(() => {
    const chosen = Number(this.chosenLength());
    if (chosen > 0) return chosen;
    const open = [5, 4, 3].filter((length) => length <= this.spells.longest());
    return open.reverse().find((length) => this.spells.hidden(length).length > 0) ?? open[0];
  });
  protected readonly lengthId = computed(() => String(this.length()));
  protected readonly lengths = computed(() =>
    [3, 4, 5]
      .filter((length) => length <= this.spells.longest())
      .map((length) => ({ id: String(length), name: `${length} runes` })),
  );

  /** Five letters, of which a shorter row uses the first ones. */
  private readonly letters = signal<RuneLetter[]>(['P', 'P', 'P', 'P', 'P']);
  protected readonly row = computed(() => this.letters().slice(0, this.length()));
  private readonly runes = computed(() => this.row().join(''));
  protected readonly hiddenLeft = computed(() => this.spells.hidden(this.length()).length);
  protected readonly tier = computed(() => this.caster.tierFor(this.runes()));
  protected readonly cost = computed(() => this.caster.cost(this.runes(), this.tier()));
  /** What came of the last attempt, until the player changes a rune. */
  private readonly last = signal<Attempt | null>(null);
  protected readonly whyNot = computed(() => {
    const last = this.last();
    return last?.runes === this.runes() ? last.text : this.caster.whyNot(this.runes());
  });

  /** What the player has tried with this many runes, the newest first. */
  protected readonly tried = computed(() =>
    this.spells
      .tried()
      .filter((runes) => runes.length === this.length())
      .map((runes) => ({
        runes,
        letters: this.lettersOf(runes),
        wrong: this.spells.wrongIn(runes),
      }))
      .reverse(),
  );

  protected lettersOf(runes: string): RuneLetter[] {
    return [...runes] as RuneLetter[];
  }

  protected nameOf(letter: RuneLetter): string {
    return RUNE_LETTERS.find((each) => each.letter === letter)!.name;
  }

  /** The runes in words, for a screen reader. */
  protected spell(runes: string): string {
    return this.lettersOf(runes).map(this.nameOf).join(', ');
  }

  /** Puts the next kind of rune in a place. */
  protected change(place: number): void {
    this.letters.update((letters) =>
      letters.map((letter, index) => {
        if (index !== place) return letter;
        const next = RUNE_LETTERS.findIndex((each) => each.letter === letter) + 1;
        return RUNE_LETTERS[next % RUNE_LETTERS.length].letter;
      }),
    );
    this.last.set(null);
  }

  protected attempt(): void {
    const length = this.length();
    this.last.set(this.caster.attempt(this.runes()));
    // Stay on this length, also after the last spell that it has.
    this.chosenLength.set(String(length));
  }

  protected chooseSelf(id: string): void {
    this.spells.chooseSelf((id || null) as SpellId | null);
  }
}

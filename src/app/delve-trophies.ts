import { Component, computed, inject, signal } from '@angular/core';
import { TROPHY_TEXTS, trophyText } from './delve-margins.data';
import { DelveTrophy, PLINTHS } from './delve-trophy';
import { FLOORS_PER_TIER, SHELF_SIZE, SHELVES, TROPHIES, Trophy } from './delve.data';
import { DelveService } from './delve.service';

/** The trophy room: one trophy in the light, and two shelves with a place for each of them. */
@Component({
  imports: [DelveTrophy],
  selector: 'app-delve-trophies',
  styles: `
    :host {
      display: block;
      max-width: 56rem;
      margin-bottom: 1rem;
    }
    .room {
      position: relative;
      display: grid;
      gap: 1rem;
      padding: 1rem;
      border: 1px solid #8a6238;
      border-radius: var(--radius);
      background:
        radial-gradient(ellipse 60% 45% at 50% 0, #ffdf9c55, transparent),
        repeating-linear-gradient(90deg, #0000 0 3.9rem, #0005 3.9rem 4rem),
        linear-gradient(#4a3327, #211a20 70%, #17131a);
      box-shadow:
        inset 0 0 0 4px #2a1c15,
        inset 0 0 3rem #000a,
        var(--lift);
      overflow: hidden;
    }
    .stage {
      display: grid;
      grid-template-columns: minmax(0, 14rem) minmax(0, 1fr);
      gap: 1rem 1.5rem;
      align-items: center;
      padding: 0.5rem 0.75rem 1rem;
    }
    .card {
      display: grid;
      gap: 0.5rem;
      padding: 0.875rem;
      border: 1px solid #c08a5266;
      border-radius: var(--radius);
      background: #120e14d9;
    }
    h3,
    p {
      margin: 0;
    }
    h3 {
      font-family: var(--story-font);
      font-size: 1.5rem;
      line-height: 1.2;
    }
    .worth {
      font-size: 1.125rem;
      font-weight: 700;
    }
    .story {
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.5;
    }
    .muted {
      color: var(--muted);
    }
    /* A shelf, with an alcove for each trophy and the board under them. */
    .shelf {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 0.5rem;
      padding-inline: 0.25rem;
      border-bottom: 0.75rem solid #8a5f39;
      border-radius: 0 0 4px 4px;
      box-shadow:
        inset 0 -2px #d9a066,
        0 0.5rem 0.75rem -0.25rem #000a;
    }
    button {
      display: grid;
      align-items: end;
      min-height: 7rem;
      padding: 0.5rem 0.25rem 0.4rem;
      border: 1px solid #0006;
      border-radius: 50% 50% 0 0 / 30% 30% 0 0;
      background: linear-gradient(#0d0a10, #1d161b);
      box-shadow:
        inset 0 6px 14px #000c,
        0 1px #ffffff14;
    }
    button.won {
      background:
        radial-gradient(ellipse 70% 60% at 50% 0, #ffdf9c66, transparent),
        linear-gradient(#3b2a2c, #241a20);
    }
    button[aria-pressed='true'] {
      border-color: var(--accent);
      box-shadow:
        0 0 0 2px var(--accent),
        inset 0 6px 14px #0008;
    }
    .label {
      margin: 0.75rem 0 0;
      color: #e9d8bf;
      font-size: 0.9375rem;
      text-align: center;
    }
    @media (max-width: 640px) {
      .room {
        padding: 0.75rem 0.5rem;
      }
      .stage {
        grid-template-columns: minmax(0, 1fr);
        justify-items: center;
        padding-inline: 0.25rem;
      }
      .stage app-delve-trophy {
        max-width: 11rem;
      }
      .shelf {
        gap: 0.25rem;
        padding-inline: 0;
      }
      button {
        min-height: 5.5rem;
        padding-inline: 0;
      }
    }
  `,
  template: `
    <h2>The trophy room: {{ delve.trophies().length }} of {{ total }}</h2>
    <p class="hint">
      There’s a trophy on every tenth floor, and each one gives you a bonus in the whole game. A
      hundred floors further down, you can win it again on a better plinth, with a bigger bonus.
    </p>
    <div class="room">
      @let trophy = chosen();
      @let tier = delve.tierOf(trophy);
      <div class="stage">
        <app-delve-trophy [of]="trophy" [isBig]="true" />
        <div class="card" role="status">
          @if (tier > 0) {
            <h3>{{ trophy.name }}</h3>
            <p class="bonus worth">{{ textOf(trophy, delve.trophyValue(trophy)) }}, permanently</p>
            <p class="story">{{ texts[trophy.floor].text }}</p>
            <p class="muted">
              {{ plinth(tier) }}. On floor {{ trophy.floor + tier * floorsPerTier }} it gets better:
              {{ textOf(trophy, delve.trophyWith(trophy, tier + 1, delve.hasLaurel(trophy))) }}.
            </p>
            @if (delve.hasLaurel(trophy)) {
              <p class="bonus">You won its laurel with empty hands.</p>
            } @else {
              <p class="muted">
                It can still get a laurel. Clear floor {{ trophy.floor }} with empty hands, and the
                bonus becomes {{ textOf(trophy, delve.trophyWith(trophy, tier, true)) }}.
              </p>
            }
          } @else {
            <h3>An empty space</h3>
            <p>This is for the trophy from floor {{ trophy.floor }}.</p>
            <p class="bonus">{{ textOf(trophy, trophy.step) }}</p>
          }
        </div>
      </div>
      @for (shelf of shelves; track shelf.name; let index = $index) {
        <div>
          <div class="shelf">
            @for (each of shelf.trophies; track each.floor) {
              @let isWon = delve.tierOf(each) > 0;
              <button
                type="button"
                [class.won]="isWon"
                [attr.aria-pressed]="trophy === each"
                [attr.aria-label]="isWon ? each.name : 'An empty space, for floor ' + each.floor"
                (click)="picked.set(each)"
              >
                <app-delve-trophy [of]="each" />
              </button>
            }
          </div>
          <p class="label">
            @if (delve.fullShelves().length > index) {
              {{ shelf.name }}: <strong class="bonus">{{ shelf.text }}</strong>
            } @else {
              With all five of these, you also get {{ shelf.text }}.
            }
          </p>
        </div>
      }
    </div>
  `,
})
export class DelveTrophies {
  protected readonly delve = inject(DelveService);
  protected readonly texts = TROPHY_TEXTS;
  protected readonly total = TROPHIES.length;
  protected readonly floorsPerTier = FLOORS_PER_TIER;
  protected readonly shelves = SHELVES.map((shelf, index) => ({
    ...shelf,
    trophies: TROPHIES.slice(index * SHELF_SIZE, (index + 1) * SHELF_SIZE),
  }));

  protected readonly picked = signal<Trophy | null>(null);
  /** The one that the player tapped, or else the newest. */
  protected readonly chosen = computed(
    () => this.picked() ?? this.delve.trophies().at(-1) ?? TROPHIES[0],
  );

  protected textOf(trophy: Trophy, amount: number): string {
    return trophyText(trophy, amount);
  }
  /** Such as "Silver, because you’ve won it 2 times". */
  protected plinth(tier: number): string {
    const metal = PLINTHS[Math.min(tier, PLINTHS.length) - 1];
    return `${metal}, because you’ve won it ${tier === 1 ? 'once' : `${tier} times`}`;
  }
}

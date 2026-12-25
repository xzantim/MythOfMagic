import { Component, inject } from '@angular/core';
import { About } from './about';
import { SKILLS } from './game.data';
import { GameService } from './game.service';
import { LONGEST_OUTFIT_NAME, MOST_OUTFITS, Outfit, OutfitService } from './outfit.service';
import { PictureComponent } from './picture';
import { QuietPlaceComponent } from './quiet-place';

/** The Outfits area of the Equipment tab: save what you wear, and put it back on with one tap. */
@Component({
  imports: [About, PictureComponent, QuietPlaceComponent],
  selector: 'app-outfit-list',
  template: `
    <h2>Outfits: {{ outfits.outfits().length }} of {{ most }}</h2>
    <app-about topic="outfits">
      Save what you’re wearing, rings included, and you can put it all back on with one tap. If
      you’ve made a better item of the same kind since then, you get that one.
      @if (hasRewritten()) {
        Outfits stay when you rewrite the myth. They go by the kinds of items, and use the best of
        those that you’ve made so far.
      }
    </app-about>
    <button
      type="button"
      class="all special"
      [disabled]="outfits.isFull() || wornCount() === 0"
      (click)="outfits.add(game.wornIds())"
    >
      {{ outfits.isFull() ? 'You have no room for more outfits' : 'Save what you’re wearing' }}
    </button>
    @if (outfits.outfits().length === 0) {
      <app-quiet-place class="below" of="clothes" />
    }
    <div class="cards">
      @for (outfit of outfits.outfits(); track outfit.id) {
        @let items = game.outfitItems(outfit);
        @let isOn = game.isOutfitOn(outfit);
        <div class="card" [class.active]="isOn">
          <span class="card-top">
            <app-picture class="well" [of]="(items[0] ?? game.itemOf(outfit.items[0])).id" />
            <span class="card-name">{{ outfit.name }}</span>
          </span>
          <span>{{ describe(outfit) }}</span>
          @if (outfit.skills.length > 0) {
            <span class="bonus">Goes on for {{ skillNames(outfit) }}</span>
          }
          <button
            type="button"
            class="wear"
            [disabled]="isOn || items.length === 0"
            (click)="game.wearOutfit(outfit)"
          >
            {{ isOn ? 'You’re wearing this' : 'Put on' }}
          </button>
          <details>
            <summary>Change</summary>
            <label>
              Name
              <input
                #name
                autocomplete="off"
                [maxLength]="longest"
                [value]="outfit.name"
                (change)="rename(outfit, name)"
              />
            </label>
            <p>Put it on by itself for these tasks:</p>
            <div class="skills">
              @for (skill of skills; track skill.id) {
                @let isLinked = outfit.skills.includes(skill.id);
                <button
                  type="button"
                  [class.active]="isLinked"
                  [attr.aria-pressed]="isLinked"
                  (click)="outfits.toggleSkill(outfit, skill.id)"
                >
                  {{ skill.name }}
                </button>
              }
            </div>
            <div class="skills">
              <button
                type="button"
                [disabled]="wornCount() === 0"
                (click)="outfits.replace(outfit, game.wornIds())"
              >
                Save what you’re wearing here instead
              </button>
              <button type="button" class="risky" (click)="outfits.remove(outfit)">Delete</button>
            </div>
          </details>
        </div>
      }
    </div>
  `,
  styles: `
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr));
      align-items: start;
    }
    .card {
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    .card.active {
      border-color: var(--accent);
    }
    .skills .active {
      border-color: var(--accent);
      background: var(--chosen);
      color: var(--text);
    }
    .wear {
      margin-top: 0.375rem;
      color: var(--text);
    }
    .below {
      margin-top: 1rem;
    }
    summary {
      min-height: 2.75rem;
      align-content: center;
      cursor: pointer;
    }
    label {
      display: grid;
      gap: 0.25rem;
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: 0.5rem;
      border: 1px solid var(--edge);
      border-radius: var(--radius);
      background: var(--well);
      color: var(--text);
      font: inherit;
      /* Phones zoom in on a field with smaller letters than this. */
      font-size: 1rem;
    }
    .skills {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }
    .skills button {
      padding: 0.5rem 0.75rem;
    }
  `,
})
export class OutfitList {
  protected readonly game = inject(GameService);
  protected readonly outfits = inject(OutfitService);
  protected readonly most = MOST_OUTFITS;
  protected readonly longest = LONGEST_OUTFIT_NAME;
  protected readonly skills = SKILLS;

  protected wornCount(): number {
    return this.game.wornIds().length;
  }

  protected hasRewritten(): boolean {
    return this.game.deedState().rewrites > 0;
  }

  /** The items by name, but only the number of rings, because there can be ten of those. */
  protected describe(outfit: Outfit): string {
    const items = this.game.outfitItems(outfit);
    if (items.length === 0) return 'You haven’t made any of this again yet.';
    const names = items
      .filter(({ slot }) => slot !== 'finger')
      .map((item) => this.game.shortName(item));
    const rings = items.length - names.length;
    if (rings > 0) names.push(rings === 1 ? '1 ring' : `${rings} rings`);
    const missing = outfit.items.length - items.length;
    return names.join(', ') + (missing > 0 ? ` (${missing} not made yet)` : '');
  }

  protected skillNames({ skills }: Outfit): string {
    return this.skills
      .filter(({ id }) => skills.includes(id))
      .map(({ name }) => name)
      .join(', ');
  }

  protected rename(outfit: Outfit, field: HTMLInputElement): void {
    this.outfits.rename(outfit, field.value);
    // An empty name doesn't change anything, so Angular wouldn't put the old one back.
    field.value = this.outfits.outfits().find(({ id }) => id === outfit.id)!.name;
  }
}

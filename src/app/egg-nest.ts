import { Component, inject } from '@angular/core';
import { About } from './about';
import { EGG_DRAWING, RARE_NOTES, YOUNG_NOTES } from './egg-texts.data';
import { Egg, EggService } from './egg.service';
import { HATCH_SECONDS, NEST_SIZE, RARE_COLOURS } from './eggs.data';
import { FamiliarId } from './familiars.data';
import { GainText } from './gain-text';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { TimePipe } from './time.pipe';
import { PLACES } from './wayfaring.data';

/** The nest above the familiars: the eggs that wait there, and the rare colours from them. */
@Component({
  imports: [About, GainText, PictureComponent, TimePipe],
  selector: 'app-egg-nest',
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(16rem, 100%), 1fr));
      gap: 0.5rem;
      max-width: var(--game-width);
      margin: 0 0 1rem;
      padding: 0;
      list-style: none;
    }
    /* Room for a full nest, side by side. The egg stands above what there is to say about it. */
    .nest {
      grid-template-columns: repeat(3, minmax(0, 1fr));
      max-width: 40rem;
    }
    .nest li {
      flex-direction: column;
      gap: 0.375rem;
      padding: 0.625rem 0.5rem;
      font-size: 0.875rem;
      line-height: 1.3;
      text-align: center;
    }
    .nest .well {
      width: 4rem;
      height: 4rem;
    }
    /* The buttons and the bars line up, also when one name is longer than another. */
    .nest li > div {
      grid-template-rows: 1fr auto;
      width: 100%;
    }
    .nest button {
      padding-inline: 0.25rem;
    }
    li,
    .hatched {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      font-variant-numeric: tabular-nums;
    }
    li > div,
    .hatched > div {
      display: grid;
      flex: 1;
      gap: 0.25rem;
      min-width: 0;
    }
    .hatched {
      max-width: 40rem;
      margin-bottom: 1rem;
      border-color: var(--accent-deep);
    }
    .hatched .well {
      width: 5rem;
      height: 5rem;
    }
    p {
      margin: 0;
    }
    .hint {
      margin: 0 0 1rem;
    }
    details {
      margin-bottom: 1rem;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
    progress {
      width: 100%;
    }
    .muted {
      color: var(--muted);
      font-size: 0.875rem;
    }
  `,
  template: `
    <h2>
      Nest:
      {{ eggs.nest().length > size ? eggs.nest().length : eggs.nest().length + ' of ' + size }} eggs
    </h2>
    <app-about topic="nest">
      Familiars sometimes bring an egg home from a trip. The longer the trip, the better the chance.
      Most eggs hold a familiar you know, but a few hold one in a rare colour.
    </app-about>
    @if (!eggs.hasRoom()) {
      <p class="hint">The nest is full, so nobody will bring you another one yet.</p>
    }
    @if (game.lastHatched(); as last) {
      <div class="hatched" role="status">
        <app-picture class="well" [of]="last.rare ? eggs.drawingOf(last.rare) : last.familiar" />
        <div>
          <strong>{{ last.title }}</strong>
          <p>{{ last.rare ? rareNotes[last.familiar] : youngNotes[last.familiar] }}</p>
          <p class="bonus"><app-gain-text [text]="last.reward" /></p>
        </div>
      </div>
    }
    @if (eggs.nest().length > 0) {
      <ul class="nest">
        @for (egg of eggs.nest(); track $index) {
          <li>
            <app-picture class="well" [of]="drawing" />
            <div>
              <span>From {{ from(egg) }}</span>
              @if (egg.secondsLeft === 0) {
                <button type="button" class="special" (click)="game.hatchEgg(egg)">Open it</button>
              } @else {
                <span class="muted">{{ egg.secondsLeft | time }} left</span>
                <progress
                  aria-label="How close it is to hatching"
                  [value]="hatchSeconds - egg.secondsLeft"
                  [max]="hatchSeconds"
                ></progress>
              }
            </div>
          </li>
        }
      </ul>
    }
    @if (eggs.rare().length > 0) {
      <details>
        <summary>Rare colours: {{ eggs.rare().length }} of {{ total }}</summary>
        <ul>
          @for (each of eggs.rare(); track each.familiar) {
            <li>
              <app-picture class="well" [of]="eggs.drawingOf(each)" />
              <div>
                <strong>{{ each.name }}</strong>
                <span class="bonus">{{ each.rewardText }}, permanently</span>
                <button
                  type="button"
                  [attr.aria-pressed]="eggs.isShown(each.familiar)"
                  (click)="eggs.toggleShown(each.familiar)"
                >
                  {{ eggs.isShown(each.familiar) ? 'Show the usual colour' : 'Show this colour' }}
                </button>
              </div>
            </li>
          }
        </ul>
      </details>
    }
  `,
})
export class EggNest {
  protected readonly game = inject(GameService);
  protected readonly eggs = inject(EggService);
  protected readonly size = NEST_SIZE;
  protected readonly hatchSeconds = HATCH_SECONDS;
  protected readonly total = RARE_COLOURS.length;
  protected readonly drawing = EGG_DRAWING;
  protected readonly rareNotes: Record<FamiliarId, string> = RARE_NOTES;
  protected readonly youngNotes: Record<FamiliarId, string> = YOUNG_NOTES;

  protected from({ place }: Egg): string {
    return PLACES.find(({ id }) => id === place)!.name.replace(/^The/, 'the');
  }
}

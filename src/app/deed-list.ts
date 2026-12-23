import { Component, computed, effect, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { DEEDS, Deed } from './deeds.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';

/** The deeds: goals beside the story that give small bonuses or folios. The done ones fold away. */
@Component({
  imports: [AmountPipe],
  selector: 'app-deed-list',
  styles: `
    ul {
      display: grid;
      gap: 0.5rem;
      max-width: 38rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.125rem 0.75rem;
      padding: 0.625rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: 6px;
      font-variant-numeric: tabular-nums;
    }
    li span:nth-of-type(n + 2) {
      color: var(--muted);
    }
    li span:nth-of-type(odd) {
      text-align: right;
    }
    li .reward {
      color: #cfa8ff;
    }
    .done {
      border-color: var(--accent);
    }
    .done strong {
      color: var(--accent);
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
  `,
  template: `
    <h2>Deeds: {{ prestige.deedsDone().length }} done</h2>
    <p class="hint">
      Each deed pays out once, and you keep the reward through every rewrite.
      @if (prestige.rewrites() === 0) {
        Harder ones appear once you have rewritten the myth.
      } @else {
        The ones with a time limit count from your next rewrite.
      }
    </p>
    <ul>
      @for (deed of toDo(); track deed.id) {
        <li>
          <strong>{{ deed.name }}</strong>
          <span class="reward">{{ reward(deed) }}</span>
          <span>{{ deed.description }}</span>
          <span>{{ have(deed) | amount }} / {{ deed.goal | amount }}</span>
        </li>
      }
    </ul>
    @if (done().length > 0) {
      <details [open]="showDone">
        <summary>Done</summary>
        <ul>
          @for (deed of done(); track deed.id) {
            <li class="done">
              <strong>{{ deed.name }}</strong>
              <span class="reward">{{ reward(deed) }}</span>
              <span>{{ deed.description }}</span>
            </li>
          }
        </ul>
      </details>
    }
  `,
})
export class DeedList {
  private readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  /** Opens the list of done deeds for a player who came to see a new one. */
  protected readonly showDone = this.prestige.hasNewDeeds();

  /** The newest first. */
  protected readonly done = computed(() =>
    [...this.prestige.deedsDone()].reverse().map((id) => DEEDS.find((deed) => deed.id === id)!),
  );
  /** The deeds with folios wait for the first rewrite, because folios are no use before it. */
  protected readonly toDo = computed(() =>
    DEEDS.filter(
      ({ id, bonus }) =>
        !this.prestige.deedsDone().includes(id) && (bonus || this.prestige.rewrites() > 0),
    ),
  );

  constructor() {
    effect(() => this.prestige.deedsSeen.set(this.prestige.deedsDone().length));
  }

  protected have(deed: Deed): number {
    return Math.min(deed.goal, deed.have(this.game.deedState()));
  }

  protected reward({ bonus, folios }: Deed): string {
    return bonus?.text ?? (folios === 1 ? '1 folio' : `${folios} folios`);
  }
}

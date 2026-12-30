import { Component, computed, effect, inject } from '@angular/core';
import { AnimationService } from './animation.service';
import { AttributeService } from './attribute.service';
import { About } from './about';
import { AmountPipe } from './amount.pipe';
import { DEEDS, Deed } from './deeds.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { PrestigeService } from './prestige.service';

/** The deeds: goals beside the story that give small bonuses or folios. The done ones fold away. */
@Component({
  imports: [About, AmountPipe, PictureComponent],
  selector: 'app-deed-list',
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
      gap: 0.5rem;
      max-width: var(--game-width);
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      position: relative;
      overflow: hidden;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 0.125rem 0.75rem;
      align-items: center;
      padding: 0.625rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-variant-numeric: tabular-nums;
    }
    li span {
      color: var(--muted);
    }
    .count {
      text-align: right;
    }
    /* Along the bottom edge, where it takes no room. */
    progress {
      position: absolute;
      inset: auto 0 0;
      width: 100%;
      height: 0.25rem;
      border-radius: 0;
    }
    .well {
      grid-row: 1 / 4;
    }
    .description,
    .reward {
      grid-column: 2 / -1;
    }
    strong {
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.2;
    }
    li .reward {
      color: var(--bonus);
    }
    .done {
      border-color: #f4bd5859;
      background: linear-gradient(100deg, #f4bd5821, transparent 60%), var(--surface);
    }
    .done strong::before {
      content: '★ ';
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
    <app-about topic="deeds">
      Each deed pays out once, and you keep the reward through every rewrite.
      @if (prestige.rewrites() === 0) {
        Harder ones appear once you have rewritten the myth.
      } @else {
        The ones with a time limit count from your next rewrite.
      }
    </app-about>
    <ul>
      @for (deed of toDo(); track deed.id) {
        <li>
          <app-picture class="well" [of]="picture(deed)" />
          <strong>{{ deed.name }}</strong>
          <span class="count">{{ have(deed) | amount }} / {{ deed.goal | amount: 'round' }}</span>
          <span class="description">{{ deed.description }}</span>
          <span class="reward">{{ reward(deed) }}</span>
          <progress aria-hidden="true" [value]="have(deed)" [max]="deed.goal"></progress>
        </li>
      }
    </ul>
    @if (done().length > 0) {
      <details [open]="showDone">
        <summary>Done</summary>
        <ul>
          @for (deed of done(); track deed.id) {
            <li class="done">
              <app-picture class="well" [of]="picture(deed)" />
              <strong>{{ deed.name }}</strong>
              <span class="description">{{ deed.description }}</span>
              <span class="reward">{{ reward(deed) }}</span>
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
  private readonly attributes = inject(AttributeService);
  private readonly animation = inject(AnimationService);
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
        !this.prestige.deedsDone().includes(id) &&
        (bonus || this.prestige.rewrites() > 0) &&
        (this.attributes.isOpen() || !id.startsWith('stair')) &&
        (this.animation.isOpen() || !id.startsWith('tools')),
    ),
  );

  constructor() {
    effect(() => this.prestige.deedsSeen.set(this.prestige.deedsDone().length));
  }

  protected have(deed: Deed): number {
    // Gardens and camps make parts of a material. Nobody has done 748.8 of something, so round down.
    return Math.min(deed.goal, Math.floor(deed.have(this.game.deedState())));
  }

  /** What the deed gives: a bonus, or folios for the book. */
  protected picture({ bonus }: Deed): PictureId {
    return bonus?.effect ?? 'leads';
  }

  protected reward({ bonus, folios }: Deed): string {
    return bonus?.text ?? (folios === 1 ? '1 folio' : `${folios} folios`);
  }
}

import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, effect, inject, untracked } from '@angular/core';
import { AnimationService } from './animation.service';
import { AttributeService } from './attribute.service';
import { About } from './about';
import { AmountPipe } from './amount.pipe';
import { DEEDS, Deed, isAboutGods } from './deeds.data';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { PrestigeService } from './prestige.service';
import { ScreenService } from './screen.service';

/** How many of the nearest deeds a phone shows before the rest. */
const NEAREST = 8;

/** The deeds: goals beside the story that give small bonuses or folios. The done ones fold away. */
@Component({
  imports: [About, AmountPipe, NgTemplateOutlet, PictureComponent],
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
    <ng-template #cards let-deeds>
      <ul>
        @for (deed of deeds; track deed.id) {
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
    </ng-template>
    <ng-container [ngTemplateOutlet]="cards" [ngTemplateOutletContext]="{ $implicit: nearest() }" />
    @if (further().length > 0) {
      <details>
        <summary>Further away ({{ further().length }})</summary>
        <ng-container
          [ngTemplateOutlet]="cards"
          [ngTemplateOutletContext]="{ $implicit: further() }"
        />
      </details>
    }
    @if (done().length > 0) {
      <details [open]="showDone">
        <summary>Done ({{ done().length }})</summary>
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
  private readonly divinity = inject(DivinityService);
  private readonly screen = inject(ScreenService);
  /** Opens the list of done deeds for a player who came to see a new one. */
  protected readonly showDone = this.prestige.hasNewDeeds();

  /** The newest first. */
  protected readonly done = computed(() =>
    [...this.prestige.deedsDone()].reverse().map((id) => DEEDS.find((deed) => deed.id === id)!),
  );
  /** The deeds with folios wait for the first rewrite, because folios are no use before it. */
  protected readonly toDo = computed(() =>
    DEEDS.filter((deed) => {
      const { id, bonus } = deed;
      return (
        !this.prestige.deedsDone().includes(id) &&
        (bonus || this.prestige.rewrites() > 0) &&
        (this.attributes.isOpen() || !id.startsWith('stair')) &&
        (this.animation.isOpen() || !id.startsWith('tools')) &&
        (this.divinity.isLater() || !isAboutGods(deed))
      );
    }),
  );

  /** How near each deed was when the player came here. It would be hard to read a list that moves. */
  private readonly nearness = untracked(() => {
    const state = this.game.deedState();
    return new Map(DEEDS.map((deed) => [deed.id, deed.have(state) / deed.goal]));
  });
  /** A phone has the nearest first, because the whole list is a dozen screens long there. */
  private readonly inOrder = computed(() =>
    this.screen.phone()
      ? [...this.toDo()].sort((a, b) => this.nearness.get(b.id)! - this.nearness.get(a.id)!)
      : this.toDo(),
  );
  protected readonly nearest = computed(() =>
    this.screen.phone() ? this.inOrder().slice(0, NEAREST) : this.inOrder(),
  );
  protected readonly further = computed(() => this.inOrder().slice(this.nearest().length));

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

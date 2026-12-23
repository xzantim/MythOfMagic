import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { DEEDS } from './deeds.data';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';

/** The deeds: goals beside the story that give verses. The ones still to do come first. */
@Component({
  imports: [AmountPipe],
  selector: 'app-deed-list',
  styles: `
    h2 {
      margin-top: 2rem;
    }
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
    .done {
      border-color: var(--accent);
    }
    .done strong {
      color: var(--accent);
    }
  `,
  template: `
    <h2>Deeds: {{ prestige.deedsDone().length }} of {{ deeds().length }}</h2>
    <p class="hint">Each one gives verses, once. The quick ones count from your next rewrite.</p>
    <ul>
      @for (deed of deeds(); track deed.id) {
        <li [class.done]="deed.done">
          <strong>{{ deed.name }}</strong>
          <span>{{ deed.verses }} {{ deed.verses === 1 ? 'verse' : 'verses' }}</span>
          <span>{{ deed.description }}</span>
          <span>{{
            deed.done ? 'Done' : (deed.have | amount) + ' / ' + (deed.goal | amount)
          }}</span>
        </li>
      }
    </ul>
  `,
})
export class DeedList {
  private readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly deeds = computed(() => {
    const state = this.game.deedState();
    return DEEDS.map((deed) => ({
      ...deed,
      done: this.prestige.deedsDone().includes(deed.id),
      have: Math.min(deed.goal, deed.have(state)),
    })).sort((a, b) => Number(a.done) - Number(b.done));
  });
}

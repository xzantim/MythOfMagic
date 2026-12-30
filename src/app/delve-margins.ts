import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { MARGIN_NOTES, MarginNote, notePrice, noteText } from './delve-margins.data';
import { DelveService } from './delve.service';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { LAMPBLACK_DRAWING } from './trophy-drawings.data';

/** Where the player spends lampblack: notes in the margins of what they already do. */
@Component({
  imports: [DecimalPipe, PictureComponent],
  selector: 'app-delve-margins',
  styles: `
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
      gap: 0.75rem;
      margin: 0 0 1rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      gap: 0.375rem;
      align-content: start;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-variant-numeric: tabular-nums;
    }
    h3,
    p {
      margin: 0;
    }
    h3 {
      font-family: var(--story-font);
      font-size: 1.25rem;
      line-height: 1.2;
    }
    .quote {
      font-family: var(--story-font);
    }
    .muted {
      color: var(--muted);
    }
    .have {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      margin-bottom: 0.5rem;
      font-size: 1.125rem;
    }
    .have app-picture {
      width: 2rem;
      height: 2rem;
    }
    button {
      justify-self: start;
      margin-top: 0.25rem;
    }
  `,
  template: `
    <h2>Notes in the margins</h2>
    <p class="have">
      <app-picture [of]="picture" />
      <strong>{{ delve.lampblack() | number }} lampblack</strong>
    </p>
    <p class="hint">
      The monsters were drawn with lampblack, and they leave some behind on every floor. Isaura
      wrote with it in the margins of nearly everything, and so can you. These notes are permanent,
      even in a new book. Each line you add raises the price of the next one, whichever note it’s
      for.
    </p>
    <ul>
      @for (note of notes; track note.id) {
        @let ranks = delve.ranks()[note.id] ?? 0;
        <li>
          <h3>{{ note.name }}</h3>
          <span class="muted"
            >{{ note.where }} · {{ ranks }} {{ ranks === 1 ? 'line' : 'lines' }}</span
          >
          <p class="quote">{{ note.text }}</p>
          @if (ranks > 0) {
            <p class="bonus">{{ textOf(note, ranks) }}</p>
          }
          <p>With the next line: {{ textOf(note, ranks + 1) }}</p>
          <button
            type="button"
            [class.special]="canPay()"
            [disabled]="!canPay()"
            [attr.aria-label]="'Add a line to ' + note.name + ' for ' + price() + ' lampblack'"
            (click)="write(note)"
          >
            Add a line: {{ price() | number }} lampblack
          </button>
        </li>
      }
    </ul>
  `,
})
export class DelveMargins {
  protected readonly delve = inject(DelveService);
  private readonly game = inject(GameService);
  protected readonly notes = MARGIN_NOTES;
  protected readonly picture = LAMPBLACK_DRAWING;

  protected readonly price = computed(() =>
    notePrice(Object.values(this.delve.ranks()).reduce((sum, ranks) => sum + ranks, 0)),
  );
  protected readonly canPay = computed(() => this.delve.lampblack() >= this.price());

  protected textOf(note: MarginNote, ranks: number): string {
    return noteText(note, this.delve.noteWith(note.id, ranks));
  }

  protected write(note: MarginNote): void {
    if (!this.delve.improve(note.id, this.price())) return;
    const text = this.textOf(note, this.delve.ranks()[note.id]!);
    this.game.addLog(`You add a line to “${note.name}” (${text}, permanently).`);
    this.game.save();
  }
}

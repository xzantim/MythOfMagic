import { Component, computed, inject } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { GameService } from './game.service';
import { TimePipe } from './time.pipe';

/** How many materials show before the player asks for all of them. */
const MATERIALS_SHOWN = 4;

/** What the player gained while they were away. It stays until they close it. */
@Component({
  imports: [AmountPipe, TimePipe],
  selector: 'app-welcome-back',
  styles: `
    section {
      display: grid;
      gap: 0.5rem;
      max-width: 38rem;
      margin: 0.75rem;
      padding: 1rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: linear-gradient(#f4bd581f, transparent 7rem), var(--surface);
      box-shadow: var(--lift);
      font-variant-numeric: tabular-nums;
    }
    h2,
    p,
    ul {
      margin: 0;
    }
    ul {
      display: grid;
      gap: 0.25rem;
      padding: 0;
      list-style: none;
    }
    li {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
    }
    li span:first-child {
      color: var(--muted);
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
  `,
  template: `
    @if (game.awayReport(); as report) {
      <section aria-label="While you were away">
        <h2>Welcome back. You were away for {{ report.seconds | time }}.</h2>
        @if (report.chapters > 0) {
          <p class="bonus">
            {{ report.chapters === 1 ? 'A new chapter is' : report.chapters + ' new chapters are' }}
            waiting on the Story tab.
          </p>
        }
        @for (name of report.familiars; track name) {
          <p class="bonus">{{ name }} has found you. See your new familiar on the Equipment tab.</p>
        }
        @for (name of report.travellers; track name) {
          <p class="bonus">{{ name }} is back from a trip and waiting on the Equipment tab.</p>
        }
        <ul>
          @for (level of report.levels; track level.name) {
            <li>
              <span>{{ level.name }}</span>
              <span class="bonus">level {{ level.from }} to {{ level.to }}</span>
            </li>
          }
          @if (report.mana > 0) {
            <li>
              <span>Mana{{ report.manaFull ? ' (full)' : '' }}</span>
              <span>{{ report.mana | amount }} made</span>
            </li>
          }
          @for (material of best(); track material.name) {
            <li>
              <span>{{ material.name }}{{ material.full ? ' (full)' : '' }}</span
              ><span>+{{ material.gained | amount }}</span>
            </li>
          }
        </ul>
        @if (rest().length > 0) {
          <details>
            <summary>{{ rest().length }} more materials</summary>
            <ul>
              @for (material of rest(); track material.name) {
                <li>
                  <span>{{ material.name }}{{ material.full ? ' (full)' : '' }}</span
                  ><span>+{{ material.gained | amount }}</span>
                </li>
              }
            </ul>
          </details>
        }
        @if (anyFull()) {
          <p class="hint">
            Some of your stores filled up, and the rest didn’t fit. You can make them bigger under
            Stores on the Buildings tab.
          </p>
        }
        @if (report.task; as task) {
          @if (!task.stillWorking) {
            <p class="risky">
              Your last task, {{ task.name }}, ended {{ task.idleSeconds | time }} ago. You have
              been idle since.
            </p>
          }
        } @else {
          <p class="hint">
            You left without a task. If you start one before you go, it carries on while you are
            away.
          </p>
        }
        <button type="button" (click)="game.awayReport.set(null)">Carry on</button>
      </section>
    }
  `,
})
export class WelcomeBack {
  protected readonly game = inject(GameService);
  private readonly materials = computed(() => this.game.awayReport()?.materials ?? []);
  protected readonly anyFull = computed(
    () => this.game.awayReport()?.manaFull || this.materials().some(({ full }) => full),
  );
  protected readonly best = computed(() => this.materials().slice(0, MATERIALS_SHOWN));
  protected readonly rest = computed(() => this.materials().slice(MATERIALS_SHOWN));
}

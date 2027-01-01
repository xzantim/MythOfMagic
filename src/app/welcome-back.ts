import { Component, ElementRef, computed, effect, inject, viewChild } from '@angular/core';
import { PercentPipe } from '@angular/common';
import { AmountPipe } from './amount.pipe';
import { AWAY_SPEED } from './away.data';
import { FullNote } from './full-note';
import { RESOURCE_NAMES } from './game.data';
import { GainText } from './gain-text';
import { GameService } from './game.service';
import { TimePipe } from './time.pipe';
import { VisitWeek } from './visit-week';

/** How many materials show before the player asks for all of them. */
const MATERIALS_SHOWN = 4;

/**
 * What the player gained while they were away, in a dialog over the page. It stays until they close it.
 * If the game needs a while to work that out, the dialog shows how far it is.
 */
@Component({
  imports: [FullNote, AmountPipe, GainText, PercentPipe, TimePipe, VisitWeek],
  selector: 'app-welcome-back',
  styles: `
    dialog {
      box-sizing: border-box;
      width: min(30rem, 100vw - 1.5rem);
      padding: 1.5rem 1.5rem 0;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: linear-gradient(#f4bd5814, transparent 8rem), var(--surface);
      box-shadow: 0 12px 48px #000000cc;
      color: var(--text);
    }
    /* The dialog itself has the focus when it opens, and it has a gold edge already. */
    dialog:focus-visible {
      outline: none;
    }
    dialog::backdrop {
      background: #060c12cc;
    }
    /* The gold line goes round everything in here, not only what is in view. */
    .inside::before {
      inset: -0.9375rem -0.9375rem 0.3125rem;
      z-index: 1;
    }
    .inside {
      display: grid;
      gap: 0.75rem;
      font-variant-numeric: tabular-nums;
    }
    /* Stays in view when there is so much news that the dialog scrolls. */
    .end {
      position: sticky;
      bottom: 0;
      display: grid;
      padding-bottom: 1.5rem;
      background: var(--surface);
    }
    h2,
    p,
    ul {
      margin: 0;
    }
    h2 {
      font-size: 1.5rem;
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
    .busy {
      padding-bottom: 1.5rem;
    }
    progress {
      width: 100%;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
  `,
  template: `
    <!-- Escape closes it too. A tap beside it doesn't, because the news would be gone. -->
    <dialog
      #dialog
      aria-labelledby="away-title"
      (cancel)="keepOpen($event)"
      (close)="game.awayReport.set(null)"
    >
      @if (game.catchUp(); as catchUp) {
        <div class="inside framed busy">
          <h2 id="away-title">Welcome back. You were away for {{ catchUp.seconds | time }}.</h2>
          <p>That’s a lot of work to add up. It takes a moment.</p>
          <progress
            aria-label="How much is added up"
            [value]="1 - catchUp.left / catchUp.seconds"
          ></progress>
        </div>
      } @else if (game.awayReport(); as report) {
        <div class="inside framed">
          <h2 id="away-title">Welcome back. You were away for {{ report.seconds | time }}.</h2>
          <p class="hint">
            @if (report.hasStopped) {
              Your work stopped after {{ mostHours() }} hours. While the game is closed, tasks,
              Magic and buildings work at {{ speed | percent }} speed, and only for that long.
            } @else {
              While the game is closed, tasks, Magic and buildings work at
              {{ speed | percent }} speed, for up to {{ mostHours() }} hours.
            }
          </p>
          @if (report.visit; as visit) {
            <app-visit-week />
            @if (visit.gift) {
              <p class="bonus">Your gift: <app-gain-text [text]="visit.gift" />.</p>
            }
            @if (visit.reward) {
              <p class="bonus">Today’s reward: <app-gain-text [text]="visit.reward" />.</p>
            }
            @if (visit.title; as title) {
              <p class="bonus">
                New title: {{ title.name }} ({{ title.rewardText }}, permanently). See it on the
                Story tab.
              </p>
            }
          }
          @if (report.chapters > 0) {
            <p class="bonus">
              {{
                report.chapters === 1 ? 'A new chapter is' : report.chapters + ' new chapters are'
              }}
              waiting on the Story tab.
            </p>
          }
          @for (name of report.familiars; track name) {
            <p class="bonus">
              {{ name }} has found you. See your new familiar on the Equipment tab.
            </p>
          }
          @for (name of report.plants; track name) {
            <p class="bonus">Something new has grown in your garden: {{ name }}.</p>
          }
          @if (report.eggs > 0) {
            <p class="bonus">
              {{ report.eggs === 1 ? 'An egg is' : report.eggs + ' eggs are' }} ready to hatch. See
              Familiars on the Equipment tab.
            </p>
          }
          @for (each of report.tools; track each.name) {
            <p class="bonus">
              Your tools made {{ each.made | amount }} {{ each.name.toLowerCase() }}.
            </p>
          }
          @if (report.cartLoads > 0) {
            <p class="bonus">
              Your carts took {{ report.cartLoads | amount }}
              {{ report.cartLoads === 1 ? 'load' : 'loads' }} to the valley, to make room.
            </p>
          }
          @for (name of report.travellers; track name) {
            <p class="bonus">{{ name }} is back from a trip and waiting on the Explore tab.</p>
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
                <span
                  ><app-gain-text [text]="material.name" />{{
                    material.full ? ' (full)' : ''
                  }}</span
                ><span>+{{ material.gained | amount }}</span>
              </li>
            }
          </ul>
          @if (rest().length > 0) {
            <details>
              <summary>
                {{ rest().length }} more {{ rest().length === 1 ? 'material' : 'materials' }}
              </summary>
              <ul>
                @for (material of rest(); track material.name) {
                  <li>
                    <span
                      ><app-gain-text [text]="material.name" />{{
                        material.full ? ' (full)' : ''
                      }}</span
                    ><span>+{{ material.gained | amount }}</span>
                  </li>
                }
              </ul>
            </details>
          }
          @if (anyFull()) {
            <p class="hint">
              Some of your stores filled up. You can make them bigger under Stores on the Buildings
              tab.
            </p>
          }
          @if (report.waited; as waited) {
            <app-full-note [of]="waited.id">
              Your work waited for {{ waited.seconds | time }}, because you had no room for more
              {{ names[waited.id].toLowerCase() }}.
            </app-full-note>
          }
          @if (report.task; as task) {
            @if (!task.stillWorking) {
              <p class="risky">
                Your last task, {{ task.name }}, ended {{ task.idleSeconds | time }} ago. You have
                been idle since.
              </p>
            }
          } @else if (!report.hadSideTask && report.tools.length === 0) {
            <p class="hint">
              You left without a task. If you start one before you go, it carries on while you are
              away.
            </p>
          }
          <div class="end">
            <button type="button" class="special" (click)="game.awayReport.set(null)">
              Carry on
            </button>
          </div>
        </div>
      }
    </dialog>
  `,
})
export class WelcomeBack {
  protected readonly game = inject(GameService);
  protected readonly speed = AWAY_SPEED;
  protected readonly names = RESOURCE_NAMES;
  protected readonly mostHours = computed(() => this.game.mostAwaySeconds() / 3_600);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly materials = computed(() => this.game.awayReport()?.materials ?? []);
  protected readonly anyFull = computed(
    () => this.game.awayReport()?.manaFull || this.materials().some(({ full }) => full),
  );
  protected readonly best = computed(() => this.materials().slice(0, MATERIALS_SHOWN));
  protected readonly rest = computed(() => this.materials().slice(MATERIALS_SHOWN));

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      const hasNews = this.game.awayReport() !== null || this.game.catchUp() !== null;
      // The tests run without a real browser, which has no dialogs.
      if (hasNews && !dialog.open) dialog.showModal?.();
      if (!hasNews && dialog.open) dialog.close();
    });
  }

  /** There's nothing to go back to while the game is still adding things up. */
  protected keepOpen(event: Event): void {
    if (this.game.catchUp()) event.preventDefault();
  }
}

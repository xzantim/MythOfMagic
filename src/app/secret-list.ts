import { Component, computed, inject, signal } from '@angular/core';
import { About } from './about';
import { SECRET_COUNT, SecretService } from './secret.service';
import { SECRETS } from './secrets.data';

/** The secrets that the player has found, the newest first. The others only have a clue. */
@Component({
  imports: [About],
  selector: 'app-secret-list',
  styles: `
    .texts {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 22rem), 1fr));
      gap: 0.5rem 0.75rem;
      align-items: start;
      max-width: var(--game-width);
    }
    details {
      border: 1px solid var(--line);
      border-left: 3px solid var(--accent);
      border-radius: 4px;
      background: linear-gradient(100deg, #f4bd5814, transparent 60%), var(--surface);
    }
    summary {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      min-height: 44px;
      padding: 0 0.75rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.25;
      cursor: pointer;
    }
    summary::before {
      content: var(--arrow-right);
    }
    details[open] > summary::before {
      content: var(--arrow-down);
    }
    .new {
      margin-left: auto;
      padding: 0.0625rem 0.5rem;
      border-radius: 999px;
      background: var(--chosen);
      color: var(--bonus);
      font-family: system-ui, sans-serif;
      font-size: 0.8125rem;
    }
    details p,
    .clue {
      margin: 0;
      padding: 0.25rem 1rem 0.625rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.55;
    }
    .clue {
      max-width: 38rem;
      padding-inline: 0;
    }
    section {
      margin-top: 1.5rem;
    }
  `,
  template: `
    <h2>Secrets: {{ found().length }} of {{ total }}</h2>
    <app-about topic="secrets">
      Now and then something odd happens because you did something odd. Secrets don’t give you
      anything except a story, so there’s no need to hunt for them.
    </app-about>
    <div class="texts">
      @for (secret of found(); track secret.id) {
        <details (toggle)="opened($event, secret.id)">
          <summary>
            {{ secret.title }}
            @if (secrets.isNew(secret.id)) {
              <span class="new">New</span>
            }
          </summary>
          @for (paragraph of secret.text; track $index) {
            <p>{{ paragraph }}</p>
          }
        </details>
      }
    </div>
    @if (missing().length > 0) {
      <section>
        <h2>Still to find: {{ missing().length }}</h2>
        @if (clue(); as clue) {
          <p class="clue" role="status">{{ clue }}</p>
        }
        <button type="button" (click)="next()">
          {{ clue() ? 'Another clue' : 'Give me a clue' }}
        </button>
      </section>
    }
  `,
})
export class SecretList {
  protected readonly secrets = inject(SecretService);
  protected readonly total = SECRET_COUNT;
  protected readonly found = computed(() =>
    this.secrets
      .found()
      .flatMap((id) => SECRETS.filter((secret) => secret.id === id))
      .reverse(),
  );
  protected readonly missing = computed(() =>
    SECRETS.filter(({ id }) => !this.secrets.found().includes(id)),
  );
  private readonly clueId = signal<string | null>(null);
  /** Goes away once the player has found what it is about. */
  protected readonly clue = computed(
    () => this.missing().find(({ id }) => id === this.clueId())?.clue ?? null,
  );

  /** Shows a clue to another secret, so that asking often enough shows them all. */
  protected next(): void {
    const missing = this.missing();
    const last = missing.findIndex(({ id }) => id === this.clueId());
    const start = last < 0 ? Math.floor(Math.random() * missing.length) : last + 1;
    this.clueId.set(missing[start % missing.length].id);
  }

  protected opened(event: Event, id: string): void {
    if ((event.target as HTMLDetailsElement).open) this.secrets.markRead(id);
  }
}

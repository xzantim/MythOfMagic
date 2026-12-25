import { Component, computed, input } from '@angular/core';
import { CHALLENGES } from './challenges.data';
import { MAKERS } from './makers.data';
import { PATHS } from './paths.data';
import { Telling } from './tellings.data';

/** What one of Linnet's tellings is made of, and what each part of it changes. */
@Component({
  selector: 'app-telling-rules',
  styles: `
    :host {
      display: grid;
      gap: 0.5rem;
      color: var(--muted);
      font-size: 0.875rem;
      line-height: 1.35;
    }
    strong {
      display: block;
      color: var(--text);
    }
  `,
  template: `
    @for (part of parts(); track part.name) {
      <span>
        <strong>{{ part.name }}</strong>
        {{ part.text }}
      </span>
    }
  `,
})
export class TellingRules {
  readonly telling = input.required<Telling>();
  protected readonly parts = computed(() => {
    const { path, challenge, rank, maker } = this.telling();
    const way = PATHS.find(({ id }) => id === path)!;
    const trial = CHALLENGES.find(({ id }) => id === challenge)!;
    const told = MAKERS.find(({ id }) => id === maker)!;
    return [
      { name: `${way.name} path`, text: `${way.description} ${way.rule}` },
      { name: `${trial.name}, rank ${rank}`, text: trial.ranks[rank - 1].description },
      {
        name: `The way of ${told.name.replace(/^The/, 'the')}`,
        text: `${told.description} ${told.rule}`,
      },
    ];
  });
}

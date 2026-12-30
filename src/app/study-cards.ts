import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { countOf, PrestigeService } from './prestige.service';
import { MAX_STUDY_LEVEL, PACT_FACTOR, SCHOOLS, STUDIES, STUDY_STEP, Study } from './studies.data';
import { PictureComponent } from './picture';
import { Price } from './price';

/** The Studies area: levels to buy with footnotes, and the pacts with schools. */
@Component({
  imports: [DecimalPipe, PictureComponent, Price],
  selector: 'app-study-cards',
  styles: `
    .buttons,
    .school {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: center;
    }
    .buttons {
      margin-bottom: 1.5rem;
    }
    h3 {
      margin: 0;
    }
    .school {
      margin: 1.5rem 0 0.75rem;
    }
    .school button.active {
      border-color: var(--accent);
      background: var(--chosen);
    }
  `,
  template: `
    <h2>Studies: {{ countOf(prestige.footnotes(), 'footnote') }}</h2>
    @if (prestige.unlocks().studies === 0) {
      <p class="hint">
        When a telling gives more words than you can keep as folios, the rest become footnotes. Buy
        Studies in the Index to use them.
      </p>
    } @else {
      <p class="hint">
        You keep your study levels when you rewrite, but you recall them one at a time.
        @if (prestige.recalled(); as level) {
          You have recalled up to level {{ level }}.
        }
        @if (minutesToRecall(); as minutes) {
          Level {{ prestige.recalled() + 1 }} comes back to you in {{ minutes | number: '1.0-0' }}m.
        }
      </p>
      <p class="hint">
        A pact makes one school’s studies twice as strong. You can change it whenever you like.
      </p>
      <div class="buttons">
        <button
          type="button"
          [disabled]="!prestige.canRaiseLowest()"
          (click)="prestige.raiseLowest()"
        >
          Spread the footnotes evenly
        </button>
      </div>
      @for (school of schools(); track school.id) {
        @let pact = prestige.hasPact(school.id);
        <div class="school">
          <h3>{{ school.name }}</h3>
          <button
            type="button"
            [class.active]="pact"
            [attr.aria-label]="'Make a pact with the ' + school.name"
            [attr.aria-pressed]="pact"
            (click)="prestige.makePact(school.id)"
          >
            {{ pact ? 'Pact made' : 'Make a pact' }}
          </button>
        </div>
        <div class="cards">
          @for (study of school.studies; track study.id) {
            @let cost = prestige.raiseCost(study);
            <button
              type="button"
              class="card"
              [class.active]="cost === null"
              [disabled]="!prestige.canRaise(study)"
              (click)="prestige.raise(study)"
            >
              <span class="card-top">
                <app-picture class="well" [of]="study.effect" />
                <span class="card-name">
                  {{ study.name }} ({{ prestige.studies()[study.id] }}/{{ maxLevel }})
                </span>
              </span>
              <span class="gives">
                <span class="caption">You get</span>
                <span>
                  {{ shown(study, step * (pact ? pactFactor : 1)) }} {{ study.text }}
                  @if (cost === null) {
                    each level
                  }
                </span>
                <span class="now">{{ shown(study, prestige.studyBonus(study)) }} so far</span>
              </span>
              @if (cost === null) {
                <span>Complete</span>
              } @else {
                <app-price [amount]="cost" [have]="prestige.footnotes()" one="footnote" />
              }
            </button>
          }
        </div>
      }
    }
  `,
})
export class StudyCards {
  protected readonly countOf = countOf;
  protected readonly prestige = inject(PrestigeService);
  protected readonly maxLevel = MAX_STUDY_LEVEL;
  protected readonly step = STUDY_STEP;
  protected readonly pactFactor = PACT_FACTOR;

  /** A bonus as text. A cost is divided by it, so that one shows how much it takes off. */
  protected shown({ isCost }: Study, bonus: number): string {
    const share = isCost ? 1 - 1 / (1 + bonus) : bonus;
    return `${isCost ? '−' : '+'}${Math.round(share * 100)}%`;
  }

  /** The schools, each with its studies. */
  protected readonly schools = computed(() =>
    SCHOOLS.map((school) => ({
      ...school,
      studies: STUDIES.filter((study) => study.school === school.id),
    })),
  );
  /** Whole minutes until the player recalls the next level, or null when they recall all the bought ones. */
  protected readonly minutesToRecall = computed(() => {
    const seconds = this.prestige.secondsToRecall();
    return seconds === Infinity ? null : Math.ceil(seconds / 60);
  });
}

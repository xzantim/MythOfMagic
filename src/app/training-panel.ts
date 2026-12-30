import { DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { About } from './about';
import { AttributeService } from './attribute.service';
import { ATTRIBUTE_TEXTS, LUCK_SIGNS } from './attribute-texts.data';
import { ATTRIBUTES, Attribute, KEPT_SHARE, OTHER_POINTS, attributeBonus } from './attributes.data';
import { GameService } from './game.service';
import { PictureComponent } from './picture';
import { PrestigeService } from './prestige.service';

/** The Training area of the Character tab: what the player is like, and what they do about it. */
@Component({
  imports: [About, DecimalPipe, PictureComponent],
  selector: 'app-training-panel',
  styles: `
    :host {
      display: block;
      max-width: var(--game-width);
      margin-bottom: 1.5rem;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
      gap: 0.75rem;
      margin: 0 0 1rem;
      padding: 0;
      list-style: none;
    }
    li,
    .shape {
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
    li.active {
      border-color: var(--accent);
    }
    p {
      margin: 0;
    }
    .top {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      gap: 0 0.75rem;
      align-items: center;
    }
    h3 {
      margin: 0;
      font-family: var(--story-font);
      font-size: 1.375rem;
    }
    .level {
      font-size: 1.375rem;
      font-weight: 700;
    }
    progress {
      width: 100%;
    }
    .muted {
      color: var(--muted);
    }
    li button {
      margin-top: 0.25rem;
    }
    .shape {
      max-width: 34.5rem;
      margin-bottom: 1rem;
    }
    .bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.25rem 0.5rem;
    }
    .bar progress {
      grid-column: 1 / -1;
      height: 0.75rem;
    }
    .health {
      color: var(--warning);
    }
    .stamina {
      color: var(--bonus);
    }
  `,
  template: `
    <h2>Training</h2>
    <app-about topic="training">
      Choose one kind of training. It carries on alongside your tasks, even while you’re away, and
      the other four attributes improve a little too. Training helps you most on the Long Stair, but
      it also gives you small bonuses everywhere else. When you rewrite the myth, you keep
      {{ kept }}% of each level.
    </app-about>

    <div class="shape">
      <div class="bar">
        <span>Health</span>
        <span>
          {{ attributes.health() * attributes.mostHealth() | number: '1.0-0' }} of
          {{ attributes.mostHealth() }}
        </span>
        <progress class="health" aria-label="Health" [value]="attributes.health()"></progress>
      </div>
      <div class="bar">
        <span>Stamina</span>
        <span>
          {{ attributes.stamina() * attributes.mostStamina() | number: '1.0-0' }} of
          {{ attributes.mostStamina() }}
        </span>
        <progress class="stamina" aria-label="Stamina" [value]="attributes.stamina()"></progress>
      </div>
      <button type="button" [disabled]="!attributes.canPush()" (click)="game.pushTraining()">
        Push yourself
      </button>
      @if (hasHourglass()) {
        <p class="bonus">The Hourglass ritual makes your training twice as fast.</p>
      }
      <p class="muted">
        Uses up all your stamina for up to 10 minutes’ worth of training at once. You need at least
        a quarter of your stamina to do it.
      </p>
    </div>

    <ul>
      @for (each of list; track each.id) {
        @let words = texts[each.id];
        @let isActive = attributes.regimen() === each.id;
        @let extra = attributes.gear()[each.id];
        <li [class.active]="isActive">
          <div class="top">
            <app-picture class="well" [of]="words.picture" />
            <h3 [attr.data-tour]="$first ? 'regimens' : null">{{ each.name }}</h3>
            <span class="level">{{ attributes.totals()[each.id] }}</span>
          </div>
          <p>{{ words.text }}</p>
          <progress
            [attr.aria-label]="'Progress of ' + each.name"
            [value]="attributes.progress(each.id)"
          ></progress>
          <p class="muted">
            Trained: {{ attributes.levels()[each.id] }} of {{ attributes.limit() }}
            @if (extra > 0) {
              <span class="bonus">+{{ extra }} from what you wear</span>
            }
            @for (other of attributes.others(); track $index) {
              @if (other.id === each.id) {
                <span class="bonus">+{{ points }} from {{ sourceName(other.name) }}</span>
              }
            }
          </p>
          <p>{{ words.onStair }}</p>
          <p class="bonus">{{ gives(each) }}</p>
          <button
            type="button"
            [class.active]="isActive"
            [attr.aria-pressed]="isActive"
            (click)="attributes.choose(each.id)"
          >
            {{ words.regimen }}
          </button>
          <p class="muted">{{ words.regimenText }}</p>
        </li>
      }
    </ul>
    <p class="hint">
      You can train up to {{ attributes.limit() }} now, and each seal you open adds 10. Then there’s
      luck, which nobody can train. {{ luckSign() }}
    </p>
  `,
})
export class TrainingPanel {
  protected readonly attributes = inject(AttributeService);
  protected readonly game = inject(GameService);
  protected readonly list = ATTRIBUTES;
  protected readonly texts = ATTRIBUTE_TEXTS;
  protected readonly points = OTHER_POINTS;
  private readonly prestige = inject(PrestigeService);
  protected readonly hasHourglass = computed(() => this.prestige.ritualSeconds().hourglass > 0);
  /** "the Circle of Bones", or a word: “Ken”. */
  protected sourceName(name: string): string {
    return name.startsWith('Circle') ? `the ${name}` : `the word “${name}”`;
  }
  /** What the player may notice about their luck. It never says how much they have. */
  protected readonly luckSign = computed(
    () => LUCK_SIGNS.filter(({ from }) => this.attributes.luckShare() >= from).at(-1)!.text,
  );
  protected readonly kept = KEPT_SHARE * 100;

  /** What an attribute does outside the Stair now, such as "+1.2% materials gathered". */
  protected gives({ id, gives }: Attribute): string {
    return gives
      .map(({ step }, index) => {
        const percent = Math.round(attributeBonus(this.attributes.totals()[id], step) * 1_000) / 10;
        return `${percent < 0 ? '−' : '+'}${Math.abs(percent)}% ${ATTRIBUTE_TEXTS[id].gives[index]}`;
      })
      .join(', ');
  }
}

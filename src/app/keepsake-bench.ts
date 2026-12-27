import { Component, computed, inject } from '@angular/core';
import { About } from './about';
import { percentText } from './character.service';
import { Cost } from './cost';
import { DivinityService } from './divinity.service';
import { RESOURCE_NAMES, TIERS, Tier } from './game.data';
import { GameService } from './game.service';
import { FIELD_STEP, FormId, GENERAL_STEP, MOST_STEPS, SIGN_BOOST } from './keepsake.data';
import { keepsakeDrawings } from './keepsake-drawings.data';
import { EACH_SIGN, awakeNote, signOf } from './keepsake-signs.data';
import { KEEPSAKE_AFTER } from './keepsake-story.data';
import { KeepsakePicture } from './keepsake-picture';
import { KeepsakeService, LONGEST_KEEPSAKE_NAME } from './keepsake.service';
import { FORMS, Form, MARKS, Mark, STEP_NOTES } from './keepsake-texts.data';
import { SEAT_DRAWINGS } from './lodge-drawings.data';
import { PictureComponent } from './picture';
import { WakingService } from './waking.service';

/** The Keepsake area of the Character screen: what it is, and everything the player can do with it. */
@Component({
  imports: [About, Cost, KeepsakePicture, PictureComponent],
  selector: 'app-keepsake-bench',
  styles: `
    .top {
      display: grid;
      grid-template-columns: minmax(6.5rem, 9rem) minmax(0, 1fr);
      gap: 1rem;
      align-items: center;
      max-width: 44rem;
      margin-bottom: 1.5rem;
      padding: 1rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    .story {
      margin: 0 0 0.75rem;
      font-family: var(--story-font);
      font-size: 1.125rem;
      line-height: 1.45;
    }
    .top p:last-child {
      margin-bottom: 0;
    }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    label {
      display: grid;
      gap: 0.25rem;
      max-width: 20rem;
      margin-bottom: 1.5rem;
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: 0.5rem;
      border: 1px solid var(--edge);
      border-radius: var(--radius);
      background: var(--well);
      color: var(--text);
      font: inherit;
    }
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
      max-width: 60rem;
      margin-bottom: 1.5rem;
    }
    .work {
      max-width: 22rem;
      margin-bottom: 1.5rem;
    }
    .card app-keepsake-picture {
      width: 2.5rem;
      margin: 0 0.25rem;
    }
    .colours {
      display: flex;
      flex-wrap: wrap;
      gap: 0.375rem;
      max-width: 44rem;
      margin-bottom: 1rem;
    }
    .colours button {
      display: grid;
      place-items: center;
      min-width: 44px;
      min-height: 44px;
      padding: 0.25rem;
    }
    .colours .active {
      border-color: var(--accent);
      background: var(--chosen);
    }
    .marks {
      display: grid;
      gap: 0.5rem;
      max-width: 44rem;
      margin-bottom: 1.5rem;
    }
    .marks .sign {
      grid-template-columns: 2.5rem minmax(0, 1fr);
      gap: 0.75rem;
      align-items: center;
    }
    .sign app-picture {
      width: 2.5rem;
      height: 2.5rem;
    }
    .sign .bonus {
      display: block;
    }
    .again {
      margin-bottom: 1.5rem;
    }
    .marks li {
      display: grid;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
    }
  `,
  template: `
    <h2>{{ heading() }}</h2>
    <app-about topic="keepsake">
      This is the one thing you’ve made that stays with you when you rewrite the myth. After each
      new seal you can work on it once more. It gets stronger every time and has room for another
      mark. It has a place of its own, so it doesn’t take the place of anything you wear.
      @if (keepsake.isAwake()) {
        You also keep it when you pass the book on. Then you can add the sign of each new god to it.
      }
    </app-about>
    <div class="top">
      <app-keepsake-picture [of]="drawings()" />
      <div>
        <p class="story">{{ note() }}</p>
        @if (keepsake.steps() > 0) {
          <ul>
            <li class="bonus">
              {{ percent(general * keepsake.power()) }} skill XP, task speed, mana and materials
            </li>
            @if (form(); as form) {
              <li class="bonus">
                {{ percent(field * keepsake.power()) }} {{ form.gives }} as {{ form.inText }}
              </li>
            }
            @if (keepsake.signs().length; as count) {
              <li class="bonus">
                {{ signBoost() }} speed, XP and everything you make, from {{ count }}
                {{ count === 1 ? 'sign' : 'signs' }}
              </li>
            }
          </ul>
        }
        <p class="hint">
          Worked on {{ keepsake.steps() }} of {{ most }} times{{
            keepsake.isAwake() ? ', and woken up' : ''
          }}
        </p>
      </div>
    </div>

    @if (game.keepsakeCost(); as cost) {
      <h3>Work on it</h3>
      <button
        type="button"
        class="card special work"
        [disabled]="!game.canAfford(cost)"
        (click)="game.workOnKeepsake()"
      >
        <span class="card-name">
          {{ keepsake.steps() === 0 ? 'Make something of the stick' : 'Make it stronger' }}
        </span>
        <span class="gives">
          <span class="caption">You get</span>
          <span>{{ percent(general) }} skill XP, task speed, mana and materials</span>
          @if (form(); as form) {
            <span>{{ percent(field) }} {{ form.gives }}</span>
          } @else {
            <span>A form that you choose</span>
          }
          <span>Room for one more mark</span>
        </span>
        <app-cost [cost]="cost" />
      </button>
    } @else if (!keepsake.isFinished()) {
      <p class="hint">You can work on it again after you open the next seal.</p>
    }

    @if (game.signCost(); as cost) {
      <h3>Add a sign</h3>
      <p class="hint">
        Every god in your lodge has one sign for it, which stays there permanently.
      </p>
      <div class="cards">
        @for (sign of newSigns(); track sign.id) {
          <button
            type="button"
            class="card special"
            [disabled]="!game.canAfford(cost)"
            (click)="game.addSign(sign.id, sign.name, sign.gives)"
          >
            <span class="card-top">
              <app-picture class="well" [of]="emblems[sign.id]" />
              <span class="card-name">{{ sign.name }}</span>
            </span>
            <span>{{ sign.text }}</span>
            <span class="gives">
              <span class="caption">You get</span>
              <span>+{{ eachSign }}</span>
              <span>{{ sign.gives }}</span>
            </span>
            <app-cost [cost]="cost" />
          </button>
        }
      </div>
    }

    @if (offer().length > 0) {
      <h3>Choose a mark</h3>
      <p class="hint">You keep every mark. The ones you leave are on offer again next time.</p>
      <div class="cards">
        @for (mark of offer(); track mark.id) {
          <button
            type="button"
            class="card"
            (click)="game.markKeepsake(mark.id, mark.name, mark.gives)"
          >
            <span class="card-name">{{ mark.name }}</span>
            <span>{{ mark.text }}</span>
            <span class="gives">
              <span class="caption">You get</span>
              <span>{{ mark.gives }}</span>
            </span>
          </button>
        }
      </div>
    }

    @if (keepsake.steps() > 0) {
      <h3>{{ form() ? 'Its form' : 'Choose a form' }}</h3>
      <p class="hint">
        @if (!form()) {
          Each form is good at something else. You can choose another one later.
        } @else if (keepsake.canReshape()) {
          You can give it another form once in each telling. It stays just as strong.
        } @else {
          You’ve given it another form in this telling. You can do that again after you rewrite.
        }
      </p>
      <div class="cards">
        @for (each of forms; track each.id) {
          @let isOn = each.id === keepsake.form();
          <button
            type="button"
            class="card"
            [class.active]="isOn"
            [attr.aria-pressed]="isOn"
            [disabled]="isOn || (!!form() && !keepsake.canReshape())"
            (click)="game.shapeKeepsake(each.id, each.inText)"
          >
            <span class="card-top">
              <app-keepsake-picture [of]="looks()[each.id]" />
              <span class="card-name">{{ each.name }}</span>
            </span>
            <span>{{ each.text }}</span>
            <span class="gives">
              <span class="caption">You get</span>
              <span>{{ percent(field * keepsake.power()) }} {{ each.gives }}</span>
            </span>
          </button>
        }
      </div>

      @if (signs().length > 0) {
        <h3>Its signs</h3>
        <ul class="marks">
          @for (sign of signs(); track sign.id) {
            <li class="sign">
              <app-picture [of]="emblems[sign.id]" />
              <span>
                <strong>{{ sign.name }}</strong>, from {{ divinity.nameOf(sign.id) }}
                <span class="bonus">{{ sign.gives }}</span>
              </span>
            </li>
          }
        </ul>
      }

      @if (marks().length > 0) {
        <h3>Its marks</h3>
        <ul class="marks">
          @for (mark of marks(); track mark.id) {
            <li>
              <strong>{{ mark.name }}</strong>
              <span class="bonus">{{ mark.gives }}</span>
            </li>
          }
        </ul>
        @if (keepsake.canRemark()) {
          <p class="hint">You can take them all off once in each book, and choose them again.</p>
          <button type="button" class="again" (click)="game.clearKeepsakeMarks()">
            Choose the marks again
          </button>
        }
      }

      <h3>Its name</h3>
      <label>
        <span class="hint">You can change this whenever you like</span>
        <input
          #name
          autocomplete="off"
          aria-label="The name of your keepsake"
          placeholder="Your keepsake"
          [maxLength]="longest"
          [value]="keepsake.name()"
          (change)="rename(name)"
        />
      </label>

      @if (form()) {
        <h3>Its colours</h3>
        <p class="hint">
          These only change how it looks.
          @if (!keepsake.isFinished()) {
            You have more to choose from each time you work on it.
          }
        </p>
        @for (part of parts; track part.id) {
          <div class="colours" role="group" [attr.aria-label]="part.label">
            @for (tier of tiers(); track tier) {
              @let isOn = keepsake[part.look]() === tier;
              <button
                type="button"
                [class.active]="isOn"
                [attr.aria-pressed]="isOn"
                [attr.aria-label]="nameOf(part.id, tier)"
                [title]="nameOf(part.id, tier)"
                (click)="paint(part.look, tier)"
              >
                <app-picture [of]="pictureId(part.id, tier)" />
              </button>
            }
          </div>
        }
      }
    }
  `,
})
export class KeepsakeBench {
  protected readonly game = inject(GameService);
  protected readonly keepsake = inject(KeepsakeService);
  private readonly waking = inject(WakingService);
  protected readonly divinity = inject(DivinityService);
  protected readonly forms = FORMS;
  protected readonly emblems = SEAT_DRAWINGS;
  protected readonly eachSign = EACH_SIGN;
  protected readonly general = GENERAL_STEP;
  protected readonly field = FIELD_STEP;
  protected readonly most = MOST_STEPS;
  protected readonly longest = LONGEST_KEEPSAKE_NAME;
  protected readonly percent = percentText;
  protected readonly parts = [
    { id: 'plank', look: 'wood', label: 'The wood of the handle' },
    { id: 'bar', look: 'metal', label: 'The metal' },
  ] as const;

  protected readonly heading = computed(
    () => this.keepsake.name() || (this.keepsake.steps() > 0 ? 'Your keepsake' : 'A burnt stick'),
  );
  protected readonly note = computed(() => {
    const { steps, signs, isAwake, form } = this.keepsake;
    if (!isAwake() || !form()) return STEP_NOTES[steps()];
    const ending = this.waking.bestEnding();
    return (ending && KEEPSAKE_AFTER[ending]) ?? awakeNote(signs().length);
  });
  protected readonly form = computed<Form | null>(
    () => FORMS.find(({ id }) => id === this.keepsake.form()) ?? null,
  );
  protected readonly offer = computed(() => marksOf(this.keepsake.offer()));
  protected readonly marks = computed(() => marksOf(this.keepsake.marks()));
  protected readonly newSigns = computed(() => this.game.newSigns().map(signOf));
  protected readonly signs = computed(() => this.keepsake.signs().map(signOf));
  protected readonly signBoost = computed(() =>
    percentText(SIGN_BOOST ** this.keepsake.signs().length - 1),
  );
  protected readonly tiers = computed(() => TIERS.slice(0, this.keepsake.bestLook()));
  protected readonly drawings = computed(() => this.drawn(this.keepsake.form()));
  /** How it would look in each form. */
  protected readonly looks = computed(
    () =>
      Object.fromEntries(FORMS.map(({ id }) => [id, this.drawn(id)])) as Record<
        FormId,
        ReturnType<typeof keepsakeDrawings>
      >,
  );

  private drawn(form: FormId | null) {
    const { steps, wood, metal, signs, isAwake } = this.keepsake;
    return keepsakeDrawings(form, steps(), wood(), metal(), signs(), isAwake());
  }

  protected nameOf(id: 'plank' | 'bar', tier: Tier): string {
    return RESOURCE_NAMES[`${id}${tier}`];
  }

  protected pictureId(id: 'plank' | 'bar', tier: Tier) {
    return `${id}${tier}` as const;
  }

  protected paint(look: 'wood' | 'metal', tier: Tier): void {
    this.keepsake[look].set(tier);
    this.game.save();
  }

  protected rename(input: HTMLInputElement): void {
    this.keepsake.rename(input.value);
    input.value = this.keepsake.name();
    this.game.save();
  }
}

const marksOf = (ids: Mark['id'][]): Mark[] =>
  ids.map((id) => MARKS.find((mark) => mark.id === id)!);

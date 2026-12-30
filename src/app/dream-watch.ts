import { PercentPipe } from '@angular/common';
import { About } from './about';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { AidOption, Brought, DreamFighter } from './dream-fighter.service';
import { DREAM_TEXTS } from './dream-texts.data';
import { DreamMood, DreamStage } from './dream-stage';
import { AIDS, DreamService, Fight, FightCast } from './dream.service';
import {
  AID_FACTOR,
  DREAMS,
  DREAM_BOTTLES,
  Dream,
  DreamAid,
  DreamId,
  FIRST_DREAM,
  ValleyDream,
  WARNING_SECONDS,
  isValleyDream,
  keepsakeText,
} from './dreams.data';
import { FAMILIARS } from './familiars.data';
import { WORDS } from './game.data';
import { OutfitService } from './outfit.service';
import { PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { QuietPlaceComponent } from './quiet-place';
import { ReadinessService } from './readiness.service';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

/** What each thing to bring is called, and what the player calls it when it helps. */
const AID_NAMES: Record<DreamAid, string> = {
  potion: 'Potion',
  word: 'Word',
  familiar: 'Familiar',
};
/** The kinds of potion, as the player knows them. */
const POTION_KINDS = { plants: 'tonic', wood: 'oil', metals: 'tincture' };

/** The three things to cast, each with the rune that it's made with. */
const CASTS: { id: FightCast; name: string; text: string; picture: PictureId }[] = [
  { id: 'shield', name: 'Shield', text: 'Stops a blow', picture: 'woodRune1' },
  { id: 'strike', name: 'Strike', text: 'Weakens it', picture: 'metalRune1' },
  { id: 'calm', name: 'Calm', text: 'Gives you courage', picture: 'plantRune1' },
];

/** The Dreams area of the Explore tab: getting ready for a bad dream, the fight, and the keepsakes. */
@Component({
  imports: [About, AmountPipe, DreamStage, PercentPipe, PictureComponent, QuietPlaceComponent],
  selector: 'app-dream-watch',
  styles: `
    :host {
      display: block;
      max-width: var(--game-width);
      margin-bottom: 1.5rem;
    }
    @media (min-width: 1921px) {
      .halves .panel {
        max-width: var(--page-width);
      }
    }
    .panel {
      max-width: 34.5rem;
      display: grid;
      gap: 0.75rem;
      margin-bottom: 1rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
      font-variant-numeric: tabular-nums;
    }
    .panel p,
    .panel h3 {
      margin: 0;
    }
    .panel h3 {
      font-family: var(--story-font);
      font-size: 1.375rem;
      line-height: 1.2;
    }
    .looks,
    .end p {
      font-family: var(--story-font);
      font-size: 1.0625rem;
      line-height: 1.5;
    }
    .aid {
      display: grid;
      gap: 0.25rem;
    }
    .aid label {
      display: grid;
      grid-template-columns: 4.5rem minmax(0, 1fr);
      gap: 0.5rem;
      align-items: center;
    }
    .aid p,
    .muted {
      color: var(--muted);
    }
    .aid .bonus {
      color: var(--bonus);
    }
    select {
      width: 100%;
    }
    .choice {
      white-space: nowrap;
    }
    /* Above each other on a phone, because the names of some dreams are long. */
    @media (max-width: 600px) {
      .choice {
        display: grid;
        gap: 0.25rem;
      }
    }
    dl {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.25rem 0.75rem;
      margin: 0;
    }
    dd {
      margin: 0;
      text-align: right;
    }
    .sum {
      padding-top: 0.25rem;
      border-top: 1px solid var(--line);
      font-weight: 600;
    }
    /* The fight. */
    .arena {
      scroll-margin-top: 1rem;
    }
    .arena h3 {
      text-align: center;
    }
    .bar {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.25rem 0.5rem;
    }
    .bar progress {
      grid-column: 1 / -1;
      width: 100%;
      height: 0.75rem;
    }
    .bar .courage {
      color: var(--bonus);
    }
    .bar .strength {
      color: var(--warning);
    }
    /* Two lines, so that the buttons under it never move. */
    .now {
      display: grid;
      align-content: center;
      min-height: 3rem;
      text-align: center;
    }
    .casts {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 0.5rem;
    }
    .casts button {
      display: grid;
      justify-items: center;
      align-content: start;
      gap: 0.125rem;
      min-width: 0;
      padding: 0.5rem 0.25rem;
    }
    .casts small {
      color: var(--muted);
      font-size: 0.8125rem;
    }
    .casts .good {
      border-color: var(--accent);
      box-shadow: 0 0 0 2px var(--accent);
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    /* What the player has kept. */
    ul {
      display: grid;
      gap: 0.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.125rem 0.75rem;
      padding: 0.625rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      box-shadow: var(--lift);
    }
    li .well {
      grid-row: 1 / 4;
    }
    li strong {
      font-family: var(--story-font);
      font-size: 1.25rem;
      line-height: 1.2;
    }
    li details {
      grid-column: 1 / -1;
    }
    summary {
      min-height: 44px;
      align-content: center;
      cursor: pointer;
    }
    .end p {
      margin: 0 0 0.75rem;
    }
    @media (max-width: 900px) {
      /* Below the bars that stay at the top of a phone. */
      .arena {
        scroll-margin-top: 8rem;
      }
    }
    /* All of the fight has to fit on a short phone. */
    @media (max-height: 760px) {
      .arena {
        gap: 0.375rem;
        padding-block: 0.5rem;
      }
      .casts small {
        display: none;
      }
    }
  `,
  template: `
    @if (dreams.fight(); as fight) {
      @let id = fight.dream.id;
      @if (!fight.outcome) {
        @let isComing = fight.blow <= warning;
        <div class="panel arena" #arena>
          <h3>{{ fight.dream.name }}</h3>
          <app-dream-stage
            [of]="fight.dream"
            [mood]="moodOf(fight)"
            [isShielded]="fight.shield > 0"
          />
          <div class="bar">
            <span>Its strength</span>
            <span>{{ fight.strength | percent }}</span>
            <progress
              class="strength"
              aria-label="Its strength"
              [value]="fight.strength"
            ></progress>
          </div>
          <div class="bar">
            <span>Your courage</span>
            <span>{{ fight.courage | percent }}</span>
            <progress class="courage" aria-label="Your courage" [value]="fight.courage"></progress>
          </div>
          <p class="now" role="status">
            @if (isComing) {
              @if (fight.shield > 0) {
                <span class="bonus">Your shield is up.</span>
              } @else {
                <strong class="risky">It’s about to hit you. Cast Shield now!</strong>
              }
            } @else if (fight.open > 0) {
              <strong class="bonus">You stopped it, and it’s off balance. Strike now!</strong>
            } @else {
              <span class="muted">{{ helpedText(fight) }}</span>
            }
          </p>
          <div class="casts" role="group" aria-label="Cast">
            @for (cast of casts; track cast.id) {
              <button
                type="button"
                [class.good]="fight.rest <= 0 && isGood(fight, cast.id)"
                [disabled]="fight.rest > 0"
                (click)="dreams.cast(cast.id)"
              >
                <app-picture [of]="cast.picture" />
                {{ cast.name }}
                <small>{{ cast.text }}</small>
              </button>
            }
          </div>
          <button type="button" (click)="dreams.leave()">Walk away</button>
        </div>
      } @else if (fight.outcome === 'won') {
        <div class="panel">
          <app-dream-stage mood="gone" [of]="fight.dream" />
          <div>
            <h3>You’ve seen off {{ fight.dream.name }}</h3>
            @if (withKeepsake(fight.dream); as dream) {
              <p>
                {{ dream.keepsake.name }} is yours.
                <span class="bonus">{{ gives(dream) }}, permanently.</span>
              </p>
            }
          </div>
          @if (fight.dream === firstDream || dreams.winsOver(fight.dream) === 1) {
            <div class="end">
              @for (line of texts[id].end; track $index) {
                <p>{{ line }}</p>
              }
            </div>
          }
          @if (fight.dream === firstDream) {
            <button type="button" class="special" (click)="openGate()">Open the gate</button>
          } @else {
            <button type="button" class="special" (click)="dreams.leave()">Carry on</button>
          }
        </div>
      } @else {
        <div class="panel">
          <app-dream-stage [of]="fight.dream" />
          <div>
            <h3>{{ fight.dream.name }} got the better of you</h3>
            <p>You come round on the workshop floor. You haven’t lost anything.</p>
          </div>
          <p>
            It had {{ fight.strength | percent }} of its strength left.
            @if (fight.learned; as aid) {
              <span class="bonus">
                But you noticed something: {{ answer(fight.dream, aid) }} would help against it.
              </span>
            }
          </p>
          <div class="buttons">
            <button type="button" class="special" (click)="face(fight.dream)">Try again</button>
            <button type="button" (click)="dreams.leave()">Get ready first</button>
          </div>
        </div>
      }
    } @else {
      <h2>Bad dreams: {{ dreams.beaten().length }} of {{ total }}</h2>
      @if (waking.woken() && dreams.beaten().length > 0) {
        <p class="hint">
          The whole world sleeps better now that you’re awake, but the bad dreams keep coming back.
          They’re stronger each time, and each time you see one off, its keepsake gets better.
        </p>
      } @else {
        <app-about topic="dreams">
          Most of the ruins have a bad dream that still walks about at night. See it off, and you
          get to keep something that nobody can make. You lose nothing if it beats you.
        </app-about>
      }

      <div class="halves">
        <div>
          @if (chosen(); as dream) {
            @if (dreams.open().length > 1) {
              <label class="choice">
                Which one
                <select #which (change)="choose(which.value)">
                  @for (each of dreams.open(); track each.id) {
                    <option [value]="each.id" [selected]="each === dream">
                      {{ each.name }} (strength {{ dreams.strengthOf(each) }})
                    </option>
                  }
                </select>
              </label>
            }
            @if (outfits.outfits().length > 0) {
              <label class="choice">
                What to wear in the dream
                <select #outfit (change)="outfits.wearInDreams(+outfit.value || null)">
                  <option value="" [selected]="!outfits.forDreams()">
                    What you’re wearing now
                  </option>
                  @for (each of outfits.outfits(); track each.id) {
                    <option [value]="each.id" [selected]="each === outfits.forDreams()">
                      {{ each.name }}
                    </option>
                  }
                </select>
              </label>
            }
            @let brought = this.brought();
            <div class="panel">
              <app-dream-stage [of]="dream" />
              <div>
                <h3>{{ dream.name }}</h3>
                <p class="muted">
                  Hits hard every {{ dream.every }} seconds.
                  @if (dream.mends) {
                    It gets some of its strength back each time it hits you.
                  }
                </p>
              </div>
              <p class="looks">{{ texts[dream.id].looks }}</p>

              <p>
                Choose what to bring. Each right choice makes you {{ aidBonus | percent }} stronger.
              </p>
              @for (aid of aids; track aid) {
                <div class="aid">
                  <label>
                    {{ aidNames[aid] }}
                    <select #picker (change)="bring(dream, aid, picker.value)">
                      <option value="" [selected]="!brought[aid]">None</option>
                      @for (option of fighter.options(aid); track option.id) {
                        <option [value]="option.id" [selected]="option.id === brought[aid]">
                          {{ option.name }}{{ verdict(dream, aid, option) }}
                        </option>
                      }
                    </select>
                  </label>
                  @if (dreams.knows(dream, aid)) {
                    <p class="bonus">You know what helps: {{ answer(dream, aid) }}.</p>
                  } @else {
                    <p>{{ texts[dream.id].hints[aid] }}</p>
                  }
                  @if (missing(aid); as text) {
                    <p>{{ text }}</p>
                  }
                </div>
              }

              <dl>
                @for (part of fighter.parts(brought.familiar, dream); track part.name) {
                  <dt class="muted">{{ part.name }}</dt>
                  <dd class="muted">{{ part.amount | amount }}</dd>
                }
                <dt class="sum">Your strength, with what you know helps</dt>
                <dd class="sum">{{ fighter.knownStrength(dream, brought) | amount }}</dd>
                <dt>Its strength</dt>
                <dd>{{ dreams.strengthOf(dream) }}</dd>
              </dl>
              <p>{{ fighter.outlook(dream, brought) }}</p>
              @if (brought.potion) {
                <p class="muted">You only use up the {{ bottles }} bottles if you win.</p>
              }
              <p class="gives">
                <span class="caption">You get</span>
                <span>{{ prize(dream) }}</span>
              </p>
              <button type="button" class="special" (click)="face(dream)">Face it</button>
            </div>
          } @else if (dreams.beatenNow().length === total) {
            <p>You’ve seen off all of them. They may be back once you’ve performed the Waking.</p>
          }
          @if (!dreams.isAwake()) {
            <app-quiet-place of="dreams" />
          }
          @if (dreams.beatenNow().length < total) {
            <p class="hint">
              @if (!dreams.isAwake()) {
                The first one finds you some time after chapter 4 of the story, once you’ve been on
                a dig.
              } @else if (dreams.beatenNow().length === total - 1) {
                There’s one left, and it’s in the ruin at the very bottom.
              } @else {
                You’ll meet more of them as you find more ruins.
              }
            </p>
          }
        </div>
        @if (dreams.beaten().length > 0) {
          <div>
            <h2>What you’ve kept</h2>
            <ul>
              @for (dream of dreams.beaten(); track dream.id) {
                <li>
                  <app-picture class="well" [of]="texts[dream.id]" />
                  <strong>{{ dream.keepsake.name }}</strong>
                  <span class="bonus">{{ gives(dream) }}</span>
                  <span class="muted">
                    From {{ dream.name }}
                    @if (dreams.winsOver(dream) > 1) {
                      (seen off {{ dreams.winsOver(dream) }} times)
                    }
                  </span>
                  <details>
                    <summary>What happened</summary>
                    <div class="end">
                      @for (line of texts[dream.id].end; track $index) {
                        <p>{{ line }}</p>
                      }
                    </div>
                  </details>
                </li>
              }
            </ul>
          </div>
        }
      </div>
    }
  `,
})
export class DreamWatch {
  protected readonly dreams = inject(DreamService);
  protected readonly fighter = inject(DreamFighter);
  protected readonly outfits = inject(OutfitService);
  protected readonly waking = inject(WakingService);
  private readonly view = inject(ViewState);
  private readonly readiness = inject(ReadinessService);
  protected readonly firstDream = FIRST_DREAM;
  protected readonly texts = DREAM_TEXTS;
  protected readonly aids = AIDS;
  protected readonly aidNames = AID_NAMES;
  protected readonly casts = CASTS;
  protected readonly total = DREAMS.length;
  protected readonly bottles = DREAM_BOTTLES;
  protected readonly aidBonus = AID_FACTOR - 1;
  protected readonly warning = WARNING_SECONDS;
  private readonly injector = inject(Injector);
  private readonly arena = viewChild<ElementRef<HTMLElement>>('arena');

  /** The dream that the player picked, or else the weakest one. */
  protected readonly chosen = computed<Dream | null>(() => {
    const open = this.dreams.open();
    return open.find(({ id }) => id === this.view.dream()) ?? open.at(0) ?? null;
  });

  /** What the player picked against each dream. Nothing here means that they haven't said. */
  private readonly picks = signal<Partial<Record<DreamId, Brought>>>({});
  protected readonly brought = computed<Brought>(() => {
    const dream = this.chosen();
    return dream ? this.broughtTo(dream) : {};
  });

  /** What the player picked, or else what they know helps, as far as they have it. */
  private broughtTo(dream: Dream): Brought {
    const picked = this.picks()[dream.id] ?? {};
    const brought: Brought = {};
    for (const aid of AIDS) {
      const known = this.dreams.knows(dream, aid) ? dream.weakness[aid] : '';
      const id = picked[aid] ?? known;
      if (this.fighter.options(aid).some((option) => option.id === id)) brought[aid] = id;
    }
    return brought;
  }

  protected choose(id: string): void {
    this.view.dream.set(this.dreams.open().find((dream) => dream.id === id)?.id ?? null);
  }

  protected bring({ id }: Dream, aid: DreamAid, thing: string): void {
    this.picks.update((picks) => ({ ...picks, [id]: { ...picks[id], [aid]: thing } }));
  }

  protected face(dream: Dream): void {
    this.dreams.leave();
    this.fighter.face(dream, this.broughtTo(dream));
    // Brings the fight onto a phone's screen, once Angular has drawn it. The tests have no real screen.
    afterNextRender(
      () => this.arena()?.nativeElement.scrollIntoView?.({ block: 'start', behavior: 'smooth' }),
      { injector: this.injector },
    );
    // From here on, the player's choice is what they know helps, as soon as they know it.
    this.picks.update((picks) => {
      const kept = { ...picks[dream.id] };
      for (const aid of AIDS) {
        if (kept[aid] && kept[aid] !== dream.weakness[aid]) delete kept[aid];
      }
      return { ...picks, [dream.id]: kept };
    });
  }

  /** What helps, in the middle of a sentence. */
  protected answer({ weakness }: Dream, aid: DreamAid): string {
    if (aid === 'potion') return `any ${POTION_KINDS[weakness.potion]}`;
    if (aid === 'word') return `the word ${WORDS.find(({ id }) => id === weakness.word)!.name}`;
    const { name } = FAMILIARS.find(({ id }) => id === weakness.familiar)!;
    return `${/^[AEIOU]/.test(name) ? 'an' : 'a'} ${name.toLowerCase()}`;
  }

  /** What the player already knows about something that they could bring. */
  protected verdict(dream: Dream, aid: DreamAid, { id }: AidOption): string {
    if (!this.dreams.hasTried(dream, id)) return '';
    return id === dream.weakness[aid] ? ' – helps' : ' – doesn’t help';
  }

  /** Why there is nothing to choose from. */
  protected missing(aid: DreamAid): string | null {
    if (this.fighter.options(aid).length > 0) return null;
    if (aid === 'potion') return `You need ${DREAM_BOTTLES} bottles of a potion for this.`;
    if (aid === 'word') return 'You’ll know some words once you’ve carved a rune.';
    return 'You haven’t got a familiar at home.';
  }

  protected helpedText({ helped }: Fight): string {
    if (helped.length === 0) return 'Cast Shield just before it hits you.';
    const names: Record<DreamAid, string> = {
      potion: 'the potion',
      word: 'the word',
      familiar: 'your familiar',
    };
    const list = helped.map((aid) => names[aid]);
    if (helped.length === 3) return 'Everything you brought helps against it.';
    const text = list.join(' and ');
    const verb = list.length === 1 ? 'helps' : 'help';
    return `${text[0].toUpperCase()}${text.slice(1)} ${verb} against it.`;
  }

  protected moodOf(fight: Fight): DreamMood {
    if (fight.blow <= WARNING_SECONDS) return 'coming';
    return fight.open > 0 ? 'open' : 'calm';
  }

  /** Whether this is the best moment for a cast. */
  protected isGood(fight: Fight, cast: FightCast): boolean {
    const isComing = fight.blow <= WARNING_SECONDS && fight.shield <= 0;
    return cast === 'shield' ? isComing : cast === 'strike' && !isComing && fight.open > 0;
  }

  /** What a keepsake gives now. */
  protected gives(dream: ValleyDream): string {
    return keepsakeText(dream, this.dreams.winsOver(dream));
  }

  /** The same dream if it leaves something, which all but the First Dream do. */
  protected withKeepsake(dream: Dream): ValleyDream | null {
    return isValleyDream(dream) ? dream : null;
  }

  /** What the player gets for the next win. */
  protected prize(dream: Dream): string {
    if (!isValleyDream(dream)) {
      return 'An ending, which depends on how ready you are';
    }
    const next = keepsakeText(dream, this.dreams.winsOver(dream) + 1);
    return `${dream.keepsake.name} (${next})`;
  }

  /** What the First Dream leaves behind is an ending, over the whole screen. */
  protected openGate(): void {
    this.dreams.leave();
    this.readiness.openGate();
  }
}

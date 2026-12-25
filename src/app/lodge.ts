import { Component, computed, inject, signal } from '@angular/core';
import { About } from './about';
import { FULL_SCORE, SCORE_LINES, counted, scoreOf } from './divinity.data';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { DIVINITY, LODGE_DRAWINGS, SCORE_DRAWINGS, pastBook } from './lodge-drawings.data';
import { lodgePainting, lodgeRoom, passingOn } from './lodge-paintings.data';
import { lodgeText } from './lodge-texts.data';
import { LODGE_OFFERS } from './lodge-things.data';
import { PaintingComponent } from './painting';
import { PictureComponent } from './picture';
import { Price } from './price';
import { ScoreWheel } from './score-wheel';
import { SealGiftChoice, SealGifts } from './seal-gifts';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

/**
 * The lodge, which opens with the first Waking. The player passes the book on here, and spends the
 * divinity that they get for it.
 */
@Component({
  imports: [
    About,
    PaintingComponent,
    PictureComponent,
    Price,
    ScoreWheel,
    SealGiftChoice,
    SealGifts,
  ],
  selector: 'app-lodge',
  styles: `
    p {
      max-width: 38rem;
      margin: 0 0 0.75rem;
    }
    article {
      box-sizing: border-box;
      max-width: 38rem;
      margin-bottom: 1.5rem;
    }
    article h3 {
      margin-bottom: 0.625rem;
      font-size: 1.375rem;
    }
    h3 {
      margin: 0 0 0.5rem;
    }
    ul {
      margin: 0;
      padding-left: 1.25rem;
      line-height: 1.4;
    }
    .score {
      display: grid;
      gap: 0.375rem;
      max-width: 38rem;
      margin-bottom: 1rem;
      padding: 0;
      list-style: none;
      font-variant-numeric: tabular-nums;
    }
    .score li {
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
    }
    .score .done {
      border-color: #f4bd5859;
    }
    .score .points {
      flex: none;
    }
    .score app-picture {
      width: 1.75rem;
      height: 1.75rem;
    }
    .score .fact {
      align-items: center;
    }
    .score .fact > :nth-child(2) {
      flex: 1;
    }
    app-score-wheel {
      margin: 0 auto 1rem;
    }
    app-painting {
      border-radius: 8px;
      box-shadow:
        inset 0 0 0 1px #ffffff1f,
        0 4px 14px #00000066;
    }
    article app-painting,
    .passing {
      margin-bottom: 1rem;
      animation: appear 1.2s ease-out;
    }
    .passing {
      max-width: 38rem;
    }
    .room {
      max-width: 48rem;
      margin-bottom: 1rem;
    }
    @keyframes appear {
      from {
        opacity: 0;
      }
    }
    .divinity {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }
    .divinity app-picture {
      width: 2rem;
      height: 2rem;
      filter: drop-shadow(0 0 6px #f4bd5880);
    }
    .cards .well {
      width: 4rem;
      height: 4rem;
    }
    /* A light for every rank, and one that is lit for every rank the player has. */
    .ranks {
      display: flex;
      gap: 0.3125rem;
      margin-top: 0.375rem;
    }
    .ranks i {
      flex: 0 1 1rem;
      height: 0.375rem;
      border-radius: 1rem;
      background: var(--line);
    }
    .ranks .lit {
      background: var(--accent);
      box-shadow: 0 0 5px #f4bd5899;
    }
    .compare {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 18rem));
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
    }
    .state {
      margin-top: auto;
      color: var(--bonus);
    }
    .books {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
      gap: 0.5rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .books li {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      min-width: 0;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      overflow-wrap: anywhere;
    }
    @media (prefers-reduced-motion: reduce) {
      app-painting {
        animation: none !important;
      }
    }
  `,
  template: `
    <h2>The lodge</h2>
    <app-about topic="lodge">
      Once you’ve performed the Waking, you can pass the book on: leave it for yourself on the day
      you found it, and begin again. What you finished in this book becomes divinity, which you
      spend here on help for the new one. A book is everything from an empty workshop to the Waking.
      In every book after the first, each seal you open also has a gift for you, which you choose
      here. There’s no hurry. You can stay in this book for as long as you like.
    </app-about>

    @if (divinity.offer().length > 0) {
      <app-seal-gift-choice />
    }

    <div class="halves">
      <div>
        <article class="page framed">
          @for (painting of [painting()]; track painting) {
            <app-painting [of]="painting" />
          }
          <h3>{{ page().title }}</h3>
          @for (paragraph of page().text; track $index) {
            <p>{{ paragraph }}</p>
          }
        </article>
      </div>
      <div>
        <h2>This book: {{ score() }} of {{ full }}</h2>
        <app-score-wheel [lines]="lines()" />
        <ul class="score">
          @for (line of lines(); track line.id) {
            <li class="fact" [class.done]="line.have === line.most">
              <app-picture [of]="line.drawing" />
              <span
                >{{ line.name
                }}{{ line.most > 1 ? ': ' + line.have + ' of ' + line.most : '' }}</span
              >
              <span class="points" [class.bonus]="line.have === line.most">
                {{ line.have * line.points }} / {{ line.most * line.points }}
              </span>
            </li>
          }
        </ul>

        @if (!waking.woken()) {
          <p class="hint">You can pass this book on once you’ve performed the Waking in it.</p>
        } @else if (!confirming()) {
          <p>
            If you pass it on now, you’ll have
            <strong>{{ divinity.earned() + score() }} divinity</strong>
            to spend in the next book.
          </p>
          <div class="buttons">
            <button type="button" class="special" (click)="confirming.set(true)">
              Pass the book on…
            </button>
          </div>
        } @else {
          <app-painting class="passing" [of]="passing" />
          <p>
            This goes back further than a rewrite does, to the day you found the book. The Waking is
            at the end again, and you’ll get there faster than last time.
          </p>
          <div class="compare">
            <div>
              <h3>What starts again</h3>
              <ul>
                <li>Everything that starts again when you rewrite</li>
                <li>Seals, and the level limit they raise</li>
                <li>Glyphs and their boosts</li>
                <li>Folios, footnotes, the Index and studies</li>
                <li>The Waking: its circles, gifts and bonuses</li>
                <li>What you’ve chosen in the lodge. You get all of that divinity back.</li>
                @if (divinity.gifts().length > 0) {
                  <li>The gifts you’ve chosen at the seals</li>
                }
              </ul>
            </div>
            <div>
              <h3>What you keep</h3>
              <ul>
                <li>The story, lost texts and secrets</li>
                <li>Every collection, deed and title</li>
                <li>Mastery, wisdom and your Crafting level</li>
                <li>Familiars, eggs and Wayfaring</li>
                <li>Archaeology, your shards and everything you’ve dug up</li>
                <li>Rewards from guilds, quests, challenges and earlier makers</li>
                <li>Linnet’s book and your valley</li>
                <li>
                  Keepsakes from bad dreams. The dreams themselves come back, as weak as they were
                  at first.
                </li>
                <li>Your garden, spells and outfits</li>
                <li>Your apprentice, with every job, and your extra tasks</li>
              </ul>
            </div>
          </div>
          <div class="buttons">
            <button type="button" (click)="confirming.set(false)">Not yet</button>
            <button type="button" class="special" (click)="passOn()">Pass the book on</button>
          </div>
        }
      </div>
    </div>

    <h2 class="divinity"><app-picture [of]="emblem" />Your divinity: {{ divinity.left() }}</h2>
    <app-painting class="room" [of]="room()" />
    @if (divinity.isLater()) {
      <p class="hint">
        What you choose here works until you pass this book on. Then you get all of your divinity
        back, along with what this book was worth, and choose again.
      </p>
    } @else {
      <p class="hint">
        You get your first divinity when you pass this book on. This is what you can spend it on.
      </p>
    }
    <div class="cards">
      @for (each of things(); track each.thing.id) {
        <button
          type="button"
          class="card"
          [class.active]="each.rank > 0"
          [disabled]="!divinity.canBuy(each.thing)"
          (click)="game.buyFromLodge(each.thing)"
        >
          <span class="card-top">
            <app-picture class="well" [of]="each.drawing" />
            <span class="card-name">{{ each.thing.name }}</span>
          </span>
          <span>{{ each.thing.text }}</span>
          <span class="gives">
            <span class="caption">You get</span>
            <span>{{ each.thing.gives }}</span>
            @if (each.thing.costs.length > 1) {
              <span class="now">Rank {{ each.rank }} of {{ each.thing.costs.length }}</span>
              <span class="ranks" aria-hidden="true">
                @for (cost of each.thing.costs; track $index) {
                  <i [class.lit]="$index < each.rank"></i>
                }
              </span>
            }
          </span>
          @if (each.cost !== null) {
            <app-price
              [amount]="each.cost"
              [have]="divinity.left()"
              one="divinity"
              many="divinity"
            />
          } @else {
            <span class="state">{{ each.thing.costs.length > 1 ? 'Complete' : 'Yours' }}</span>
          }
        </button>
      }
    </div>

    @if (divinity.isLater()) {
      <app-seal-gifts />
      <h2>Your earlier books</h2>
      <p class="bonus">+{{ xpBonus() }}% skill XP, because you’ve done all this before</p>
      <!-- Safari doesn't call a list without numbers a list, unless it has the role. -->
      <ol class="books" role="list">
        @for (book of divinity.past(); track $index) {
          <li>
            <app-picture [of]="cover($index)" />
            <span>{{ book.name || 'No name in the last circle' }}: {{ book.score }} divinity</span>
          </li>
        }
      </ol>
    }
  `,
})
export class Lodge {
  protected readonly divinity = inject(DivinityService);
  protected readonly game = inject(GameService);
  protected readonly waking = inject(WakingService);
  private readonly view = inject(ViewState);
  protected readonly full = FULL_SCORE;

  /** True after the first tap, so that one stray tap can't end the book. */
  protected readonly confirming = signal(false);
  protected readonly emblem = DIVINITY;
  protected readonly cover = pastBook;
  protected readonly passing = passingOn();
  protected readonly painting = computed(() => lodgePainting(this.divinity.past().length));
  /** One of the player on a chair for each book, and everything that they have chosen. */
  protected readonly room = computed(() =>
    lodgeRoom(this.divinity.past().length + 1, this.divinity.lodge()),
  );
  protected readonly page = computed(() => lodgeText(this.divinity.past().length));
  protected readonly score = computed(() => scoreOf(this.game.bookProgress()));
  protected readonly lines = computed(() => {
    const progress = this.game.bookProgress();
    return SCORE_LINES.map((line) => ({
      ...line,
      have: counted(line, progress),
      drawing: SCORE_DRAWINGS[line.id],
    }));
  });
  protected readonly things = computed(() =>
    LODGE_OFFERS.map((thing) => {
      const rank = this.divinity.lodge()[thing.id];
      return {
        thing,
        drawing: LODGE_DRAWINGS[thing.id],
        rank,
        cost: this.divinity.cost(thing),
      };
    }),
  );
  protected readonly xpBonus = computed(() => Math.round(100 * (this.divinity.xpFactor() - 1)));

  constructor() {
    this.divinity.seen.set(this.waking.wakings());
  }

  protected passOn(): void {
    this.game.passOn();
    this.confirming.set(false);
    // It was chosen in the old book, and levels don't go high enough for it now.
    this.view.nextTelling.set(null);
    // On a wide screen <main> scrolls, and on a small one the page does.
    for (const page of [document.querySelector('main'), document.documentElement]) {
      page?.scrollTo?.({ top: 0 });
    }
  }
}

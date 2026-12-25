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
import { About } from './about';
import { FULL_SCORE, SCORE_LINES, counted, scoreOf } from './divinity.data';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import {
  DIVINITY,
  LODGE_DRAWINGS,
  SCORE_DRAWINGS,
  WAX_SEAL,
  pastBook,
} from './lodge-drawings.data';
import { lodgePainting, lodgeRoom, passingOn } from './lodge-paintings.data';
import { lodgeText } from './lodge-texts.data';
import { LODGE_OFFERS } from './lodge-things.data';
import { PaintingComponent } from './painting';
import { PassedBook, PassingScene } from './passing-scene';
import { Drawing, PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { Price } from './price';
import { ScoreWheel } from './score-wheel';
import { SEAL_GIFT_DRAWINGS } from './seal-gift-drawings.data';
import { SealGiftChoice, SealGifts } from './seal-gifts';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

/** A row of the two lists that the player reads before they pass the book on. */
interface Row {
  picture: PictureId | Drawing;
  text: string;
}
const STARTS_AGAIN: Row[] = [
  { picture: 'magic', text: 'Everything that starts again when you rewrite' },
  { picture: WAX_SEAL, text: 'Seals, and the level limit they raise' },
  { picture: 'words', text: 'Glyphs and their boosts' },
  { picture: 'leads', text: 'Folios, footnotes, the Index and studies' },
  { picture: SCORE_DRAWINGS.woken, text: 'The Waking: its circles, gifts and bonuses' },
  {
    picture: DIVINITY,
    text: 'What you’ve chosen in the lodge. You get all of that divinity back.',
  },
];
const GIFTS_TOO: Row = {
  picture: SEAL_GIFT_DRAWINGS.callingCards,
  text: 'The gifts you’ve chosen at the seals',
};
const KEPT: Row[] = [
  { picture: pastBook(0), text: 'The story, lost texts and secrets' },
  { picture: 'xp', text: 'Every collection, deed and title' },
  { picture: 'steadiness', text: 'Mastery, wisdom and your Crafting level' },
  { picture: 'cat', text: 'Familiars, eggs and Wayfaring' },
  { picture: 'shards', text: 'Archaeology, your shards and everything you’ve dug up' },
  {
    picture: SCORE_DRAWINGS.guilds,
    text: 'Rewards from guilds, quests, challenges and earlier makers',
  },
  { picture: 'buildings', text: 'Linnet’s book and your valley' },
  {
    picture: SCORE_DRAWINGS.dreams,
    text: 'Keepsakes from bad dreams. The dreams themselves come back, as weak as they were at first.',
  },
  { picture: 'foraging', text: 'Your garden, spells and outfits' },
  { picture: 'taskSpeed', text: 'Your apprentice, with every job, and your extra tasks' },
];

/**
 * The lodge, which opens with the first Waking. The player passes the book on here, and spends the
 * divinity that they get for it.
 */
@Component({
  imports: [
    About,
    PaintingComponent,
    PassingScene,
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
    .ready {
      max-width: 38rem;
      margin-bottom: 1rem;
      scroll-margin-top: 1rem;
    }
    @media (max-width: 900px) {
      .ready {
        scroll-margin-top: 8rem;
      }
    }
    /* On a wide screen, the lists stand beside the painting and the buttons. */
    @media (min-width: 1100px) {
      .ready {
        display: grid;
        grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
        grid-template-rows: repeat(3, auto) 1fr;
        gap: 0 1.5rem;
        max-width: 76rem;
      }
      .ready h2 {
        grid-column: 1 / -1;
      }
      .ready .compare {
        grid-area: 2 / 2 / span 3;
      }
      .ready .buttons {
        align-self: start;
      }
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
    /* What the player has chosen is lit. */
    .cards .active .well {
      border-color: var(--tint);
      box-shadow:
        inset 0 2px 6px #00000080,
        0 0 16px color-mix(in srgb, var(--tint) 55%, transparent);
    }
    .cards .state {
      display: flex;
      gap: 0.375rem;
      align-items: center;
    }
    .cards .state app-picture {
      width: 1.375rem;
      height: 1.375rem;
    }
    .reward {
      display: flex;
      gap: 0.75rem;
      align-items: center;
      padding: 0.75rem;
      border: 1px solid #f4bd5859;
      border-radius: var(--radius);
      background: linear-gradient(120deg, #f4bd5824, transparent 70%), var(--surface);
    }
    .reward app-picture {
      width: 2.5rem;
      height: 2.5rem;
      filter: drop-shadow(0 0 6px #f4bd5880);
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
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
      gap: 0.75rem;
      align-items: start;
      margin-bottom: 1rem;
    }
    .compare section {
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-top: 3px solid var(--edge);
      border-radius: var(--radius);
      background: var(--surface);
    }
    .compare .kept {
      border-top-color: var(--bonus);
    }
    .compare ul {
      display: grid;
      gap: 0.5rem;
      margin: 0;
      padding: 0;
      font-size: 0.9375rem;
      line-height: 1.3;
      list-style: none;
    }
    .compare li {
      display: flex;
      gap: 0.625rem;
      align-items: center;
    }
    .compare app-picture {
      width: 1.75rem;
      height: 1.75rem;
    }
    /* What starts again has lost its colours. */
    .compare section:not(.kept) app-picture {
      filter: saturate(0.25) brightness(0.8);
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
    <app-passing-scene [book]="passed()" (done)="openBook()" />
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
          <p class="reward">
            <app-picture [of]="emblem" />
            <span>
              If you pass it on now, you’ll have
              <strong>{{ divinity.earned() + score() }} divinity</strong>
              to spend in the next book.
            </span>
          </p>
          <div class="buttons">
            <button type="button" class="special" (click)="ask()">Pass the book on…</button>
          </div>
        }
      </div>
    </div>

    @if (confirming()) {
      <section class="ready" #ready>
        <h2>Pass the book on</h2>
        <app-painting class="passing" [of]="passing" />
        <p class="said">
          This goes back further than a rewrite does, to the day you found the book. The Waking is
          at the end again, and you’ll get there faster than last time.
        </p>
        <div class="compare">
          @for (side of sides(); track side.title) {
            <section [class.kept]="side.isKept">
              <h3>{{ side.title }}</h3>
              <ul role="list">
                @for (each of side.things; track each.text) {
                  <li><app-picture [of]="each.picture" />{{ each.text }}</li>
                }
              </ul>
            </section>
          }
        </div>
        <div class="buttons">
          <button type="button" (click)="confirming.set(false)">Not yet</button>
          <button type="button" class="special" (click)="passOn()">Pass the book on</button>
        </div>
      </section>
    }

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
              [picture]="emblem"
            />
          } @else {
            <span class="state"
              ><app-picture [of]="emblem" />{{
                each.thing.costs.length > 1 ? 'Complete' : 'Yours'
              }}</span
            >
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
  /** The book that has just been passed on, while its scene is on the screen. */
  protected readonly passed = signal<PassedBook | null>(null);
  protected readonly sides = computed(() => [
    {
      title: 'What starts again',
      isKept: false,
      things: this.divinity.gifts().length > 0 ? [...STARTS_AGAIN, GIFTS_TOO] : STARTS_AGAIN,
    },
    { title: 'What you keep', isKept: true, things: KEPT },
  ]);
  protected readonly emblem = DIVINITY;
  private readonly ready = viewChild<ElementRef<HTMLElement>>('ready');
  private readonly injector = inject(Injector);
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

  /** Shows what passing the book on means, which on a wide screen is under both columns. */
  protected ask(): void {
    this.confirming.set(true);
    afterNextRender(() => this.ready()?.nativeElement.scrollIntoView?.({ block: 'start' }), {
      injector: this.injector,
    });
  }

  protected passOn(): void {
    // What was finished in the book, because it all counts from nothing in the next one.
    const lines = this.lines();
    this.game.passOn();
    this.confirming.set(false);
    // Another tab may have done it already.
    if (!this.waking.woken()) this.passed.set({ lines, earned: this.divinity.earned() });
    // It was chosen in the old book, and levels don't go high enough for it now.
    this.view.nextTelling.set(null);
  }

  /** Closes the scene, and shows the page about the new book from the top. */
  protected openBook(): void {
    this.passed.set(null);
    // On a wide screen <main> scrolls, and on a small one the page does.
    for (const page of [document.querySelector('main'), document.documentElement]) {
      page?.scrollTo?.({ top: 0 });
    }
  }
}

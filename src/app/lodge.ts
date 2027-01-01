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
import {
  BOOST_PER_GOD,
  SEAT_IDS,
  xpNeededWith,
  FULL_SCORE,
  GODS_TO_READ,
  SCORE_LINES,
  STRENGTH_NEEDED,
  SeatId,
  counted,
  scoreOf,
} from './divinity.data';
import { DivinityService, PastBook } from './divinity.service';
import { GameService } from './game.service';
import { keepsakeDrawings } from './keepsake-drawings.data';
import { KeepsakePicture } from './keepsake-picture';
import { TREE_IN_THE_GATEWAY, tellKeepsake } from './keepsake-story.data';
import { KeepsakeService } from './keepsake.service';
import { DIVINITY, SCORE_DRAWINGS, SEAT_DRAWINGS, WAX_SEAL, pastBook } from './lodge-drawings.data';
import { CUSHION, lodgePainting, lodgeRoom, passingOn } from './lodge-paintings.data';
import { templeInLodge } from './listening-world.data';
import { ListeningService } from './listening.service';
import { LodgeText, lodgeText } from './lodge-texts.data';
import { PaintingComponent } from './painting';
import { SEATS, godName, seatOf } from './pantheon.data';
import { Introduction } from './introduction';
import { PassedBook, PassingScene } from './passing-scene';
import { Drawing, PictureComponent } from './picture';
import { PictureId } from './pictures.data';
import { ScoreWheel } from './score-wheel';
import { SEAL_GIFT_DRAWINGS } from './seal-gift-drawings.data';
import { SealGiftChoice, SealGifts } from './seal-gifts';
import { SeatChoice } from './seat-choice';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

/** A row of the two lists that the player reads before they pass the book on. */
interface Row {
  /** The player's own keepsake doesn't have one, because it looks different for everybody. */
  picture?: PictureId | Drawing;
  text: string;
}
const STARTS_AGAIN: Row[] = [
  { picture: 'magic', text: 'Everything that starts again when you rewrite' },
  { picture: WAX_SEAL, text: 'Seals, and the level limit they raise' },
  { picture: 'words', text: 'Glyphs and their boosts' },
  { picture: 'leads', text: 'Folios, footnotes, the Index and studies' },
  { picture: SCORE_DRAWINGS.woken, text: 'The Waking: its circles, gifts and bonuses' },
];
/** The god of the Bones only keeps them when the player rewrites. */
const BUILDINGS_TOO: Row = {
  picture: 'buildings',
  text: 'Buildings and stores, including the ones you keep when you rewrite',
};
const GIFTS_TOO: Row = {
  picture: SEAL_GIFT_DRAWINGS.callingCards,
  text: 'The gifts you’ve chosen at the seals',
};
const KEPT: Row[] = [
  { picture: DIVINITY, text: 'Every god in the lodge, and everything they change' },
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
    text: 'What the bad dreams left you. The dreams themselves come back, as weak as they were at first.',
  },
  { picture: 'foraging', text: 'Your garden, spells and outfits' },
  { text: 'Your keepsake, with its marks and signs' },
  { picture: 'taskSpeed', text: 'Your apprentice, with every job, and your extra tasks' },
];

/**
 * The lodge, which opens with the first Waking. The player passes the book on here, and takes a seat in
 * the pantheon each time.
 */
@Component({
  imports: [
    About,
    KeepsakePicture,
    PaintingComponent,
    Introduction,
    PassingScene,
    PictureComponent,
    ScoreWheel,
    SealGiftChoice,
    SealGifts,
    SeatChoice,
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
        grid-template-rows: auto auto 1fr auto auto;
        gap: 0 1.5rem;
        max-width: var(--game-width);
      }
      .ready h2 {
        grid-column: 1 / -1;
      }
      .ready .compare {
        grid-area: 2 / 2 / span 2;
      }
      .ready .seating,
      .ready .buttons {
        grid-column: 1 / -1;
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
    /* These only tell something, so they don't look like buttons. */
    div.card {
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
    }
    div.card.active {
      border-color: #f4bd5859;
    }
    div.card:not(.active) .well {
      filter: saturate(0.25) brightness(0.8);
    }
    .nobody {
      margin-top: auto;
    }
    .who {
      display: grid;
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
    .facts {
      max-width: 38rem;
      margin-bottom: 1rem;
    }
    .facts p {
      max-width: none;
      margin-bottom: 0.375rem;
    }
    .facts progress {
      width: 100%;
    }
    .standing {
      max-width: var(--game-width);
      margin-bottom: 1.5rem;
    }
    .seating {
      margin-bottom: 1rem;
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
    .compare li > app-picture {
      width: 1.75rem;
      height: 1.75rem;
    }
    .compare app-keepsake-picture {
      width: 1.25rem;
      margin: 0 0.25rem;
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
    @if (isOpening()) {
      <app-introduction [book]="divinity.past().length" (closed)="startBook()" />
    }
    <h2>The lodge</h2>
    <app-about topic="lodge">
      Once you’ve performed the Waking, you’re a god, and you can pass the book on: take one of the
      nine seats here, leave the book for yourself on the day you found it, and begin again. Each
      god makes every later book faster and changes how it works, permanently. The more you finish
      in a book, the stronger its god is. In every book after the first, each seal you open also has
      a gift for you, which you choose here. There’s no hurry. You can stay in this book for as long
      as you like.
    </app-about>

    @if (divinity.standing(); as other) {
      <section class="standing">
        <h2>Another you needs a seat</h2>
        <p>
          {{ other.name || 'One of your older selves' }} passed a book on before there were seats
          here, and has been standing by the stove ever since. Choose a seat for them. Their
          strength is {{ other.score }}.
        </p>
        <app-seat-choice [(seat)]="seat" [(name)]="name" />
        <button type="button" class="special" [disabled]="!seat()" (click)="takeSeat()">
          Take this seat
        </button>
      </section>
    }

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
        <h2 data-tour="god-strength">Your strength in this book: {{ score() }} of {{ full }}</h2>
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
              If you pass the book on now, you’ll be a god with a strength of
              <strong>{{ score() }}</strong>.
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
        <app-painting class="passing" [of]="passing()" />
        <p class="said">
          This goes back further than a rewrite does, to the day you found the book. The Waking is
          at the end again, and you’ll get there faster than last time.
        </p>
        @if (xpNeededNext() > 1) {
          <p class="hint">
            Levels take {{ xpNeededNext() }} times as much XP there as in a first book, because you
            bring so much with you. That gets less with more gods. Each god also leaves you
            everything for the circle of their seat, and one of the nine gifts.
          </p>
        } @else {
          <p class="hint">
            Each god leaves you everything for the circle of their seat, and one of the nine gifts.
          </p>
        }
        <div class="seating">
          <h3>{{ divinity.isFull() ? 'Choose a god to join' : 'Choose your seat' }}</h3>
          <p>
            @if (divinity.isFull()) {
              All nine seats are taken, but you can share one. The god there will be as strong as
              the stronger of you.
            } @else {
              You stay in the lodge as a god, and your younger self begins again. You can’t change
              seats later, but the others will still be free next time.
            }
          </p>
          <app-seat-choice [(seat)]="seat" [(name)]="name" />
        </div>
        <div class="compare">
          @for (side of sides(); track side.title) {
            <section [class.kept]="side.isKept">
              <h3>{{ side.title }}</h3>
              <ul role="list">
                @for (each of side.things; track each.text) {
                  <li>
                    @if (each.picture; as picture) {
                      <app-picture [of]="picture" />
                    } @else {
                      <app-keepsake-picture [of]="keepsakeDrawings()" />
                    }
                    {{ each.text }}
                  </li>
                }
              </ul>
            </section>
          }
        </div>
        <div class="buttons">
          <button type="button" (click)="confirming.set(false)">Not yet</button>
          <button type="button" class="special" [disabled]="!seat()" (click)="passOn()">
            {{ seat() ? 'Pass the book on' : 'Choose a seat first' }}
          </button>
        </div>
      </section>
    }

    <h2 class="divinity" data-tour="pantheon">
      <app-picture [of]="emblem" />The pantheon: {{ gods().length }} of {{ cards().length }} gods
    </h2>
    <app-painting class="room" [of]="room()" />
    @if (gods().length > 0) {
      <div class="facts" data-tour="pantheon-strength">
        <p class="fact">
          <span>Speed, XP and everything you make</span>
          <span class="bonus">×{{ boost() }}</span>
        </p>
        @if (xpNeeded() > 1) {
          <p class="fact">
            <span>XP that a level takes in this book</span>
            <span>×{{ xpNeeded() }}</span>
          </p>
        }
        <p class="fact">
          <span>Strength of your pantheon{{ waking.woken() ? ', with you' : '' }}</span>
          <span>{{ strength() }}{{ canRead() ? ' of ' + needed : '' }}</span>
        </p>
        @if (canRead()) {
          <progress
            aria-label="Strength of your pantheon"
            [value]="strength()"
            [max]="needed"
          ></progress>
          <p class="hint">
            {{
              strength() >= needed
                ? 'Together you’re strong enough for the tenth circle.'
                : 'That’s how strong you must be together to draw the tenth circle.'
            }}
          </p>
        }
      </div>
    } @else {
      <p class="hint">
        Nobody sits here yet. When you pass the book on, you take the first of these seats. Each god
        makes everything {{ each }}% faster, and brings the change on their card. They also have a
        sign for your keepsake, which makes it stronger.
      </p>
    }
    <div class="cards">
      @for (card of cards(); track card.seat.id) {
        <div class="card" [class.active]="card.god">
          <span class="card-top">
            <app-picture class="well" [of]="card.drawing" />
            <span class="who">
              <span class="card-name">{{ card.name }}</span>
              @if (card.god) {
                <span class="caption">The seat of {{ card.seat.name }}</span>
              }
            </span>
          </span>
          <span>{{ card.seat.text }}</span>
          <span class="gives">
            <span class="caption">{{ card.god ? 'You have' : 'You get' }}</span>
            <span>{{ card.seat.gives }}</span>
          </span>
          @if (card.god) {
            <span class="state"><app-picture [of]="emblem" />Strength {{ card.god.strength }}</span>
          } @else {
            <span class="hint nobody">Nobody sits here yet</span>
          }
        </div>
      }
    </div>

    @if (divinity.isLater()) {
      <app-seal-gifts />
      <h2>Your earlier books</h2>
      <!-- Safari doesn't call a list without numbers a list, unless it has the role. -->
      <ol class="books" role="list">
        @for (book of divinity.past(); track $index) {
          <li>
            <app-picture [of]="cover($index)" />
            <span>{{ titleOf(book) }}: strength {{ book.score }}</span>
          </li>
        }
      </ol>
    }
  `,
})
export class Lodge {
  protected readonly divinity = inject(DivinityService);
  private readonly temple = inject(ListeningService);
  private readonly keepsake = inject(KeepsakeService);
  protected readonly game = inject(GameService);
  protected readonly waking = inject(WakingService);
  private readonly view = inject(ViewState);
  protected readonly full = FULL_SCORE;

  /** True after the first tap, so that one stray tap can't end the book. */
  protected readonly confirming = signal(false);
  /** The book that has just been passed on, while its scene is on the screen. */
  protected readonly passed = signal<PassedBook | null>(null);
  /** Whether the opening of the new book is on the screen, after that. */
  protected readonly isOpening = signal(false);
  protected readonly sides = computed(() => [
    {
      title: 'What starts again',
      isKept: false,
      things: [
        ...STARTS_AGAIN,
        ...(this.divinity.has('bones') ? [BUILDINGS_TOO] : []),
        ...(this.divinity.gifts().length > 0 ? [GIFTS_TOO] : []),
      ],
    },
    { title: 'What you keep', isKept: true, things: KEPT },
  ]);
  protected readonly emblem = DIVINITY;
  private readonly ready = viewChild<ElementRef<HTMLElement>>('ready');
  private readonly injector = inject(Injector);
  protected readonly cover = pastBook;
  protected readonly keepsakeDrawings = computed(() => {
    const { form, steps, wood, metal, signs, isAwake } = this.keepsake.look();
    return keepsakeDrawings(form, steps, wood, metal, signs, isAwake);
  });
  protected readonly passing = computed(() => passingOn(this.keepsake.look()));
  protected readonly painting = computed(() =>
    lodgePainting(
      this.waking.hasEnded() ? Infinity : this.divinity.past().length,
      this.keepsake.look(),
    ),
  );
  protected readonly gods = this.divinity.gods;
  /** The gods on their chairs, with the player among them. */
  protected readonly room = computed(() => {
    const best = this.waking.bestEnding();
    return lodgeRoom(
      this.gods().length + 1,
      this.gods().map(({ seat }) => seat),
      {
        front: this.waking.hasEnded() ? CUSHION : [],
        list: best === 'utopian' ? 'gone' : best === 'moderate' ? 'covered' : 'old',
        isClear: this.waking.hasLetGo(),
        look: this.keepsake.look(),
        tree: best === 'utopian' ? 'great' : best === 'good' ? 'young' : undefined,
      },
    );
  });
  protected readonly page = computed(() => {
    const books = this.divinity.past().length;
    const isOver = this.waking.hasEnded();
    const { title, text } = lodgeText(books, isOver);
    const more = templeInLodge(books, isOver, this.temple.finished());
    return this.pageFor({ title, text: more ? [...text, more] : text });
  });
  protected readonly score = computed(() => scoreOf(this.game.bookProgress()));
  protected readonly lines = computed(() => {
    const progress = this.game.bookProgress();
    return SCORE_LINES.map((line) => ({
      ...line,
      have: counted(line, progress),
      drawing: SCORE_DRAWINGS[line.id],
    }));
  });
  /** All nine seats, with whoever sits there. */
  protected readonly cards = computed(() =>
    SEATS.map((seat) => {
      const god = this.gods().find((each) => each.seat === seat.id);
      return {
        seat,
        god,
        name: god ? godName(god.name, god.seat) : `The seat of ${seat.name}`,
        drawing: SEAT_DRAWINGS[seat.id],
      };
    }),
  );
  protected readonly needed = STRENGTH_NEEDED;
  protected readonly strength = computed(() => this.divinity.strengthWith(this.game.ownStrength()));
  /** What the tenth circle needs is a secret until there are a few gods. */
  protected readonly canRead = computed(() => this.gods().length >= GODS_TO_READ);
  protected readonly each = Math.round(100 * (BOOST_PER_GOD - 1));
  protected readonly boost = computed(() => (BOOST_PER_GOD ** this.gods().length).toFixed(2));

  protected readonly xpNeeded = computed(() => xpNeededWith(this.gods().length));
  /** The same for the next book, where the player is one of the gods. */
  protected readonly xpNeededNext = computed(() =>
    xpNeededWith(Math.min(SEAT_IDS.length, this.gods().length + 1)),
  );

  /** The seat that the player has tapped, and the name that they have written. */
  protected readonly seat = signal<SeatId | null>(null);
  protected readonly name = signal('');

  constructor() {
    this.divinity.seen.set(this.waking.wakings());
  }

  /** Fills in the keepsake, and adds the tree that grew out of it in the two best endings. */
  private pageFor({ title, text }: LodgeText): LodgeText {
    const all = this.waking.hasLetGo() ? [...text, TREE_IN_THE_GATEWAY] : text;
    return { title, text: all.map((paragraph) => tellKeepsake(paragraph, this.keepsake)) };
  }

  protected titleOf(book: PastBook): string {
    if (!book.seat) return book.name || 'Still standing';
    return `${godName(book.name, book.seat)}, ${seatOf(book.seat).name}`;
  }

  protected takeSeat(): void {
    const seat = this.seat();
    if (!seat) return;
    this.game.takeSeat(seat, this.name());
    this.clearChoice();
  }

  private clearChoice(): void {
    this.seat.set(null);
    this.name.set('');
  }

  /** Shows what passing the book on means, which on a wide screen is under both columns. */
  protected ask(): void {
    this.clearChoice();
    this.confirming.set(true);
    afterNextRender(() => this.ready()?.nativeElement.scrollIntoView?.({ block: 'start' }), {
      injector: this.injector,
    });
  }

  protected passOn(): void {
    const seat = this.seat();
    if (!seat) return;
    // What was finished in the book, because it all counts from nothing in the next one.
    const lines = this.lines();
    this.game.passOn(seat, this.name());
    this.confirming.set(false);
    // Another tab may have done it already.
    if (!this.waking.woken()) {
      const god = this.gods().find((each) => each.seat === seat)!;
      this.passed.set({
        lines,
        name: godName(god.name, seat),
        drawing: SEAT_DRAWINGS[seat],
        gods: this.gods().length,
      });
    }
    this.clearChoice();
    // It was chosen in the old book, and levels don't go high enough for it now.
    this.view.nextTelling.set(null);
  }

  /** Closes the scene, and goes on to how the new book begins. Closing calls this a second time. */
  protected openBook(): void {
    if (!this.passed()) return;
    this.passed.set(null);
    this.isOpening.set(true);
  }

  /** Shows the page about the new book from the top. */
  protected startBook(): void {
    this.isOpening.set(false);
    // On a wide screen <main> scrolls, and on a small one the page does.
    for (const page of [document.querySelector('main'), document.documentElement]) {
      page?.scrollTo?.({ top: 0 });
    }
    afterNextRender(() => document.querySelector('main')?.focus({ preventScroll: true }), {
      injector: this.injector,
    });
  }
}

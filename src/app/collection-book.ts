import { Component, computed, inject, signal } from '@angular/core';
import { About } from './about';
import { ANCIENT_LINES, DEVICES, RARITIES, RUINS, Ruin } from './archaeology.data';
import { ArchaeologyService, inText } from './archaeology.service';
import { BOOK_PAGES, BookPageId, LEGENDS_NEEDED } from './book.data';
import { BookService } from './book.service';
import { DREAM_TEXTS } from './dream-texts.data';
import { DreamService } from './dream.service';
import { DREAMS } from './dreams.data';
import { EggService } from './egg.service';
import { RARE_COLOURS } from './eggs.data';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { findDrawing } from './festival-texts.data';
import { FestivalService } from './festival.service';
import { FESTIVALS } from './festivals.data';
import { ITEMS, ItemLineId, WORDS } from './game.data';
import { GameService } from './game.service';
import { plantDrawing } from './garden-texts.data';
import { GARDEN_PLANTS } from './garden.data';
import { GardenService } from './garden.service';
import { RUIN_TEXTS, RUNE_TEXTS, STRAY_TEXTS } from './lore.data';
import { GUILD_STORY_COUNT, LoreService } from './lore.service';
import { LastPage } from './last-page';
import { Drawing, PictureComponent } from './picture';
import { Picture, PictureId } from './pictures.data';
import { PrestigeService } from './prestige.service';
import { LEGENDARY_NAMES } from './qualities.data';
import { RITUAL_PAIRS } from './rituals.data';
import { SecretService } from './secret.service';
import { SECRETS } from './secrets.data';
import { SpellService } from './spell.service';
import { SPELLS } from './spells.data';
import { TitleService } from './title.service';
import { TELLINGS } from './tellings.data';
import { TITLES } from './titles.data';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';

/** One thing in the book. */
interface Entry {
  /** What it's called, or null while the player doesn't have it. */
  name: string | null;
  /** Where it comes from, or how to get it. */
  note: string;
  picture?: PictureId | Picture | Drawing;
  /** Whether there is nothing left to find here. Only for an entry that stands for several things. */
  isWhole?: boolean;
}

const entry = (
  has: boolean,
  name: string,
  note: string,
  picture?: PictureId | Picture | Drawing,
): Entry => ({
  name: has ? name : null,
  note,
  picture,
});

/** The collection book: everything that there is to find, with gaps for what is missing. */
@Component({
  imports: [About, LastPage, PictureComponent],
  selector: 'app-collection-book',
  styles: `
    progress {
      width: 100%;
    }
    .whole {
      margin-bottom: 1rem;
    }
    .last {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 1rem;
      align-items: center;
      margin-bottom: 1rem;
    }
    .last p {
      margin: 0;
      color: var(--muted);
    }
    .last.ready {
      padding: 0.75rem;
      border: 1px solid var(--accent);
      border-radius: var(--radius);
      background: linear-gradient(100deg, #f4bd5829, transparent 65%), var(--surface);
    }
    .ready p {
      color: var(--text);
      font-family: var(--story-font);
      font-size: 1.125rem;
    }
    .pages {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
      grid-auto-flow: dense;
      gap: 0.5rem;
      max-width: var(--game-width);
    }
    /* An open page needs the whole width for its list. */
    details[open] {
      grid-column: 1 / -1;
    }
    details {
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      font-variant-numeric: tabular-nums;
    }
    details.full {
      border-color: #f4bd5859;
      background: linear-gradient(100deg, #f4bd5829, transparent 65%), var(--surface);
    }
    summary {
      display: grid;
      grid-template-columns: 1fr auto;
      gap: 0.25rem 0.75rem;
      padding: 0.75rem;
      cursor: pointer;
    }
    summary > .bonus,
    summary > progress {
      grid-column: 1 / -1;
    }
    summary progress {
      height: 0.3125rem;
    }
    .full strong {
      color: var(--accent);
    }
    .reward,
    .about {
      color: var(--muted);
      font-size: 0.875rem;
    }
    .reward {
      grid-column: 1 / -1;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
      gap: 0.375rem;
      margin: 0;
      padding: 0 0.75rem 0.75rem;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: 2.5rem 1fr;
      gap: 0 0.625rem;
      align-items: center;
      min-height: 2.75rem;
      padding: 0.25rem 0.375rem;
      border-radius: 8px;
      background: #ffffff0a;
      line-height: 1.25;
    }
    li.missing {
      border: 1px dashed var(--line);
      background: none;
    }
    .well,
    .gap {
      grid-row: 1 / 3;
      width: 2.5rem;
      height: 2.5rem;
    }
    .gap {
      display: grid;
      place-items: center;
      color: var(--muted);
      font-family: var(--story-font);
      font-size: 1.375rem;
    }
    .alone {
      grid-row: 1 / 3;
    }
  `,
  template: `
    <h2>Collection book: {{ percent() }}%</h2>
    <app-about topic="collection">
      Everything there is to find, and gaps for what you don’t have yet. A full page makes you a
      little stronger, permanently, and you keep the book when you rewrite the myth.
    </app-about>
    <progress
      class="whole"
      aria-label="How full the book is"
      [value]="percent()"
      max="100"
    ></progress>
    <div class="last" [class.ready]="book.isComplete()">
      @if (book.isComplete()) {
        <p>Every page is full. There’s one more behind the last of them.</p>
        <button type="button" [class.special]="!book.ended()" (click)="book.openLastPage()">
          {{ book.ended() ? 'Read the last page again' : 'Turn to the last page' }}
        </button>
      } @else {
        <p>
          {{ fullPages() }} of {{ pages().length }} pages are full. Fill them all, and see what’s at
          the back.
        </p>
      }
    </div>
    @defer (when book.sceneOpen()) {
      <app-last-page />
    }
    <div class="pages">
      @for (page of pages(); track page.id) {
        <details [class.full]="page.isFull" (toggle)="toggle($event, page.id)">
          <summary>
            <strong>{{ page.name }}</strong>
            <span>{{ page.have }} of {{ page.goal }}</span>
            <progress aria-hidden="true" [value]="page.have" [max]="page.goal"></progress>
            @if (page.rewardText; as reward) {
              @if (page.isFull) {
                <span class="bonus">{{ reward }}</span>
              } @else {
                <span class="reward">For a full page: {{ reward }}</span>
              }
            } @else {
              <span class="reward">Only for the stories</span>
            }
          </summary>
          <!-- Only an open page needs its list, because some of them are long. -->
          @if (open().has(page.id)) {
            <ul>
              @for (each of list(page.id); track $index) {
                <li [class.missing]="each.name === null">
                  @if (each.name !== null && each.picture) {
                    <app-picture class="well" [of]="each.picture" />
                  } @else {
                    <span class="gap" aria-hidden="true">{{
                      each.name === null ? '?' : each.isWhole === false ? '…' : '✓'
                    }}</span>
                  }
                  @if (each.name !== null) {
                    <strong [class.alone]="!each.note">{{ each.name }}</strong>
                  }
                  @if (each.note || each.name === null) {
                    <span class="about" [class.alone]="each.name === null">
                      {{ each.note || 'Not found yet'
                      }}{{ each.times > 1 ? ' ×' + each.times : '' }}
                    </span>
                  }
                </li>
              }
            </ul>
          }
        </details>
      }
    </div>
  `,
})
export class CollectionBook {
  private readonly game = inject(GameService);
  protected readonly book = inject(BookService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly dreams = inject(DreamService);
  private readonly eggs = inject(EggService);
  private readonly familiars = inject(FamiliarService);
  private readonly festivals = inject(FestivalService);
  private readonly garden = inject(GardenService);
  private readonly lore = inject(LoreService);
  private readonly prestige = inject(PrestigeService);
  private readonly secrets = inject(SecretService);
  private readonly spells = inject(SpellService);
  private readonly titles = inject(TitleService);
  private readonly wayfaring = inject(WayfaringService);

  /** The pages that the player has opened. */
  protected readonly open = signal<ReadonlySet<BookPageId>>(new Set());

  protected readonly pages = computed(() => {
    const state = this.game.bookState();
    return BOOK_PAGES.map((page) => ({
      ...page,
      have: Math.min(page.goal, page.have(state)),
      isFull: this.book.full().includes(page.id),
    }));
  });
  protected readonly fullPages = computed(() => this.pages().filter(({ isFull }) => isFull).length);
  /** Rounded down, so that 100% really means everything. */
  protected readonly percent = computed(() => {
    const sum = (count: 'have' | 'goal') =>
      this.pages().reduce((total, page) => total + page[count], 0);
    return Math.floor((100 * sum('have')) / sum('goal'));
  });

  /** What is on each page. Nothing here gives away more than the rest of the game does. */
  private readonly entries: Record<BookPageId, () => Entry[]> = {
    familiars: () =>
      FAMILIARS.map(({ id, name, clue }) => {
        const has = this.familiars.found().includes(id);
        return entry(has, name, has ? `Level ${this.familiars.level(id)}` : clue, id);
      }),
    colours: () =>
      RARE_COLOURS.map((colour) => {
        const has = this.eggs.rare().includes(colour);
        const { name } = FAMILIARS.find(({ id }) => id === colour.familiar)!;
        const isMet = this.familiars.found().includes(colour.familiar);
        const where = isMet ? `${name}, from an egg` : 'From an egg, once you know the familiar';
        return entry(
          has,
          colour.name,
          has ? colour.rewardText : where,
          this.eggs.drawingOf(colour),
        );
      }),
    notes: () =>
      PLACES.filter(({ notes }) => notes.length > 0).map((place) =>
        this.part(
          this.game.canVisit(place) ? place.name : null,
          this.wayfaring.notes()[place.id] ?? 0,
          place.notes.length,
          'A place you can’t send anybody to yet',
        ),
      ),
    artefacts: () =>
      RUINS.flatMap((ruin) =>
        ruin.artefacts.map(({ id, name }, index) =>
          entry(
            (this.archaeology.copies()[id] ?? 0) > 0,
            name,
            this.where(ruin, RARITIES[index].name.toLowerCase()),
          ),
        ),
      ),
    blueprints: () =>
      RUINS.map((ruin) => {
        const pages = Math.min(ruin.pages, this.archaeology.pages()[ruin.blueprint] ?? 0);
        const name = [...DEVICES, ...ANCIENT_LINES].find(({ id }) => id === ruin.blueprint)!.name;
        return entry(
          this.archaeology.hasBlueprint(ruin),
          name,
          this.where(ruin, `${pages} of ${ruin.pages} pages`),
          ruin.blueprint,
        );
      }),
    wonders: () =>
      RUINS.map((ruin) => {
        const has = this.archaeology.wonders().includes(ruin.id);
        const { name, rewardText } = ruin.wonder;
        return entry(has, name, has ? rewardText : this.where(ruin));
      }),
    texts: () => {
      const strays = this.lore.strays();
      const countOf = (texts: unknown[]) => strays.filter((text) => texts.includes(text)).length;
      return [
        ...RUIN_TEXTS.map(({ ruin, texts }) =>
          this.part(
            this.archaeology.ruins().find(({ id }) => id === ruin)?.name ?? null,
            this.lore.from(ruin).length,
            texts.length,
            'A ruin you haven’t found yet',
          ),
        ),
        this.part('On the runes', countOf(RUNE_TEXTS), RUNE_TEXTS.length),
        this.part('Here and there', countOf(STRAY_TEXTS), STRAY_TEXTS.length),
        this.part('From the guilds', this.lore.guildStories().length, GUILD_STORY_COUNT),
      ];
    },
    plants: () =>
      GARDEN_PLANTS.map(({ id, name, parents }) =>
        entry(
          this.garden.isKnown(id),
          name,
          parents ? 'A cross between two others' : 'Seeds from foraging',
          plantDrawing(id),
        ),
      ),
    spells: () =>
      SPELLS.map((spell) =>
        entry(this.spells.isKnown(spell), spell.name, `${spell.runes.length} runes`, spell.picture),
      ),
    words: () =>
      WORDS.map(({ id, name, meaning }) => {
        const has = this.book.words().includes(id);
        return entry(has, name, has ? meaning : `Write ${name} on an item`);
      }),
    pairs: () =>
      RITUAL_PAIRS.map(({ id, name, text }) => {
        const has = this.prestige.pairsFound().includes(id);
        return entry(has, name, has ? text : 'Two rituals at the same time');
      }),
    dreams: () =>
      DREAMS.map((dream) => {
        const has = this.dreams.winsOver(dream) > 0;
        const isOpen = this.dreams.open().includes(dream);
        const note = isOpen ? `${dream.name}, not beaten yet` : '';
        return entry(has, dream.name, has ? dream.keepsake.name : note, DREAM_TEXTS[dream.id]);
      }),
    legends: () => [
      ...this.book
        .legends()
        .map((line) =>
          entry(true, LEGENDARY_NAMES[line], `Legendary ${this.kindOf(line)}`, `${line}1`),
        ),
      ...Array.from({ length: Math.max(0, LEGENDS_NEEDED - this.book.legends().length) }, () =>
        entry(false, '', 'Any kind of item that you don’t have here yet'),
      ),
    ],
    titles: () =>
      TITLES.map(({ id, name, description, effects }) =>
        entry(
          this.titles.earned().includes(id),
          name,
          description,
          Object.keys(effects)[0] as PictureId,
        ),
      ),
    festivals: () =>
      FESTIVALS.flatMap(({ name: festival, finds }) =>
        finds.map(({ id, name }) =>
          entry(this.festivals.finds().includes(id), name, festival, findDrawing(id)),
        ),
      ),
    tellings: () => {
      const done = this.prestige.tellingsDone();
      const note = this.prestige.tellingsOpen() > 0 ? 'One of her tellings' : 'After the Waking';
      return TELLINGS.map(({ id, name }) =>
        entry(done.includes(id), name, done.includes(id) ? '' : note),
      );
    },
    secrets: () =>
      SECRETS.map(({ id, title }) => entry(this.secrets.found().includes(id), title, '')),
  };

  /** What a page shows: what the player has, and then the gaps, once for all that look the same. */
  protected list(id: BookPageId): (Entry & { times: number })[] {
    const shown: (Entry & { times: number })[] = [];
    for (const each of this.entries[id]()) {
      const same = shown.find(({ name, note }) => name === null && note === each.note);
      if (each.name === null && same) same.times += 1;
      else shown.push({ ...each, times: 1 });
    }
    return [
      ...shown.filter(({ name }) => name !== null),
      ...shown.filter(({ name }) => name === null),
    ];
  }

  protected toggle(event: Event, id: BookPageId): void {
    if ((event.target as HTMLDetailsElement).open) this.open.update((ids) => new Set([...ids, id]));
  }

  /** An entry that stands for several things from one place. Without a name, the place is unknown. */
  private part(name: string | null, have: number, all: number, unknown = ''): Entry {
    return { name, note: name === null ? unknown : `${have} of ${all}`, isWhole: have === all };
  }

  /** Where something from a ruin is, without saying much about a ruin that nobody has found. */
  private where(ruin: Ruin, more = ''): string {
    if (!this.archaeology.ruins().includes(ruin)) return 'From a ruin you haven’t found yet';
    return [`From ${inText(ruin.name)}`, more].filter(Boolean).join(', ');
  }

  /** What an item is, without its material: "Oak staff" is a staff. */
  private kindOf(line: ItemLineId): string {
    return ITEMS.find((item) => item.line === line)!
      .name.split(' ')
      .at(-1)!;
  }
}

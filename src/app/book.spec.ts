import { TestBed } from '@angular/core/testing';
import { RUINS } from './archaeology.data';
import { BOOK_PAGES, BookState, LEGENDS_NEEDED } from './book.data';
import { BookService } from './book.service';
import { CollectionBook } from './collection-book';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { ITEM_LINES, WORDS } from './game.data';
import { GameService } from './game.service';
import { GardenService } from './garden.service';
import { LAST_PAGE, MARKET_PAINTING, SHELF_PAINTING } from './last-page.data';
import { LoreService } from './lore.service';
import { PrestigeService } from './prestige.service';
import { SecretService } from './secret.service';
import { MORNING } from './test-time';
import { WaitingService } from './waiting.service';

describe('The collection book', () => {
  let game: GameService;
  let book: BookService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [CollectionBook] });
    game = TestBed.inject(GameService);
    book = TestBed.inject(BookService);
  };
  /** Counts for a player who is one short of a full page everywhere, or not at all. */
  const almost = (short: number): BookState => {
    const lots = 1_000;
    const state = {} as Record<string, number>;
    for (const { have, goal } of BOOK_PAGES) {
      const key = /state\.(\w+)/.exec(have.toString())?.[1];
      if (key) state[key] = goal - short;
    }
    expect(Object.values(state).every((count) => count < lots)).toBe(true);
    return state as unknown as BookState;
  };
  const getRich = () =>
    game.amounts.update((amounts) => {
      const rich = { ...amounts };
      for (const { id } of game.resources) rich[id] = 1e9;
      return rich;
    });
  const tick = () => vi.advanceTimersByTime(200);

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should give a little for every full page, except for the secrets', () => {
    for (const { id, goal, effects, rewardText } of BOOK_PAGES) {
      expect(goal).toBeGreaterThan(0);
      const factors = Object.values(effects);
      if (id === 'secrets') {
        expect(factors).toEqual([]);
        expect(rewardText).toBeNull();
        continue;
      }
      expect(factors).toHaveLength(1);
      const percent = Math.round((factors[0] - 1) * 100);
      expect(Math.abs(percent)).toBeGreaterThan(0);
      expect(Math.abs(percent)).toBeLessThanOrEqual(5);
      expect(rewardText).toContain(`${Math.abs(percent)}%`);
    }
  });

  it('should fill a page with the last thing on it, and only once', () => {
    expect(book.fill(almost(1))).toEqual([]);
    expect(book.fill(almost(0))).toEqual(BOOK_PAGES);
    expect(book.fill(almost(0))).toEqual([]);
    // An update can add something to collect. A full page stays full.
    expect(book.fill(almost(1))).toEqual([]);
    expect(book.full()).toHaveLength(BOOK_PAGES.length);
  });

  it('should count what the player has, and give the bonus of a full page', () => {
    const prestige = TestBed.inject(PrestigeService);
    const familiars = TestBed.inject(FamiliarService);
    tick();
    expect(book.full()).toEqual([]);
    familiars.found.set(FAMILIARS.map(({ id }) => id));
    const before = prestige.effects().learning;
    tick();
    expect(book.full()).toEqual(['familiars']);
    expect(prestige.effects().learning).toBeCloseTo(before * 1.05);
    expect(game.log().some((line) => line.includes('Familiars learn 5% faster'))).toBe(true);
  });

  it('should remember the words and the legendary items after they are gone', () => {
    getRich();
    vi.mocked(Math.random).mockReturnValue(0.99999);
    const staff = game.items.find(({ line }) => line === 'staff')!;
    game.craft(staff);
    expect(book.legends()).toEqual(['staff']);
    game.write(staff, WORDS[0]);
    expect(book.words()).toEqual([WORDS[0].id]);
    game.crafted.set([]);
    game.written.set({});
    game.save();
    start();
    expect(book.legends()).toEqual(['staff']);
    expect(book.words()).toEqual([WORDS[0].id]);
  });

  it('should find the words and legendary items in a save from before the book', () => {
    getRich();
    vi.mocked(Math.random).mockReturnValue(0.99999);
    const staff = game.items.find(({ line }) => line === 'staff')!;
    game.craft(staff);
    game.write(staff, WORDS[0]);
    book.load(null);
    game.save();
    start();
    expect(book.legends()).toEqual(['staff']);
    expect(book.words()).toEqual([WORDS[0].id]);
  });

  it('should ignore what isn’t right in a save', () => {
    book.load({
      full: ['familiars', 'socks'],
      words: 'glow',
      legends: ['robe', 'robe', 3],
    } as never);
    expect(book.save()).toEqual({
      full: ['familiars'],
      words: [],
      legends: ['robe'],
      ended: false,
    });
  });

  describe('the page at the back', () => {
    const fillAll = () => {
      vi.spyOn(game, 'bookState').mockReturnValue(almost(0));
      tick();
    };
    const waits = () =>
      TestBed.inject(WaitingService)
        .things()
        .some(({ id }) => id === 'lastPage');

    it('should stay closed until every page is full', () => {
      vi.spyOn(game, 'bookState').mockReturnValue({ ...almost(0), secrets: 0 });
      tick();
      expect(book.full()).toHaveLength(BOOK_PAGES.length - 1);
      expect(book.isComplete()).toBe(false);
      book.openLastPage();
      expect(book.sceneOpen()).toBe(false);
      expect(waits()).toBe(false);
      fillAll();
      expect(book.isComplete()).toBe(true);
      expect(waits()).toBe(true);
      expect(game.log().some((line) => line.includes('one more page, at the back'))).toBe(true);
    });

    it('should stay open once the player has read it, also after an update', () => {
      fillAll();
      book.openLastPage();
      expect(book.sceneOpen()).toBe(true);
      expect(waits()).toBe(false);
      game.save();
      start();
      expect(book.ended()).toBe(true);
      expect(book.sceneOpen()).toBe(false);
      book.full.set([]);
      expect(book.isComplete()).toBe(true);
    });

    it('should tell the last part of the story, and then show the whole game', async () => {
      fillAll();
      // The page loads late, and that takes real time.
      vi.useRealTimers();
      const fixture = TestBed.createComponent(CollectionBook);
      await fixture.whenStable();
      const page = fixture.nativeElement as HTMLElement;
      const press = async (text: string) => {
        const buttons = [...page.querySelectorAll('button')];
        buttons.find((each) => each.textContent!.includes(text))!.click();
        await fixture.whenStable();
      };
      await press('Turn to the last page');
      await vi.waitUntil(() => page.querySelector('.words'), 10_000);
      for (const text of LAST_PAGE) {
        expect(page.querySelector('.words')!.textContent).toContain(text);
        await press('Go on');
      }
      const story = page.querySelector('app-whole-story')!.textContent!;
      expect(story).toContain('Tellings');
      expect(story).toContain('Mana');
      await press('Close the book');
      expect(book.sceneOpen()).toBe(false);
      expect(page.textContent).toContain('Read the last page again');
    });

    it('should paint both pictures with numbers that a browser understands', () => {
      for (const { strokes, lights } of [SHELF_PAINTING, MARKET_PAINTING]) {
        for (const { d, at } of strokes) {
          expect(d + (at ?? '')).not.toMatch(/NaN|undefined|Infinity/);
        }
        for (const { x, y } of lights ?? []) {
          expect(x >= 0 && x <= 320 && y >= 0 && y <= 160).toBe(true);
        }
      }
    });
  });

  describe('on the screen', () => {
    const show = () => {
      const fixture = TestBed.createComponent(CollectionBook);
      fixture.detectChanges();
      return { fixture, page: fixture.nativeElement as HTMLElement };
    };
    /** Gaps that look the same are shown once, with a number such as "×36" behind them. */
    const countIn = (details: HTMLElement, what: string) =>
      [...details.querySelectorAll(what)].reduce(
        (sum, { textContent }) => sum + Number(/×(\d+)\s*$/.exec(textContent!)?.[1] ?? 1),
        0,
      );
    const openAll = ({ fixture, page }: ReturnType<typeof show>) => {
      for (const details of page.querySelectorAll('details')) {
        details.open = true;
        details.dispatchEvent(new Event('toggle'));
      }
      fixture.detectChanges();
      return [...page.querySelectorAll('details')].map((each) => ({
        name: each.querySelector('strong')!.textContent!,
        entries: countIn(each, 'li'),
        missing: countIn(each, 'li.missing'),
        text: each.textContent!,
      }));
    };

    it('should start empty, without naming what the player hasn’t found', () => {
      const shown = show();
      expect(shown.page.textContent).toContain('Collection book: 0%');
      expect(shown.page.querySelectorAll('li')).toHaveLength(0);
      const pages = openAll(shown);
      const pageOf = (name: string) => pages.find((each) => each.name === name)!;
      expect(pages).toHaveLength(BOOK_PAGES.length);
      expect(pageOf('Familiars').missing).toBe(FAMILIARS.length);
      expect(pageOf('Legendary items').missing).toBe(LEGENDS_NEEDED);
      for (const { name, wonder } of RUINS.slice(1)) {
        expect(shown.page.textContent).not.toContain(name);
        expect(shown.page.textContent).not.toContain(wonder.name);
      }
      expect(pageOf('Garden plants').text).not.toContain('Moonbell');
    });

    it('should have one entry for each thing that a page counts', () => {
      const pages = openAll(show());
      const inParts = ['Notes from the road', 'Lost texts'];
      for (const { name, goal } of BOOK_PAGES.filter((page) => !inParts.includes(page.name))) {
        expect(pages.find((page) => page.name === name)!.entries, name).toBe(goal);
      }
      // These are listed by the place that they come from, and add up to the same.
      for (const { name, goal } of BOOK_PAGES.filter((page) => page.name === 'Lost texts')) {
        expect(TestBed.inject(LoreService).total, name).toBe(goal);
      }
    });

    it('should show what the player has', () => {
      TestBed.inject(FamiliarService).found.set(['hedgehog']);
      TestBed.inject(GardenService).load({ known: ['daisy'] });
      TestBed.inject(SecretService).find('lawn');
      ITEM_LINES.slice(0, 6).forEach((line) => book.addLegend(line));
      const shown = show();
      const pages = openAll(shown);
      const text = shown.page.textContent!;
      expect(text).toContain('Hedgehog');
      expect(text).toContain('A lawn');
      expect(text).toContain('Lampwood');
      expect(text).toContain('Legendary staff');
      expect(pages.find(({ name }) => name === 'Garden plants')!.missing).toBe(31);
      // More than the page needs still counts as five.
      expect(pages.find(({ name }) => name === 'Legendary items')!.text).toContain('5 of 5');
    });

    it('should only be 100% full when nothing is missing', () => {
      vi.spyOn(game, 'bookState').mockReturnValue(almost(0));
      expect(show().page.textContent).toContain('Collection book: 100%');
      const state = almost(0);
      vi.mocked(game.bookState).mockReturnValue({ ...state, secrets: state.secrets - 1 });
      expect(show().page.textContent).toContain('Collection book: 99%');
    });
  });
});

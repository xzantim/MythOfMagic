import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BOOK_PAGES } from './book.data';
import { CHAPTER_TEXTS } from './chapter-texts.data';
import { ChapterArt } from './chapter-art';
import { ChapterPainting } from './chapter-painting';
import { SEAT_IDS } from './divinity.data';
import { DivinityService } from './divinity.service';
import { ENDING_IDS } from './endings.data';
import { GameService } from './game.service';
import { GuildPlanner } from './guild-planner.service';
import { GUILDS } from './guilds.data';
import { LAST_ENDINGS } from './last-ending.data';
import { TEMPLE_MOMENTS } from './listening-moments.data';
import { ListeningPapers, PAPER_COUNT } from './listening-papers';
import { SCENES } from './listening-texts.data';
import {
  CHAPTER_MENTIONS,
  LODGE_AFTER_THE_END,
  LODGE_MENTIONS,
  RUMOURS,
  TEMPLE_PAGES,
  rumourAt,
  templeInLodge,
  withTemple,
} from './listening-world.data';
import { ListeningService } from './listening.service';
import { Lodge } from './lodge';
import { TIMES } from './lodge-texts.data';
import { MomentService } from './moment.service';
import { PageText } from './page-text';
import { PEOPLE } from './quest-list.data';
import { QuestBoard } from './quest-board';
import { QuestService } from './quest.service';
import { ReadinessService } from './readiness.service';
import { ALL_TITLES, TITLES } from './titles.data';
import { Story } from './story';
import { StoryService } from './story.service';
import { WakingService } from './waking.service';

const EPILOGUE = 'What everybody knows';
/** The last stage of each room. */
const ROOM_ENDS = [20, 34, 46, 57, 67, 76, 84, 92, 100];

/** What the rest of the world says about the Listening Temple. */
describe('The Temple in the rest of the world', () => {
  let temple: ListeningService;
  let divinity: DivinityService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    temple = TestBed.inject(ListeningService);
    divinity = TestBed.inject(DivinityService);
  });
  afterEach(() => vi.restoreAllMocks());

  const build = (stages: number) => {
    while (temple.finished() < stages) temple.finishStage();
  };
  const passBooks = (books: number) =>
    divinity.past.set(SEAT_IDS.slice(0, books).map((seat) => ({ seat, name: '', score: 100 })));
  const textOf = (fixture: ComponentFixture<unknown>) => {
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent!;
  };

  it('should have words without mistakes, and never name a number of stages', () => {
    const all = JSON.stringify([
      CHAPTER_MENTIONS,
      TEMPLE_PAGES,
      LODGE_MENTIONS,
      LODGE_AFTER_THE_END,
      RUMOURS,
      TEMPLE_MOMENTS,
      withTemple(EPILOGUE, ['a', 'b'], 100),
    ]);
    expect(all).not.toMatch(/undefined|%/);
    expect(all).not.toMatch(/[a-z]'[a-z]|\\"/);
    // Her whole name and the First Dream are only for the endings.
    expect(all).not.toMatch(/elspeth|first dream/i);
  });

  it('should add a paragraph to a chapter once so much is standing, and change nothing else', () => {
    for (const [title, { from, at, text }] of Object.entries(CHAPTER_MENTIONS)) {
      const old = CHAPTER_TEXTS[title];
      expect(old, title).toBeTruthy();
      expect(withTemple(title, old, from - 1)).toEqual(old);
      const now = withTemple(title, old, from);
      expect(now).toHaveLength(old.length + 1);
      expect(now.indexOf(text)).toBe(at ?? old.length);
      expect(now.filter((each) => each !== text)).toEqual(old);
      // All of it fits into the first room, which is all that a first book has.
      expect(from).toBeLessThanOrEqual(20);
    }
    for (const title of Object.keys(CHAPTER_TEXTS)) {
      expect(withTemple(title, CHAPTER_TEXTS[title], 0)).toEqual(CHAPTER_TEXTS[title]);
    }
  });

  it('should tell in the last chapter what became of it, with the words over the gate', () => {
    const old = CHAPTER_TEXTS[EPILOGUE];
    expect(withTemple(EPILOGUE, old, 99)).toEqual(old);
    const read = (motto?: string) =>
      withTemple(EPILOGUE, old, 100, motto ? { motto } : {}).join(' ');
    expect(read('in')).toContain('“Come in.”');
    expect(read('ask')).toContain('“Ask us anything.”');
    expect(read('knock')).toContain('“Knock loudly, we’re listening.”');
    expect(read()).toContain('“Come in.”');
    expect(read('nonsense')).toContain('“Come in.”');
  });

  it('should show those paragraphs on the page of a chapter', () => {
    const fixture = TestBed.createComponent(PageText);
    fixture.componentRef.setInput('of', 'The night before');
    expect(textOf(fixture)).not.toContain('Who lives up there?');
    build(18);
    expect(textOf(fixture)).toContain('Who lives up there?');
  });

  it('should have a page for each later book, once the rooms before it are standing', () => {
    expect(TEMPLE_PAGES).toHaveLength(ROOM_ENDS.length);
    const story = TestBed.inject(StoryService);
    story.load(3);
    const inOrder = () => {
      const page = TestBed.createComponent(Story).componentInstance as unknown as {
        pages: () => { name: string; title: string; templePage?: number }[];
      };
      return page.pages();
    };
    const pages = () => [...inOrder()].reverse();
    const ofTemple = () => pages().filter(({ templePage }) => templePage !== undefined);
    build(20);
    expect(ofTemple()).toEqual([]);
    passBooks(1);
    expect(ofTemple().map(({ title }) => title)).toEqual(['From the Temple, book 2']);
    // The page by the newest god stays on top.
    expect(pages()[0].name).toBe(SEAT_IDS[0]);
    passBooks(3);
    expect(ofTemple()).toHaveLength(1);
    build(34);
    expect(ofTemple()).toHaveLength(2);
    build(100);
    expect(ofTemple()).toHaveLength(3);
    passBooks(9);
    const all = pages().map(({ name }) => name);
    expect(ofTemple()).toHaveLength(9);
    expect(new Set(all).size).toBe(all.length);
  });

  it('should have words, a painting and a drawing for each of those pages', () => {
    TEMPLE_PAGES.forEach((words, page) => {
      const text = TestBed.createComponent(PageText);
      text.componentRef.setInput('of', `temple.${page}`);
      text.componentRef.setInput('templePage', page);
      expect(textOf(text)).toContain(words[0]);
      for (const component of [ChapterPainting, ChapterArt]) {
        const fixture = TestBed.createComponent<ChapterPainting | ChapterArt>(component);
        fixture.componentRef.setInput('of', `temple.${page}`);
        fixture.detectChanges();
        const html = (fixture.nativeElement as HTMLElement).innerHTML;
        // One is drawn on the page, the other is a picture.
        expect(html).toMatch(/(<|%3C)path/);
        expect(html).not.toMatch(/NaN|undefined/);
      }
    });
    // Nobody may read the name of what is outside before Ilse Finch has written it down.
    TEMPLE_PAGES.forEach((words, page) => {
      if (ROOM_ENDS[page] < 87) expect(words.join(' ')).not.toMatch(/onlooker/i);
    });
  });

  it('should have one line more in the lodge for each time', () => {
    expect(LODGE_MENTIONS).toHaveLength(TIMES.length);
    expect(templeInLodge(1, false, 19)).toBeNull();
    expect(templeInLodge(0, false, 100)).toBeNull();
    expect(templeInLodge(1, false, 20)).toBe(LODGE_MENTIONS[0].text);
    expect(templeInLodge(30, false, 100)).toBe(LODGE_MENTIONS.at(-1)!.text);
    expect(templeInLodge(9, true, 99)).toBeNull();
    expect(templeInLodge(9, true, 100)).toBe(LODGE_AFTER_THE_END.text);

    TestBed.inject(WakingService).wakings.set(1);
    passBooks(1);
    expect(textOf(TestBed.createComponent(Lodge))).not.toContain('Not the left one');
    build(20);
    expect(textOf(TestBed.createComponent(Lodge))).toContain('Not the left one');
  });

  it('should be talked about on the quest board, also in a first book', () => {
    for (const { person } of RUMOURS) expect(PEOPLE.map(({ id }) => id)).toContain(person);
    expect(rumourAt(0)).toBeUndefined();
    expect(rumourAt(45)).toBe(RUMOURS[1]);
    expect(rumourAt(100)).toBe(RUMOURS.at(-1));

    // The board has nothing on it before the first building.
    const { owned } = TestBed.inject(GameService);
    owned.update((each) => ({ ...each, garden1: 1 }));
    expect(textOf(TestBed.createComponent(QuestBoard))).not.toContain('Heard in the valley');
    build(3);
    const board = () => textOf(TestBed.createComponent(QuestBoard));
    expect(board()).toContain(RUMOURS[0].text);
    // With gods, they take turns.
    passBooks(2);
    const finished = vi.spyOn(TestBed.inject(QuestService), 'finished');
    const heard = [0, 1, 2, 3].map((quests) => {
      finished.mockReturnValue(quests);
      return board().includes(RUMOURS[0].text);
    });
    expect(heard).toEqual([false, false, true, false]);
  });

  it('should turn up in events, with a reward', async () => {
    const game = TestBed.inject(GameService);
    const moments = TestBed.inject(MomentService);
    await moments.fetchNear();
    expect(TEMPLE_MOMENTS).toHaveLength(8);
    expect(new Set(TEMPLE_MOMENTS.map(({ id }) => id)).size).toBe(8);
    build(100);
    for (const moment of TEMPLE_MOMENTS) {
      expect(moment.id.startsWith('temple.')).toBe(true);
      expect(moment.choices).toHaveLength(2);
      for (const [index, { reward, badLuck }] of moment.choices.entries()) {
        expect(!!badLuck).toBe(reward === 'luck');
        moments.load({ waiting: moment.id });
        expect(moments.waiting()?.id).toBe(moment.id);
        const { text, gained } = game.chooseMoment(index)!;
        expect(text).toBeTruthy();
        if (reward !== 'luck') expect(gained).toBeTruthy();
      }
    }
  });

  it('should only have events about what is standing', async () => {
    const moments = TestBed.inject(MomentService);
    await moments.fetchNear();
    const possible = () => {
      const near = moments['nearNow']() as { id: string }[];
      return near.map(({ id }) => id).filter((id) => id.startsWith('temple.'));
    };
    expect(possible()).toEqual([]);
    build(15);
    expect(possible()).toEqual(['temple.sheep', 'temple.bell']);
    build(20);
    expect(possible()).not.toContain('temple.shadow');
    TestBed.inject(WakingService).drawn.set(2);
    expect(possible()).toContain('temple.shadow');
    build(100);
    expect(possible()).toHaveLength(8);
  });

  it('should be something to ask every guild leader about', () => {
    const planner = TestBed.inject(GuildPlanner);
    for (const { topics } of GUILDS) {
      expect(topics.filter(({ id }) => id === 'temple')).toHaveLength(1);
    }
    const [{ after }] = GUILDS[0].topics.filter(({ id }) => id === 'temple');
    const knows = () => [after].flat().every((key) => planner['knows'](key));
    expect(knows()).toBe(false);
    build(12);
    expect(knows()).toBe(true);
  });

  it('should keep its papers with the lost texts, but not count them', () => {
    const read = () => textOf(TestBed.createComponent(ListeningPapers));
    expect(PAPER_COUNT).toBe(8);
    build(30);
    expect(read().trim()).toBe('');
    temple.hear('hob');
    const hob = SCENES.find(({ id }) => id === 'hob')!;
    expect(read()).toContain(hob.title);
    expect(read()).toContain('7 more to find');
    expect(read()).not.toContain('New');
    build(100);
    for (const { id } of SCENES) temple.hear(id);
    expect(read()).not.toContain('more to find');
  });

  it('should have a place for its papers before the player finds any other text', () => {
    const { areas } = TestBed.createComponent(Story).componentInstance as unknown as {
      areas: () => { id: string }[];
    };
    const hasTab = () => areas().some(({ id }) => id === 'lore');
    build(ROOM_ENDS[0] - 1);
    expect(hasTab()).toBe(false);
    build(ROOM_ENDS[0]);
    expect(hasTab()).toBe(true);
  });

  it('should add to three endings, and leave them alone otherwise', () => {
    const night = { people: 9, gods: [...SEAT_IDS.slice(0, 8)], name: 'Wren' };
    const more = { disaster: 0, moderate: 1, good: 2, utopian: 7 };
    for (const id of ENDING_IDS) {
      const old = LAST_ENDINGS[id](night);
      const whole = LAST_ENDINGS[id]({ ...night, isTempleWhole: true });
      const texts = old.map(({ text }) => text);
      expect(whole).toHaveLength(old.length + more[id]);
      expect(whole.map(({ text }) => text).filter((text) => texts.includes(text))).toEqual(texts);
      expect(texts.join(' ')).not.toMatch(/Listening Temple|Elspeth|\bEl\b/);
      expect(JSON.stringify(whole)).not.toMatch(/undefined|NaN/);
    }
    const best = LAST_ENDINGS.utopian({ ...night, isTempleWhole: true }).map(({ text }) => text);
    expect(best.join(' ')).toContain('Elspeth');
    expect(best.at(-1)).toBe(LAST_ENDINGS.utopian(night).at(-1)!.text);
  });

  it('should have titles of its own that nobody needs', () => {
    const game = TestBed.inject(GameService);
    const have = (id: string) => {
      const { goal, have } = ALL_TITLES.find((title) => title.id === id)!;
      return have(game.titleState()) >= goal;
    };
    build(49);
    expect([have('secondChair'), have('answered')]).toEqual([false, false]);
    build(50);
    expect([have('secondChair'), have('answered')]).toEqual([true, false]);
    build(100);
    expect(have('answered')).toBe(true);
    expect(TITLES.map(({ id }) => id)).not.toContain('answered');
  });

  it('should not change how ready the player is for the end', () => {
    const readiness = TestBed.inject(ReadinessService);
    const game = TestBed.inject(GameService);
    const now = () => ({
      lasting: readiness.lasting(),
      strength: readiness.strengthPercent(),
      own: game.ownStrength(),
      book: BOOK_PAGES.map(({ have }) => have(game.bookState())),
    });
    const before = now();
    build(100);
    for (const { id } of SCENES) temple.hear(id);
    game['tick']();
    expect(now()).toEqual(before);
  });
});

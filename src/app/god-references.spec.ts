import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Buildings } from './buildings';
import { ChapterArt } from './chapter-art';
import { ChapterPainting } from './chapter-painting';
import { SEAT_IDS, SeatId } from './divinity.data';
import { DivinityService } from './divinity.service';
import { EXAMINE_NOTES } from './examine.data';
import { ExamineText } from './examine-text';
import { GameService } from './game.service';
import { GOD_MOMENTS } from './god-moments.data';
import { GOD_PAINTINGS } from './god-paintings.data';
import { GOD_TEXTS, godNote } from './god-texts.data';
import { MomentService } from './moment.service';
import { PageText } from './page-text';
import { PEOPLE } from './quest-list.data';
import { QuestBoard } from './quest-board';
import { QuestPlanner } from './quest-planner.service';
import { QuestService } from './quest.service';
import { Story } from './story';
import { StoryService } from './story.service';
import { UPGRADE_NOTES, UpgradeNote } from './upgrade-note';
import { ValleyView } from './valley-view';
import { WAKING_SCENE } from './waking-scene.data';
import { WakingScene } from './waking-scene';
import { SLEEP } from './waking.data';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

/** The small places where a god turns up in the books after their own. */
describe('References to the gods', () => {
  let divinity: DivinityService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    divinity = TestBed.inject(DivinityService);
  });
  afterEach(() => vi.restoreAllMocks());

  const seat = (...gods: [SeatId, string][]) =>
    divinity.past.set(gods.map(([id, name]) => ({ seat: id, name, score: 70 })));
  const textOf = (fixture: ComponentFixture<unknown>) => {
    fixture.detectChanges();
    return (fixture.nativeElement as HTMLElement).textContent!;
  };
  /** Everything that names a god, by seat. */
  const textsOf = (id: SeatId) => {
    const { page, margin, hearsay, notes } = GOD_TEXTS[id];
    return [...page, margin, hearsay.text, ...Object.values(notes)];
  };

  it('should have all six for each seat, about things and people that exist', () => {
    const things = { ...EXAMINE_NOTES, ...UPGRADE_NOTES };
    for (const id of SEAT_IDS) {
      const { page, margin, hearsay, notes } = GOD_TEXTS[id];
      expect(page.length).toBeGreaterThan(1);
      expect(page.join(' ')).toMatch(/I was you/); // every god is the player from another book
      expect(margin).not.toBe('');
      expect(PEOPLE.map((person) => person.id)).toContain(hearsay.person);
      expect(Object.keys(notes)).toHaveLength(3);
      for (const thing of Object.keys(notes)) expect(things[thing], thing).toBeTruthy();
      expect(GOD_MOMENTS.some(({ gods }) => gods!.length === 1 && gods![0] === id)).toBe(true);
      expect(GOD_PAINTINGS[id]().strokes.length).toBeGreaterThan(0);
    }
    const ids = SEAT_IDS.flatMap((id) => Object.keys(GOD_TEXTS[id].notes));
    expect(new Set(ids).size).toBe(ids.length);
    // One story about two gods or more for everybody.
    const met = GOD_MOMENTS.filter(({ gods }) => gods!.length > 1).flatMap(({ gods }) => gods);
    expect(new Set(met).size).toBe(SEAT_IDS.length);
  });

  it('should only name gods who are there, in a way that also works without a name', () => {
    const names = (text: string) => [...text.matchAll(/\{(.+?)\}/g)].map(([, id]) => id);
    for (const id of SEAT_IDS) {
      for (const text of textsOf(id).slice(3)) expect(names(text), text).not.toHaveLength(0);
      for (const text of textsOf(id)) {
        for (const each of names(text)) expect(each.toLowerCase()).toBe(id);
        expect(text).not.toMatch(/\}’/); // "the god of home’s"
      }
    }
    for (const { gods, text, choices } of GOD_MOMENTS) {
      for (const each of [text, ...choices.map((choice) => choice.text)]) {
        for (const id of names(each)) expect(gods).toContain(id.toLowerCase());
        expect(each).not.toMatch(/\}’/);
      }
    }
    // A capital letter at the start of a sentence, and only there.
    const all = [...SEAT_IDS.flatMap(textsOf), ...GOD_MOMENTS.map(({ text }) => text)];
    for (const text of all) {
      expect(text, text).not.toMatch(/(^|[.!?] )\{[a-z]/);
      expect(text, text).not.toMatch(/[a-z,] \{[A-Z]/);
    }
  });

  it('should fill in the name that the player chose, or what the god looks after', () => {
    seat(['hearth', 'maren'], ['doors', '']);
    expect(divinity.tell('{Hearth} and {hearth}')).toBe('Maren and maren');
    expect(divinity.tell('{Doors} and {doors}')).toBe('The god of roads and the god of roads');
    seat(['hearth', '$& "x"']);
    expect(divinity.tell('{hearth}')).toBe('$& "x"');
  });

  it('should show none of it in a first book', () => {
    TestBed.inject(StoryService).load(36);
    const pages = [
      TestBed.createComponent(Story),
      TestBed.createComponent(Buildings),
      TestBed.createComponent(QuestBoard),
    ].map(textOf);
    for (const page of pages) {
      expect(page).not.toContain('A word from');
      expect(page).not.toContain('with a note');
      expect(page).not.toContain('shrine');
      expect(page).not.toContain('Heard in the valley');
    }
    for (const id of SEAT_IDS) {
      for (const thing of Object.keys(GOD_TEXTS[id].notes)) {
        expect(godNote(thing, divinity)).toBeNull();
      }
    }
  });

  it('should put the pages of new gods first, until the next Waking', () => {
    const story = TestBed.inject(StoryService);
    story.load(38);
    story.markRead(38);
    expect(story.hasNew()).toBe(false);
    seat(['sleep', 'Wren'], ['breath', '']);
    expect(story.hasNew()).toBe(true);
    const fixture = TestBed.createComponent(Story);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const titles = () =>
      [...page.querySelectorAll('article h2, details:not(.totals) > summary')].map((each) =>
        each.textContent!.trim(),
      );
    // The older of the two comes first, because the player hasn't read either of them.
    expect(titles()[0]).toBe('A word from Wren');
    page.querySelector<HTMLButtonElement>('article button')!.click();
    fixture.detectChanges();
    expect(titles().slice(0, 4)).toEqual([
      'A word from the god of beginnings',
      'Two lights on the hill',
      'A word from Wren',
      'Another lit window',
    ]);
    expect(story.hasNew()).toBe(false); // it lies open
    // From the next Waking on, they are between that chapter and the ones after it.
    const view = TestBed.inject(ViewState);
    view.storyArea.set('waking');
    TestBed.inject(WakingService).woken.set(true);
    fixture.detectChanges();
    view.storyArea.set('chapters');
    fixture.detectChanges();
    expect(titles()[0]).toContain('Chapter 38');
    // How that book opened is in between.
    expect(titles().indexOf('A word from Wren')).toBe(
      titles().findIndex((title) => title.endsWith(': The Waking')) - 2,
    );
    expect(page.textContent).toContain('(with a note)');
    // The save remembers that the player has seen them.
    const saved = divinity.save();
    divinity.load(saved);
    expect(divinity.hasNewPage()).toBe(false);
  });

  it('should write the page, and the note in the chapter about the same circle', () => {
    seat(['hearth', 'Maren']);
    const page = TestBed.createComponent(PageText);
    page.componentRef.setInput('of', 'hearth');
    page.componentRef.setInput('seat', 'hearth');
    expect(textOf(page)).toContain('I’m Maren');
    const chapter = (title: string) => {
      const fixture = TestBed.createComponent(PageText);
      fixture.componentRef.setInput('of', title);
      return textOf(fixture);
    };
    expect(chapter('Something like a cat')).toContain('Maren had brought the tea');
    expect(chapter('Noon')).not.toContain('In the margin');
    // It has a picture, and a small one for when it's folded up.
    for (const Picture of [ChapterPainting, ChapterArt]) {
      const fixture = TestBed.createComponent<ChapterPainting | ChapterArt>(Picture);
      fixture.componentRef.setInput('of', 'hearth');
      fixture.detectChanges();
      expect((fixture.nativeElement as HTMLElement).querySelector('path, img')).not.toBeNull();
    }
  });

  it('should change what people say about things in their care', () => {
    seat(['hearth', 'Maren'], ['shadow', '']);
    const examine = TestBed.createComponent(ExamineText);
    examine.componentRef.setInput('of', 'oil2');
    expect(textOf(examine)).toContain('say good night to Maren');
    examine.componentRef.setInput('of', 'bar2');
    expect(textOf(examine)).toContain('they thank the god of work for it');
    examine.componentRef.setInput('of', 'berry2');
    expect(textOf(examine)).not.toContain('god');
    seat(['name', 'Wren']);
    const note = TestBed.createComponent(UpgradeNote);
    const lantern = TestBed.inject(GameService).upgrades.find(({ id }) => id === 'lantern');
    note.componentRef.setInput('upgrade', lantern);
    expect(textOf(note)).toContain('Wren makes the nearest one burn brighter');
  });

  it('should let somebody talk about the newest god, and about another after each quest', () => {
    vi.spyOn(TestBed.inject(QuestPlanner), 'isOpen').mockReturnValue(true);
    seat(['hearth', 'Maren'], ['sleep', 'Wren']);
    const finished = vi.spyOn(TestBed.inject(QuestService), 'finished').mockReturnValue(0);
    expect(textOf(TestBed.createComponent(QuestBoard))).toContain('tell them about Wren');
    finished.mockReturnValue(3);
    const next = textOf(TestBed.createComponent(QuestBoard));
    expect(next).toContain('prayed to Maren');
    expect(next).toContain('Widow Garrick');
  });

  it('should give each god a shrine in the valley', () => {
    seat(['hearth', 'Maren'], ['doors', ''], ['name', 'Wren']);
    expect(textOf(TestBed.createComponent(Buildings))).toContain(
      'The shrines by the road are for Maren, the god of roads and Wren.',
    );
    const fixture = TestBed.createComponent(ValleyView);
    fixture.detectChanges();
    const picture = (fixture.nativeElement as HTMLElement).querySelector('svg')!;
    expect(picture.getAttribute('viewBox')).toBe('0 0 320 184');
    expect(picture.innerHTML).not.toMatch(/NaN|undefined/);
  });

  it('should let the gods turn up in events, with a reward', async () => {
    const game = TestBed.inject(GameService);
    const moments = TestBed.inject(MomentService);
    seat(['hearth', 'Maren'], ['weather', '']);
    await moments.fetchNear();
    for (const moment of GOD_MOMENTS) {
      for (const index of [0, 1]) {
        moments.load({ waiting: moment.id });
        expect(moments.waiting()!.text).not.toContain('{');
        const { text, gained } = game.chooseMoment(index)!;
        expect(text).not.toContain('{');
        expect(gained).toBeTruthy();
      }
    }
    // Only about those who are there.
    vi.spyOn(Math, 'random').mockReturnValue(0);
    moments.load({ secondsToNext: 1 });
    moments.pass(2, 'mining');
    expect(moments.waiting()?.id).toBe('god.hearth');
    expect(moments.waiting()?.text).toContain('a note from Maren');
    moments.finish();
    const seen = new Set<string>();
    for (let time = 0; time < 40; time++) {
      vi.spyOn(Math, 'random')
        .mockReturnValueOnce(0)
        .mockReturnValueOnce((time % 10) / 10)
        .mockReturnValue(0);
      moments.load({ secondsToNext: 1 });
      moments.pass(2, 'mining');
      seen.add(moments.waiting()!.id);
      moments.finish();
    }
    expect([...seen].filter((id) => id.startsWith('god.')).sort()).toEqual([
      'god.hearth',
      'god.washing',
      'god.weather',
    ]);
  });

  it('should not let the player sleep in an event once they need no sleep', async () => {
    const moments = TestBed.inject(MomentService);
    const waking = TestBed.inject(WakingService);
    seat(['shadow', ''], ['sleep', '']);
    await moments.fetchNear();
    const possible = () => moments['nearNow']().map(({ id }) => id);
    expect(possible()).toContain('god.sleep');
    waking.drawn.set(SLEEP);
    expect(possible()).toContain('god.lamp');
    waking.drawn.set(SLEEP + 1);
    expect(possible()).toContain('god.shadow');
    expect(possible()).not.toContain('god.sleep');
    expect(possible()).not.toContain('god.lamp');
  });

  it('should not wait for ever for an event that isn’t there', async () => {
    const moments = TestBed.inject(MomentService);
    moments.load({ waiting: 'god.gone' });
    expect(moments.hasRoom()).toBe(false);
    await vi.waitFor(() => expect(moments.hasRoom()).toBe(true), 10_000);
  });

  it('should not leave the player alone at a later Waking', () => {
    const waking = TestBed.inject(WakingService);
    const read = () => {
      waking.sceneOpen.set(true);
      const fixture = TestBed.createComponent(WakingScene);
      const parts = WAKING_SCENE.map(() => {
        const text = textOf(fixture);
        (fixture.nativeElement as HTMLElement)
          .querySelector<HTMLButtonElement>('.special')!
          .click();
        return text;
      });
      return parts.join(' ');
    };
    expect(read()).toContain('there’s nobody else to catch it');
    seat(['hearth', 'Maren'], ['sleep', '']);
    const later = read();
    expect(later).not.toContain('there’s nobody else');
    expect(later).toContain('the god of dreams has got hold of the other end');
  });
});

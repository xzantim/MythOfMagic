import { TestBed } from '@angular/core/testing';
import { ArchaeologyService } from './archaeology.service';
import { AreaService } from './area.service';
import { DivinityService } from './divinity.service';
import { SKILLS, SkillId, WordId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { houseInValley } from './listening-drawings.data';
import { ListeningHouse } from './listening-house';
import { AlmanacPage, WallToHear, placeToHear } from './listening-jobs';
import { ListeningPlanner } from './listening-planner.service';
import { ROOM_NAMES } from './listening-rooms.data';
import { roomScene } from './listening-scenes.data';
import { ListeningSite } from './listening-site.service';
import { STAGES } from './listening-stages.data';
import {
  FIND_TEXTS,
  PAGE_TEXTS,
  PLACE_TEXTS,
  SCENES,
  STAGE_TEXTS,
  greet,
} from './listening-texts.data';
import { CATCH_UP_SHARE, EL_SECONDS, HOUSE_CHAPTER, STAGE_COUNT, placeOf } from './listening.data';
import { ListeningService } from './listening.service';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { SAVE_KEY } from './save.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { WaitingService } from './waiting.service';
import { WakingService } from './waking.service';

describe('What there is to read at the Temple', () => {
  it('should have words for every stage that the player can play', () => {
    expect(STAGE_TEXTS).toHaveLength(STAGE_COUNT);
    STAGE_TEXTS.forEach(({ found, heard }, stage) => {
      const { title, jobs } = STAGES[stage];
      const isRead = jobs.some(
        (job) => 'site' in job && ['listen', 'decode', 'light'].includes(job.site),
      );
      expect(!!found, title).toBe(isRead);
      // A page and a wall in one stage don't say the same.
      const isAt = (site: string) => jobs.some((job) => 'site' in job && job.site === site);
      expect(!!heard, title).toBe(isAt('listen') && isAt('decode'));
      for (const job of jobs) {
        if (!('site' in job)) continue;
        if (job.site === 'place') {
          const { options, els } = PLACE_TEXTS[job.thing];
          expect(options.length, title).toBeGreaterThan(1);
          expect(
            options.map(({ id }) => id),
            title,
          ).toContain(els ?? options[0].id);
        }
        // One sign for each dig that doesn't bring it.
        if (job.site === 'find') expect(FIND_TEXTS[job.thing].signs, title).toHaveLength(2);
        if (job.site === 'decode') {
          const gaps = PAGE_TEXTS[stage].filter((part) => typeof part !== 'string');
          expect(gaps.length, title).toBeGreaterThanOrEqual(3);
          expect(gaps.length, title).toBeLessThanOrEqual(5);
        }
      }
    });
  });

  it('should give nothing away in the first room that the player can’t know yet', () => {
    const known = { finished: 20, choices: { coat: 'last' } };
    const met = { rewritten: 0, books: 0 };
    const greetings = [1, 2, 3, 4].flatMap((rewritten) =>
      greet(known, { ...met, rewritten: rewritten - 1 }, { books: 0, rewritten }),
    );
    const all = [
      JSON.stringify(STAGE_TEXTS.slice(0, 20)),
      JSON.stringify([PLACE_TEXTS['coat'], PLACE_TEXTS['umbrella']]),
      JSON.stringify([PAGE_TEXTS[8], PAGE_TEXTS[16]]),
      JSON.stringify([FIND_TEXTS['umbrella'], FIND_TEXTS['tongue']]),
      ...SCENES.filter(({ after }) => after <= 20).flatMap(({ text }) => text(known)),
      ...greetings,
      ...greet(known, met, { books: 1, rewritten: 9 }),
      ...greet(known, { books: 1, rewritten: 9 }, { books: 2, rewritten: 18 }),
    ].join(' ');
    expect(all).not.toMatch(/onlooker|arden|first dream|lodge|elspeth|undefined/i);
  });

  it('should keep the name of what is outside, and El’s own name, for the last rooms', () => {
    // Ilse Finch is the first to call it anything, in the eighth room.
    const before = SCENES.slice(
      0,
      SCENES.findIndex(({ id }) => id === 'ilse'),
    );
    const early = JSON.stringify([
      before.map(({ title, text, note }) => [title, note, text({ finished: 86, choices: {} })]),
      STAGE_TEXTS,
      PAGE_TEXTS,
      FIND_TEXTS,
      PLACE_TEXTS,
    ]);
    expect(early).not.toMatch(/onlooker/i);
    // Every scene, with every place that the player can have chosen, and with none.
    const choices = Object.entries(PLACE_TEXTS).flatMap(([thing, { options }]) =>
      options.map(({ id }) => ({ [thing]: id })),
    );
    const scenes = [{}, ...choices].flatMap((each) =>
      SCENES.flatMap(({ text, note }) => [...text({ finished: 100, choices: each }), note ?? '']),
    );
    const all = JSON.stringify([STAGE_TEXTS, PLACE_TEXTS, PAGE_TEXTS, FIND_TEXTS, scenes]);
    expect(all).toMatch(/onlooker/i);
    expect(all).not.toMatch(/first dream|lodge|elspeth|undefined/i);
    // The papers come in the rooms of those who wrote them.
    const papers = SCENES.filter(({ isPaper }) => isPaper);
    expect(papers.map(({ after }) => placeOf(after - 1).room)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
    expect(papers.every(({ note }) => note)).toBe(true);
  });

  it('should have a scene at the end of every room, and tell them in order', () => {
    const after = SCENES.map((scene) => scene.after);
    expect([...after].sort((a, b) => a - b)).toEqual(after);
    for (const end of [20, 34, 46, 57, 67, 76, 84, 92, 100]) expect(after).toContain(end);
    expect(new Set(SCENES.map(({ id }) => id)).size).toBe(SCENES.length);
  });

  it('should show a younger self how much of the Temple there is', () => {
    const arrive = (finished: number) =>
      greet({ finished, choices: {} }, { rewritten: 9, books: 2 }, { rewritten: 9, books: 3 })[0];
    const ways = [10, 20, 34, 46, 57, 67, 84, 92, 100].map(arrive);
    expect(new Set(ways).size).toBe(ways.length);
    expect(ways.join('')).not.toMatch(/undefined| {2}/);
  });
});

describe('The screen of the Listening Temple', () => {
  let game: GameService;
  let house: ListeningService;
  let planner: ListeningPlanner;
  let prestige: PrestigeService;
  let site: ListeningSite;
  let story: StoryService;

  const open = () => {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    house = TestBed.inject(ListeningService);
    planner = TestBed.inject(ListeningPlanner);
    prestige = TestBed.inject(PrestigeService);
    site = TestBed.inject(ListeningSite);
    story = TestBed.inject(StoryService);
  };
  const setLevels = (level: number) => {
    const xp = SKILLS.map(({ id }) => [id, xpForLevel(level)]);
    game.xp.set(Object.fromEntries(xp) as Record<SkillId, number>);
  };
  /** Goes to a stage, counted from 1, as somebody who is far enough for it. */
  const goTo = (stage: number) => {
    story.load(HOUSE_CHAPTER);
    prestige.seals.set(SEALS.length);
    setLevels(30);
    house.load({ finished: stage - 1 });
    site.update();
    expect(house.work()?.stage).toBe(stage - 1);
  };
  /** Puts as much of the goods in the stores as a job asks for. */
  const fill = (index: number, share = 1) => {
    const { amount, resource } = house.work()!.goals[index];
    game.amounts.update((amounts) => ({ ...amounts, [resource!]: Math.ceil(amount * share) }));
  };
  const isDone = (index: number) => {
    const { amount, done } = house.work()!.goals[index];
    return done >= amount;
  };
  const read = () => {
    const ids = [];
    for (let scene = site.scene(); scene; scene = site.scene()) {
      ids.push(scene.id ?? 'greeting');
      site.close(scene);
    }
    return ids;
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    open();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should take goods in parts, and keep what it has', () => {
    goTo(2);
    fill(0, 0.5);
    const { amount, resource } = house.work()!.goals[0];
    const half = game.amounts()[resource!];
    site.bring(0);
    expect(house.work()!.goals[0].done).toBe(half);
    expect(game.amounts()[resource!]).toBe(0);
    fill(0);
    site.bring(0);
    expect(isDone(0)).toBe(true);
    expect(game.amounts()[resource!]).toBe(half); // it never takes more than it needs
    expect(half * 2).toBeGreaterThanOrEqual(amount);
    expect(site.finish()).toBeNull(); // the second job is still to do
  });

  it('should clear rubble beside everything else, also while the player is away', () => {
    goTo(1);
    vi.advanceTimersByTime(60_000);
    expect(house.work()!.goals[0].done).toBe(0);
    site.clear(0);
    vi.advanceTimersByTime(60_000);
    expect(house.work()!.goals[0].done).toBeCloseTo(60, 0);
    vi.setSystemTime(Date.now() + 3_600_000);
    vi.advanceTimersByTime(1_000);
    expect(isDone(0)).toBe(true);
    expect(house.work()!.clearing).toBeNull();
  });

  it('should count what the player does anywhere, and finish with the bonus of the stage', () => {
    goTo(1);
    house.advance(0, Infinity);
    const before = prestige.effects().gathering;
    const { resource } = house.work()!.goals[1];
    game.note({ kind: 'work', skill: 'foraging', resource: resource! }, 1e9);
    expect(site.canFinish()).toBe(true);
    expect(site.finish()).toBe(0);
    expect(prestige.effects().gathering).toBeCloseTo(before * 1.01);
    expect(house.work()?.stage).toBe(1);
    expect(game.log()[0]).toContain('A path through the nettles');
  });

  it('should find things within three digs in the right ruin', () => {
    goTo(13);
    expect(house.work()!.goals[0].amount).toBe(3);
    game.note({ kind: 'dig', ruin: 'mill' }, 5);
    expect(isDone(0)).toBe(false);
    game.note({ kind: 'dig', ruin: 'house' }, 3);
    expect(isDone(0)).toBe(true);
  });

  it('should say so when a job is finished somewhere else', () => {
    goTo(13);
    game.note({ kind: 'dig', ruin: 'house' }, 2);
    expect(game.log().join(' ')).not.toContain('Listening Temple');
    game.note({ kind: 'dig', ruin: 'house' });
    expect(game.log()[0]).toContain('finished a job for the Listening Temple');
  });

  it('should let El listen or look for things, also while the player is away', () => {
    goTo(13);
    site.ask(0);
    vi.advanceTimersByTime(1_000);
    expect(house.work()!.helper!.left).toBeCloseTo(EL_SECONDS.find - 1, 0);
    game.save();
    open();
    expect(house.work()!.helper!.index).toBe(0);
    vi.setSystemTime(Date.now() + EL_SECONDS.find * 2_000);
    vi.advanceTimersByTime(1_000);
    expect(isDone(0)).toBe(true);
    expect(house.work()!.helper).toBeNull();
    expect(game.log().join(' ')).toContain('El has done a job for you');
  });

  it('should stop El when the player is first, and never give her two jobs or the wrong one', () => {
    goTo(3);
    site.ask(0); // she doesn't carry goods
    expect(house.work()!.helper).toBeNull();
    site.ask(1);
    const { helper } = house.work()!;
    site.ask(1);
    expect(house.work()!.helper).toEqual(helper);
    site.attend(1);
    vi.advanceTimersByTime(1_000);
    expect(house.work()!.helper).toBeNull();
    expect(game.log().join(' ')).not.toContain('El has done');
  });

  it('should ask for something else when no familiar can go', () => {
    goTo(10);
    expect(house.work()!.instead[0]).toBe(true);
    expect(house.work()!.needs[0]!.kind).toBe('mana');
  });

  it('should keep the share that is done when a rewrite changes the goals', () => {
    goTo(2);
    fill(0, 0.5);
    site.bring(0);
    house.advance(1, Infinity);
    setLevels(SEALS[0].level);
    prestige.seals.set(0);
    story.load(28);
    game.rewrite();
    expect(house.isStale()).toBe(true);
    expect(site.canFinish()).toBe(false);
    prestige.seals.set(SEALS.length);
    site.update();
    const { amount, done } = house.work()!.goals[0];
    expect(done / amount).toBeGreaterThan(0.3);
    expect(done / amount).toBeLessThan(0.7);
    expect(isDone(1)).toBe(true);
  });

  it('should save the work, the scenes and the choices', () => {
    goTo(8);
    read();
    site.place(1, 'last');
    fill(0, 0.5);
    site.bring(0);
    const before = house.save();
    expect(before.choices).toEqual({ coat: 'last' });
    expect(before.heard).toEqual(['arrival', 'lamp']);
    game.save();
    open();
    expect(house.save()).toEqual(before);
  });

  it('should start a stage again when its work in the save is broken', () => {
    const goal = { amount: 5, done: 1 };
    const right = {
      stage: 3,
      needs: [null],
      instead: [false],
      goals: [goal],
      clearing: null,
      helper: null,
    };
    const load = (work: object) => house.load({ finished: 3, work: work as typeof right });
    load(right);
    expect(house.work()).toEqual(right);
    // Saves from before El could help don't say anything about it.
    load({ ...right, helper: undefined });
    expect(house.work()).toEqual(right);
    load({ ...right, helper: { index: 4, left: 9 } });
    expect(house.work()!.helper).toBeNull();
    const wrong = [{ stage: 2 }, { goals: [] }, { goals: [{}] }, { needs: 'x' }, { needs: [{}] }];
    for (const each of wrong) {
      load({ ...right, ...each });
      expect(house.work(), JSON.stringify(each)).toBeNull();
    }
    house.load({ finished: 3, heard: 'x', choices: { coat: 7 } } as never);
    expect(house.heard()).toEqual([]);
    expect(house.choices()).toEqual({});
  });

  it('should tell each scene once, in order', () => {
    expect(site.scene()).toBeNull();
    story.load(HOUSE_CHAPTER);
    expect(read()).toEqual(['arrival']);
    house.finished.set(11);
    expect(read()).toEqual(['lamp', 'ring']);
    house.finished.set(20);
    expect(read()).toEqual(['threshold']);
    expect(site.past()).toHaveLength(4);
  });

  it('should have El greet the player once after they begin again, but never before they’ve met', () => {
    const totals = TestBed.inject(TotalsService);
    const divinity = TestBed.inject(DivinityService);
    story.load(HOUSE_CHAPTER);
    totals.count('rewritten', 4);
    expect(read()).toEqual(['arrival']);
    totals.count('rewritten');
    expect(site.scene()!.id).toBeNull();
    expect(read()).toEqual(['greeting']);

    house.finished.set(8);
    house.choose('coat', 'worn');
    read();
    totals.count('rewritten');
    divinity.past.set([{ name: '', score: 70, seat: null }]);
    const { text } = site.scene()!;
    expect(text.join(' ')).toContain('You’re early');
    expect(text.join(' ')).toContain('hook in the middle');
    expect(read()).toEqual(['greeting']);
  });

  it('should remember the first rewrite in another way than the others', () => {
    const known = { finished: 3, choices: {} };
    const text = (from: number, to: number) =>
      greet(known, { rewritten: from, books: 0 }, { rewritten: to, books: 0 }).join(' ');
    expect(text(0, 1)).toContain('You owe me a boot scraper');
    expect(text(1, 2)).not.toBe(text(0, 1));
    expect(text(1, 2)).not.toBe(text(2, 3));
    // She doesn't ask for something that is there already.
    const later = greet(
      { ...known, finished: 7 },
      { rewritten: 0, books: 0 },
      { rewritten: 1, books: 0 },
    );
    expect(later.join(' ')).not.toContain('You owe me');
  });

  it('should have a place on the Buildings tab, and say when something waits there', () => {
    const areas = TestBed.inject(AreaService);
    const view = TestBed.inject(ViewState);
    const waiting = TestBed.inject(WaitingService);
    const names = () => areas.shown([{ id: 'listening', name: 'The Temple' }], 'garden');
    const waits = () => waiting.things().some(({ id }) => id === 'listening');
    expect(names()).toEqual([]);
    expect(waits()).toBe(false);
    story.load(HOUSE_CHAPTER);
    expect(names()).toHaveLength(1);
    expect(waits()).toBe(true);
    waiting.goTo(waiting.things().find(({ id }) => id === 'listening')!);
    expect(view.buildingLine()).toBe('listening');
    site.update();
    expect(waits()).toBe(false);
  });

  it('should be possible to play from the ruin to the great lamp by tapping, in a ninth book', () => {
    TestBed.inject(ArchaeologyService).load(null);
    TestBed.inject(DivinityService).past.set(
      Array.from({ length: 8 }, () => ({ name: '', score: 70, seat: null })),
    );
    const waking = TestBed.inject(WakingService);
    story.load(HOUSE_CHAPTER);
    setLevels(30);
    prestige.seals.set(SEALS.length);
    const fixture = TestBed.createComponent(ListeningHouse);
    const page = fixture.nativeElement as HTMLElement;
    // The names of goods are buttons too, which only explain them.
    const buttons = () =>
      [...page.querySelectorAll<HTMLButtonElement>('article button')].filter(
        (each) => !each.closest('app-gain-text'),
      );
    const seen = new Set<string>();
    for (let step = 0; step < 4000 && house.finished() < STAGE_COUNT; step++) {
      fixture.detectChanges();
      TestBed.tick();
      fixture.detectChanges();
      seen.add(page.querySelector('h3')?.textContent!.trim() ?? '');
      const work = house.work();
      work?.goals.forEach(({ resource }, index) => {
        if (work.needs[index]?.kind === 'give' && resource) fill(index);
      });
      fixture.detectChanges();
      const open = buttons().filter(({ disabled }) => !disabled);
      // There is also a cup for El, which is only one of the places.
      const isEl = ({ textContent }: HTMLElement) => /Let El|Ask El/.test(textContent!);
      // Then the button that everything waits for, if it's ready, such as “Put it in the box”.
      const isMain = ({ classList }: HTMLElement) => classList.contains('special');
      const next = open.find(isEl) ?? open.find(isMain) ?? open[0];
      if (house.finished() < STAGE_COUNT && planner.stage() !== null) {
        const { room } = placeOf(house.finished());
        expect(planner.share()).toBe(room < 8 ? CATCH_UP_SHARE : 1);
      }
      // The last stage is for after the Waking.
      if (house.finished() === STAGE_COUNT - 1 && !waking.woken() && buttons().length === 0) {
        expect(planner.stage()).toBeNull();
        expect(page.textContent).toContain('waits for the Waking');
        waking.woken.set(true);
        continue;
      }
      if (next) next.click();
      // What counts elsewhere, such as digs, isn't on this screen.
      else work!.goals.forEach((_, index) => house.advance(index, Infinity));
    }
    expect(house.finished()).toBe(STAGE_COUNT);
    for (const { title } of STAGES) expect(seen).toContain(title);
    const things = STAGES.flatMap(({ jobs }) =>
      jobs.flatMap((job) => ('site' in job && job.site === 'place' ? [job.thing] : [])),
    );
    expect(Object.keys(house.choices())).toEqual(things);
    TestBed.tick();
    fixture.detectChanges();
    expect(planner.stage()).toBeNull();
  });

  it('should show where something would go before the player decides', () => {
    goTo(8);
    house.hear('arrival');
    house.hear('lamp');
    site.close({ id: null, title: '', text: [], close: '' });
    const fixture = TestBed.createComponent(ListeningHouse);
    const page = fixture.nativeElement as HTMLElement;
    const button = (text: string) =>
      [...page.querySelectorAll('button')].find((each) => each.textContent!.includes(text))!;
    const drawing = () => page.querySelector('app-night-scene')!.innerHTML;
    fixture.detectChanges();
    const before = drawing();
    expect(button('Put it there').disabled).toBe(true);
    button('worn one').click();
    fixture.detectChanges();
    const tried = drawing();
    expect(tried).not.toBe(before);
    expect(house.choices()).toEqual({});
    button('first one').click();
    fixture.detectChanges();
    expect(drawing()).not.toBe(tried);
    button('Put it there').click();
    fixture.detectChanges();
    expect(house.choices()).toEqual({ coat: 'first' });
    expect(isDone(1)).toBe(true);
  });

  it('should let the player look at the rooms that they have been in', () => {
    TestBed.inject(DivinityService).past.set(
      Array.from({ length: 2 }, () => ({ name: '', score: 70, seat: null })),
    );
    goTo(23);
    SCENES.forEach(({ id }) => house.hear(id));
    house.met.set({ rewritten: 1e9, books: 2 });
    const fixture = TestBed.createComponent(ListeningHouse);
    const page = fixture.nativeElement as HTMLElement;
    const rooms = () => [...page.querySelectorAll<HTMLButtonElement>('.rooms button')];
    const drawing = () => page.querySelector('app-night-scene')!.innerHTML;
    fixture.detectChanges();
    expect(rooms().map((each) => each.textContent!.trim())).toEqual(ROOM_NAMES.slice(0, 2));
    const court = drawing();
    rooms()[0].click();
    fixture.detectChanges();
    const name = () => page.querySelector('.line')!.textContent;
    expect(name()).toContain('The Threshold');
    expect(drawing()).not.toBe(court);
    // Whoever tries out a place wants to see it there.
    page.querySelector<HTMLButtonElement>('.options button')!.click();
    fixture.detectChanges();
    expect(name()).toContain('The Sundial Court');
    expect(drawing()).not.toBe(court);
  });

  it('should say what the player is waiting for, a seal or another book', () => {
    story.load(HOUSE_CHAPTER);
    SCENES.forEach(({ id }) => house.hear(id));
    house.met.set({ rewritten: 1e9, books: 1 });
    const text = (finished: number) => {
      house.load({ ...house.save(), finished });
      const fixture = TestBed.createComponent(ListeningHouse);
      fixture.detectChanges();
      return (fixture.nativeElement as HTMLElement).textContent;
    };
    expect(text(5)).toContain('until 2 seals are open');
    expect(text(20)).toContain('isn’t in this book');
    TestBed.inject(DivinityService).past.set([{ name: '', score: 70, seat: null }]);
    expect(text(22)).toContain('until one seal is open');
  });

  it('should let El stay once everything stands, with a shadow of her own', () => {
    story.load(HOUSE_CHAPTER);
    house.load({ finished: STAGE_COUNT });
    SCENES.forEach(({ id }) => house.hear(id));
    house.met.set({ rewritten: 1e9, books: 9 });
    const fixture = TestBed.createComponent(ListeningHouse);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.textContent).toContain('There’s nothing left to do');
    expect(page.querySelectorAll('.rooms button')).toHaveLength(ROOM_NAMES.length);
    const known = { finished: STAGE_COUNT, choices: {} };
    const met = { rewritten: 5, books: 2 };
    const greetings = [
      ...greet(known, met, { ...met, rewritten: 6 }),
      ...greet(known, met, { ...met, books: 3 }),
    ];
    expect(greetings.join(' ')).not.toMatch(/wall/);
  });

  it('should draw every stage and every choice', () => {
    const choices: Record<string, string> = {};
    let before = '';
    for (let stage = 0; stage < STAGE_COUNT; stage++) {
      const { room } = placeOf(stage);
      const draw = (finished: number, chosen = choices) =>
        JSON.stringify(roomScene(room, finished, chosen));
      for (const job of STAGES[stage].jobs) {
        if (!('site' in job) || job.site !== 'place') continue;
        const { options } = PLACE_TEXTS[job.thing];
        const seen = options.map(({ id }) => draw(stage, { ...choices, [job.thing]: id }));
        expect(new Set([draw(stage), ...seen]).size, job.thing).toBe(options.length + 1);
        choices[job.thing] = options[0].id;
      }
      before += draw(stage) + draw(stage + 1);
      // The first room says some things in words alone. In the others there's always something new.
      if (room > 0 && !STAGES[stage].jobs.some((job) => 'site' in job && job.site === 'place')) {
        expect(draw(stage + 1), STAGES[stage].title).not.toBe(draw(stage));
      }
    }
    expect(before).not.toMatch(/NaN|undefined/);
    const far = [0, 1, 5, 11, 20, 34, 46, 57, 67, 84, 92, 100].map((finished) =>
      JSON.stringify(houseInValley(finished)),
    );
    expect(new Set(far).size).toBe(far.length);
    expect(JSON.stringify(houseInValley(100))).not.toMatch(/NaN|undefined/);
  });
});

describe('The jobs at the Temple', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('should have something to hear on every wall, away from where the stone starts', () => {
    const places = STAGES.map((_, stage) => placeToHear(stage + 1));
    expect(Math.min(...places)).toBe(0);
    expect(Math.max(...places)).toBe(8);
    expect(places).not.toContain(4);
  });

  it('should hear it once the stone has stayed at the right place, in as many tries as it takes', () => {
    const fixture = TestBed.createComponent(WallToHear);
    fixture.componentRef.setInput('stage', 3);
    let heard = 0;
    fixture.componentInstance.heard.subscribe(() => heard++);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const move = (place: number) => {
      const stone = page.querySelector('input')!;
      stone.value = String(place);
      stone.dispatchEvent(new Event('input'));
      fixture.detectChanges();
    };
    const sound = () => page.querySelector('[role=status]')!.textContent;
    const rings = () => page.querySelectorAll('.ring').length;
    const right = placeToHear(3);

    vi.advanceTimersByTime(60_000);
    expect(heard).toBe(0);
    move(right === 0 ? 1 : right - 1);
    const [near, nearSound] = [rings(), sound()];
    move(right);
    expect(rings()).toBeGreaterThan(near);
    expect(sound()).not.toBe(nearSound);
    vi.advanceTimersByTime(5_000);
    move(4); // going away loses nothing
    vi.advanceTimersByTime(60_000);
    expect(heard).toBe(0);
    move(right);
    vi.advanceTimersByTime(3_500);
    expect(heard).toBe(1);
    vi.advanceTimersByTime(60_000);
    expect(heard).toBe(1);
  });

  const openPage = (stage: number) => {
    const fixture = TestBed.createComponent(AlmanacPage);
    fixture.componentRef.setInput('page', PAGE_TEXTS[stage]);
    let read = 0;
    fixture.componentInstance.read.subscribe(() => read++);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const tap = (text: string) => {
      const buttons = [...page.querySelectorAll('button')];
      buttons.find((each) => each.textContent!.includes(text))!.click();
      fixture.detectChanges();
    };
    return { page, tap, read: () => read };
  };

  it('should fill the gaps with the right words, and take nothing for a wrong one', () => {
    const { page, tap, read } = openPage(8);
    const filled = () => page.querySelectorAll('.filled').length;
    tap('Steep');
    expect(filled()).toBe(0);
    expect(page.textContent).toContain('It isn’t that one');
    const words: WordId[] = ['glow', 'wend', 'ken'];
    words.forEach((word, index) => {
      expect(read()).toBe(0);
      tap(word[0].toUpperCase() + word.slice(1));
      expect(filled()).toBe(index + 1);
    });
    expect(read()).toBe(1);
  });

  it('should let El fill every gap', () => {
    const { page, tap, read } = openPage(16);
    for (let gap = 0; gap < 4; gap++) tap('Ask El');
    expect(read()).toBe(1);
    const words = [...page.querySelectorAll('.filled')].map(({ textContent }) => textContent);
    expect(words).toEqual(['Stead', 'ken', 'reap', 'glow']);
  });
});

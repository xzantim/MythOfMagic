import { TestBed } from '@angular/core/testing';
import { ArchaeologyService } from './archaeology.service';
import { AreaService } from './area.service';
import { DivinityService } from './divinity.service';
import { SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { gateScene, houseInValley } from './listening-drawings.data';
import { ListeningHouse } from './listening-house';
import { ListeningPlanner } from './listening-planner.service';
import { ListeningSite } from './listening-site.service';
import { STAGES } from './listening-stages.data';
import { PLACE_TEXTS, SCENES, STAGE_TEXTS, greet } from './listening-texts.data';
import { HOUSE_CHAPTER, STAGES_READY } from './listening.data';
import { ListeningService } from './listening.service';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { SAVE_KEY } from './save.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { WaitingService } from './waiting.service';

describe('What there is to read at the House', () => {
  it('should have words for every stage that the player can play', () => {
    expect(STAGE_TEXTS).toHaveLength(STAGES_READY);
    STAGE_TEXTS.forEach(({ found }, stage) => {
      const { title, jobs } = STAGES[stage];
      const isRead = jobs.some(
        (job) => 'site' in job && ['listen', 'decode', 'light'].includes(job.site),
      );
      expect(!!found, title).toBe(isRead);
      for (const job of jobs) {
        if ('site' in job && job.site === 'place') {
          expect(PLACE_TEXTS[job.thing].options.length, title).toBeGreaterThan(1);
        }
      }
    });
  });

  it('should give nothing away that the player can’t know yet', () => {
    const known = { finished: 20, choices: { coat: 'last' } };
    const met = { rewritten: 0, books: 0 };
    const greetings = [1, 2, 3, 4].flatMap((rewritten) =>
      greet(known, { ...met, rewritten: rewritten - 1 }, { books: 0, rewritten }),
    );
    const all = [
      JSON.stringify(STAGE_TEXTS),
      JSON.stringify(PLACE_TEXTS),
      ...SCENES.flatMap(({ text }) => text(known)),
      ...greetings,
      ...greet(known, met, { books: 1, rewritten: 9 }),
      ...greet(known, { books: 1, rewritten: 9 }, { books: 2, rewritten: 18 }),
    ].join(' ');
    expect(all).not.toMatch(/onlooker|arden|first dream|lodge|elspeth|undefined/i);
  });
});

describe('The screen of the Listening House', () => {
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
    const right = { stage: 3, needs: [null], instead: [false], goals: [goal], clearing: null };
    const load = (work: object) => house.load({ finished: 3, work: work as typeof right });
    load(right);
    expect(house.work()).toEqual(right);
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
    expect(site.past()).toHaveLength(SCENES.length);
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
    const names = () => areas.shown([{ id: 'listening', name: 'The House' }], 'garden');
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

  it('should be possible to play from the ruin to the whole Threshold by tapping', () => {
    TestBed.inject(ArchaeologyService).load(null);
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
    for (let step = 0; step < 400 && house.finished() < STAGES_READY; step++) {
      fixture.detectChanges();
      TestBed.tick();
      fixture.detectChanges();
      seen.add(page.querySelector('h3')!.textContent!.trim());
      const work = house.work();
      work?.goals.forEach(({ resource }, index) => {
        if (work.needs[index]?.kind === 'give' && resource) fill(index);
      });
      fixture.detectChanges();
      const next = buttons().find(({ disabled }) => !disabled);
      if (next) next.click();
      // What counts elsewhere, such as digs, isn't on this screen.
      else work!.goals.forEach((_, index) => house.advance(index, Infinity));
    }
    expect(house.finished()).toBe(STAGES_READY);
    for (const { title } of STAGES.slice(0, STAGES_READY)) expect(seen).toContain(title);
    expect(Object.keys(house.choices())).toEqual(['coat', 'umbrella']);
    TestBed.tick();
    fixture.detectChanges();
    expect(planner.stage()).toBeNull();
  });

  it('should draw every stage, with something new to see', () => {
    const drawn = Array.from({ length: STAGES_READY + 1 }, (_, finished) =>
      JSON.stringify(gateScene(finished, { coat: 'first', umbrella: 'door' })),
    );
    expect(drawn.join('')).not.toMatch(/NaN|undefined/);
    expect(new Set(drawn).size).toBeGreaterThan(15);
    const far = [0, 1, 5, 11, 20].map((finished) => JSON.stringify(houseInValley(finished)));
    expect(new Set(far).size).toBe(far.length);
    expect(JSON.stringify(houseInValley(100))).not.toMatch(/NaN|undefined/);
  });
});

import { TestBed } from '@angular/core/testing';
import { RUINS } from './archaeology.data';
import { FULL_SCORE, SEAT_IDS } from './divinity.data';
import { DivinityService } from './divinity.service';
import { SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { ListeningPlanner } from './listening-planner.service';
import { ROOMS, STAGES, stageMinutes } from './listening-stages.data';
import {
  CATCH_UP_SHARE,
  HOUSE_CHAPTER,
  HouseTimes,
  ROOM_BONUSES,
  STAGE_BONUSES,
  STAGE_COUNT,
  houseEffects,
  isStageOpen,
  placeOf,
  sealsForStage,
} from './listening.data';
import { ListeningService } from './listening.service';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { SAVE_KEY } from './save.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { GIFTS, WAKING_LEVEL } from './waking.data';
import { WakingService } from './waking.service';

/** Somebody who has just found out what the Temple is. */
const START: HouseTimes = { chapters: HOUSE_CHAPTER, booksPassed: 0, seals: 0, woken: false };
/** How many stages a player at this point could have finished. */
const mostStages = (times: HouseTimes): number => {
  let count = 0;
  while (isStageOpen(count, times)) count++;
  return count;
};

describe('The hundred stages', () => {
  it('should be a hundred, with a bonus and jobs for each', () => {
    expect(STAGE_COUNT).toBe(100);
    expect(ROOMS.map(({ stages }) => stages.length)).toEqual(ROOM_BONUSES.map((all) => all.length));
    expect(new Set(STAGES.map(({ title }) => title)).size).toBe(STAGE_COUNT);
    for (const { title, jobs } of STAGES) expect(jobs.length, title).toBeGreaterThan(0);
  });

  it('should have one room for each god', () => {
    expect(ROOMS.length).toBe(SEAT_IDS.length);
  });

  it('should each be a small piece of work', () => {
    for (const stage of STAGES) {
      expect(stageMinutes(stage), stage.title).toBeLessThanOrEqual(20);
    }
  });

  it('should only look for things in ruins that the player has found in that book', () => {
    // From the second book on, the chapters are all there, and so are the ruins. In the first one, a
    // stage can open before its ruin does, so it only uses the earliest two.
    const early = RUINS.slice(0, 2).map(({ id }) => id);
    for (const { title, jobs } of ROOMS[0].stages) {
      for (const job of jobs) {
        if ('site' in job && job.site === 'find') expect(early, title).toContain(job.ruin);
      }
    }
  });

  it('should know which room a stage is in', () => {
    expect(placeOf(0)).toEqual({ room: 0, place: 0 });
    expect(placeOf(19)).toEqual({ room: 0, place: 19 });
    expect(placeOf(20)).toEqual({ room: 1, place: 0 });
    expect(placeOf(99)).toEqual({ room: 8, place: 7 });
  });
});

describe('When a stage opens', () => {
  it('should wait for the chapter about the fire', () => {
    expect(mostStages({ ...START, chapters: HOUSE_CHAPTER - 1 })).toBe(0);
    expect(mostStages(START)).toBe(3);
  });

  it('should spread the first room over the first book', () => {
    const open = [0, 1, 2, 3, 4, 5, 6, 7].map((seals) => mostStages({ ...START, seals }));
    expect(open).toEqual([3, 5, 8, 10, 13, 15, 18, 20]);
  });

  it('should open something new with every seal, in every book', () => {
    ROOM_BONUSES.forEach((_, booksPassed) => {
      const open = [0, ...SEALS.map((_, index) => index + 1)].map((seals) =>
        mostStages({ ...START, booksPassed, seals, woken: true }),
      );
      expect(new Set(open).size, `book ${booksPassed + 1}`).toBe(SEALS.length + 1);
    });
  });

  it('should never ask for more seals than there are', () => {
    STAGE_BONUSES.forEach((_, stage) => {
      expect(sealsForStage(stage)).toBeLessThanOrEqual(SEALS.length);
    });
  });

  it('should keep the last stage for the Waking of the ninth book', () => {
    const last = { ...START, booksPassed: 8, seals: SEALS.length };
    expect(mostStages(last)).toBe(STAGE_COUNT - 1);
    expect(mostStages({ ...last, woken: true })).toBe(STAGE_COUNT);
    expect(mostStages({ ...last, booksPassed: 7, woken: true })).toBeLessThan(STAGE_COUNT - 1);
    // Whoever already has nine gods doesn't need to wake anything again.
    expect(mostStages({ ...START, booksPassed: 9 })).toBe(STAGE_COUNT);
  });
});

describe('What the Temple gives', () => {
  it('should give nothing before the first stage', () => {
    expect(houseEffects(0)).toEqual({});
  });

  it('should only ever make things a little better', () => {
    const most = (finished: number) =>
      Math.max(...Object.values(houseEffects(finished)).map((factor) => factor - 1));
    expect(most(ROOM_BONUSES[0].length)).toBeCloseTo(0.02);
    expect(most(STAGE_COUNT)).toBeLessThanOrEqual(0.0801);
    expect(houseEffects(STAGE_COUNT).xp).toBeCloseTo(1.04);
    expect(houseEffects(STAGE_COUNT).taskSpeed).toBeCloseTo(1.035);
  });

  it('should make something better with every stage', () => {
    STAGE_BONUSES.forEach((bonus, stage) => {
      const before = houseEffects(stage)[bonus] ?? 1;
      expect(houseEffects(stage + 1)[bonus]).toBeGreaterThan(before);
    });
  });
});

describe('The Listening Temple', () => {
  let game: GameService;
  let house: ListeningService;
  let planner: ListeningPlanner;
  let prestige: PrestigeService;
  let story: StoryService;

  const open = () => {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    house = TestBed.inject(ListeningService);
    planner = TestBed.inject(ListeningPlanner);
    prestige = TestBed.inject(PrestigeService);
    story = TestBed.inject(StoryService);
  };
  const setLevels = (level: number) => {
    const xp = SKILLS.map(({ id }) => [id, xpForLevel(level)]);
    game.xp.set(Object.fromEntries(xp) as Record<SkillId, number>);
  };
  /** Finishes everything that is open. */
  const build = () => {
    while (planner.finish() !== null);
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

  it('should be a ruin that nobody can work on at first', () => {
    expect(planner.isOpen()).toBe(false);
    expect(planner.finish()).toBeNull();
    expect(house.percent()).toBe(0);
    expect(house.effectSources()).toEqual([]);
  });

  it('should open with the story, one stage after the other', () => {
    story.load(HOUSE_CHAPTER);
    expect(planner.isOpen()).toBe(true);
    expect(planner.finish()).toBe(0);
    expect(planner.stage()).toBe(1);
    build();
    expect(house.finished()).toBe(3);
    expect(planner.stage()).toBeNull();
    prestige.seals.set(1);
    expect(planner.stage()).toBe(3);
  });

  it('should count towards the bonuses of the whole game', () => {
    const before = prestige.effects().gathering;
    house.finishStage();
    expect(prestige.effects().gathering).toBeCloseTo(before * 1.01);
  });

  it('should save, and read what it saved', () => {
    house.load({ finished: 42 });
    game.save();
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).listening).toMatchObject({ finished: 42 });
    open();
    expect(house.finished()).toBe(42);
    expect(house.rooms()).toBe(2);
  });

  it('should read saves without a Temple, and broken ones', () => {
    for (const saved of [null, undefined, {}, { finished: -3 }, { finished: NaN }]) {
      house.load(saved);
      expect(house.finished()).toBe(0);
    }
    house.load({ finished: '7' as unknown as number });
    expect(house.finished()).toBe(0);
    house.load({ finished: 1e9 });
    expect(house.finished()).toBe(STAGE_COUNT);
    expect(house.isWhole()).toBe(true);
    expect(house.next()).toBeNull();
    expect(house.rooms()).toBe(ROOMS.length);
  });

  it('should stand through a rewrite, but not when the player starts the whole game again', () => {
    story.load(28);
    house.load({ finished: 12 });
    setLevels(SEALS[0].level);
    game.rewrite();
    expect(prestige.seals()).toBe(1);
    expect(house.finished()).toBe(12);
    game.reset();
    expect(house.finished()).toBe(0);
  });

  it('should stand when the book is passed on, and then ask for less where the player is behind', () => {
    const waking = TestBed.inject(WakingService);
    story.load(28);
    prestige.seals.set(SEALS.length);
    house.load({ finished: 18 });
    expect(planner.share()).toBe(1);
    waking.drawn.set(9);
    waking.given.set(GIFTS.map(({ id }) => id));
    waking.name.set('Wren');
    setLevels(WAKING_LEVEL);
    game.amounts.update((amounts) => ({ ...amounts, mana: 1e30 }));
    game.wake();
    game.passOn('breath');
    expect(TestBed.inject(DivinityService).past().length).toBe(1);

    expect(house.finished()).toBe(18);
    expect(planner.stage()).toBe(18);
    expect(planner.share()).toBe(CATCH_UP_SHARE);
    // The rest of the first room, and what is open in the second one from the start.
    build();
    expect(house.finished()).toBe(22);
  });

  it('should be possible to finish for somebody who had nine gods before there was a Temple', () => {
    story.load(28);
    const past = SEAT_IDS.map(() => ({ name: '', score: FULL_SCORE, seat: null }));
    TestBed.inject(DivinityService).past.set(past);
    build();
    expect(house.finished()).toBe(STAGE_COUNT);
    expect(planner.hasNews()).toBe(false);
    expect(planner.isReady()).toBe(false);
  });
});

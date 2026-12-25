import { TestBed } from '@angular/core/testing';
import { ApprenticePanel } from './apprentice-panel';
import { ApprenticeWorker } from './apprentice-worker.service';
import { FIRST_SHARE, JOBS, JobId, TURN_MS } from './apprentice.data';
import { ApprenticeService } from './apprentice.service';
import { ENCHANTMENTS, ResourceId, SKILLS, listAmounts, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { pictureOf } from './pictures.data';
import { PrestigeService } from './prestige.service';
import { SEALS } from './prestige.data';
import { ResearchTab } from './research';
import { StorageService } from './storage.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';

describe('The apprentice', () => {
  let game: GameService;
  let apprentice: ApprenticeService;
  let worker: ApprenticeWorker;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [ApprenticePanel, ResearchTab] });
    game = TestBed.inject(GameService);
    apprentice = TestBed.inject(ApprenticeService);
    worker = TestBed.inject(ApprenticeWorker);
  };
  const openSeals = (seals: number) => TestBed.inject(PrestigeService).seals.set(seals);
  const give = (amount: number) =>
    game.amounts.set(
      Object.fromEntries(game.resources.map(({ id }) => [id, amount])) as Record<
        ResourceId,
        number
      >,
    );
  const reachLevel = (level: number) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(level)])) as ReturnType<
        typeof game.xp
      >,
    );
  const built = () => Object.values(game.owned()).reduce((sum, count) => sum + count, 0);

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

  it('should have a job for every seal, each with a picture', () => {
    expect(JOBS).toHaveLength(SEALS.length);
    for (const { id, picture } of JOBS) expect(pictureOf(picture), id).toBeTruthy();
  });

  it('should leave the first telling to the player', () => {
    give(1e6);
    apprentice.toggle('buildings');
    expect(apprentice.jobs()).toEqual([]);
    worker.work();
    expect(built()).toBe(0);
    expect(apprentice.isNew()).toBe(false);
  });

  it('should do one job for each open seal, and drop the oldest for a new one', () => {
    openSeals(2);
    apprentice.toggle('buildings');
    apprentice.toggle('research');
    apprentice.toggle('craft');
    expect(apprentice.jobs()).toEqual(['research', 'craft']);
    apprentice.toggle('research');
    expect(apprentice.jobs()).toEqual(['craft']);
    openSeals(7);
    for (const { id } of JOBS) if (id !== 'craft') apprentice.toggle(id);
    expect(apprentice.jobs()).toHaveLength(7);
  });

  it.each(JOBS.map(({ id }) => id))('should do the job "%s"', (job: JobId) => {
    openSeals(3);
    reachLevel(60);
    give(1e9);
    if (job === 'empower') {
      const garden = game.buildingLines[0].tiers[0];
      for (let count = 0; count < 10; count++) game.buy(garden);
    }
    if (job === 'improve' || job === 'enchant') {
      const staff = game.items.find(({ id }) => id === 'staff5')!;
      game.craft(staff);
      game.enchant(staff, ENCHANTMENTS[0]);
    }
    give(1e9);
    const totals = { ...game.deedState().totals };
    const levels = Object.values(TestBed.inject(StorageService).levels());
    apprentice.toggle(job);
    vi.advanceTimersByTime(TURN_MS);
    const done = apprentice.done()[job]!;
    expect(done).toBeGreaterThan(0);
    const after = game.deedState().totals;
    const changed = {
      buildings: after.bought - totals.bought,
      empower: after.empowered - totals.empowered,
      research: after.researched - totals.researched,
      craft: after.crafted - totals.crafted,
      improve: after.improved - totals.improved,
      enchant: after.enchanted - totals.enchanted,
      stores:
        Object.values(TestBed.inject(StorageService).levels()).reduce((a, b) => a + b, 0) -
        levels.reduce((a, b) => a + b, 0),
    };
    expect(changed[job]).toBe(done);
  });

  it('should never spend more on one thing than the player allows', () => {
    openSeals(1);
    const [herbGarden] = game.buildingLines[0].tiers;
    const cost = game.cost(herbGarden);
    apprentice.toggle('buildings');
    apprentice.share.set(0.25);
    give(0);
    // Four times the price is just enough for one, and not for the next.
    const amounts = Object.fromEntries(listAmounts(cost).map(({ id, amount }) => [id, 4 * amount]));
    game.amounts.update((all) => ({ ...all, ...amounts }));
    worker.work();
    expect(built()).toBe(1);
    worker.work();
    expect(built()).toBe(1);
    apprentice.share.set(1);
    worker.work();
    expect(built()).toBeGreaterThan(1);
  });

  it('should make a better item that the player knows, even when the best one costs too much', () => {
    openSeals(1);
    reachLevel(41);
    apprentice.toggle('craft');
    const staffs = game.items.filter(({ line }) => line === 'staff');
    give(0);
    // Enough for the third staff within the share, and for the fourth only with everything.
    for (const { id, amount } of [...listAmounts(staffs[2].cost), ...listAmounts(staffs[3].cost)]) {
      game.amounts.update((all) => ({ ...all, [id]: Math.max(all[id], amount * 1.1) }));
    }
    for (const { id, amount } of listAmounts(staffs[2].cost)) {
      game.amounts.update((all) => ({ ...all, [id]: Math.max(all[id], amount * 4.1) }));
    }
    const plan = game.nextItems().find(({ line }) => line === 'staff')!;
    worker.work();
    const made = staffs.filter((item) => game.isCrafted(item));
    expect(made.length).toBeGreaterThan(0);
    expect(made.at(-1)!.tier).toBeLessThanOrEqual(plan.tier);
    expect(game.log()[0]).toContain('Your apprentice made something');
  });

  it('should take turns between the jobs', () => {
    openSeals(2);
    reachLevel(60);
    give(1e12);
    apprentice.toggle('buildings');
    apprentice.toggle('research');
    vi.advanceTimersByTime(2 * TURN_MS);
    expect(apprentice.done().buildings).toBeGreaterThan(0);
    expect(apprentice.done().research).toBeGreaterThan(0);
  });

  it('should keep the jobs through a rewrite, and count from the start again', () => {
    openSeals(1);
    apprentice.toggle('buildings');
    give(1e6);
    worker.work();
    expect(apprentice.done().buildings).toBeGreaterThan(0);
    vi.spyOn(game, 'canRewrite').mockReturnValue(true);
    game.rewrite();
    expect(apprentice.jobs()).toEqual(['buildings']);
    expect(apprentice.done()).toEqual({});
  });

  it('should tell the player about the apprentice after the first rewrite', () => {
    TestBed.inject(StoryService).load(SEALS[0].chapter);
    reachLevel(SEALS[0].level);
    game.rewrite();
    expect(apprentice.places()).toBe(1);
    expect(game.log().join(' ')).toContain('You have an apprentice now');
    expect(apprentice.isNew()).toBe(true);
  });

  it('should save the jobs, and survive a bad save', () => {
    openSeals(2);
    apprentice.toggle('stores');
    apprentice.toggle('improve');
    apprentice.share.set(0.5);
    apprentice.count('stores', 3);
    const saved = JSON.parse(JSON.stringify(apprentice.save()));
    start();
    apprentice.load(saved);
    expect(apprentice.save()).toEqual(saved);
    const bad = { jobs: ['x', 'craft', 'craft'], share: 7, done: { x: 1, craft: 'y' } };
    apprentice.load(bad as never);
    expect(apprentice.save()).toEqual({
      jobs: ['craft'],
      share: FIRST_SHARE,
      done: {},
      met: false,
    });
  });

  it('should show the apprentice on the Research tab from the first seal on', () => {
    const fixture = TestBed.createComponent(ResearchTab);
    const page = fixture.nativeElement as HTMLElement;
    const tap = (name: string) => {
      const buttons = [...page.querySelectorAll('button')];
      buttons.find((each) => each.textContent!.includes(name))!.click();
      fixture.detectChanges();
    };
    fixture.detectChanges();
    expect(page.textContent).not.toContain('Apprentice');
    openSeals(1);
    expect(apprentice.isNew()).toBe(true);
    fixture.detectChanges();
    tap('Apprentice');
    expect(apprentice.isNew()).toBe(false);
    expect(page.textContent).toContain('0 of 1 jobs');
    tap('Buy buildings');
    expect(apprentice.jobs()).toEqual(['buildings']);
    tap('100%');
    expect(apprentice.share()).toBe(1);
  });
});

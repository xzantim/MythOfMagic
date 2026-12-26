import { TestBed } from '@angular/core/testing';
import { ArchaeologyService } from './archaeology.service';
import { FamiliarService } from './familiar.service';
import { SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { PlantId } from './garden.data';
import { GardenService } from './garden.service';
import { SecretList } from './secret-list';
import { SECRET_COUNT, SecretService } from './secret.service';
import { SecretWatcher } from './secret-watcher';
import { SECRETS, Scene } from './secrets.data';
import { SpellService } from './spell.service';
import { SPELLS } from './spells.data';
import { Story } from './story';
import { MORNING } from './test-time';
import { ViewState } from './view-state';
import { WispService } from './wisp.service';

const row = (...plants: (PlantId | null)[]) => plants;
const WORN = (tier: number) => ({
  hand: { line: 'staff' as const, tier },
  head: { line: 'hood' as const, tier },
  body: { line: 'robe' as const, tier },
  feet: { line: 'boots' as const, tier },
  charm: { line: 'amulet' as const, tier },
});

/** An ordinary morning, when nothing odd is going on. */
const ORDINARY: Scene = {
  hour: 9,
  isNewDay: false,
  tab: 'Gather',
  storyArea: 'chapters',
  tabsLately: 1,
  task: 'gather.log2',
  sideTasks: 0,
  queue: ['gather.ore1', 'gather.ore1', 'gather.plant3'],
  foragingLevel: 70,
  tier: 8,
  worn: WORN(8),
  rings: ['ring', 'ring', 'band'],
  met: ['hedgehog', 'squirrel', 'bat', 'cat', 'moth', 'toad', 'owl'],
  party: ['hedgehog'],
  diggers: [],
  ruin: null,
  trips: ['orchard', 'orchard'],
  eggs: ['orchard'],
  isFull: false,
  owned: [13, 13, 13, 4],
  potions: ['wood'],
  hasLamps: true,
  tried: ['PMW', 'PMWWW'],
  fight: null,
  garden: [row('daisy', 'poppy', 'daisy'), row('mint', null, 'daisy'), row('daisy', null, 'daisy')],
  bare: [[2, 1]],
  wisps: 1,
  hasMoment: false,
};

/** What makes each secret happen. */
const ODD: Record<string, Partial<Scene>> = {
  midnightCat: { hour: 0, diggers: ['cat'], ruin: 'mill' },
  owlHours: { hour: 3, party: ['owl'] },
  noonSundial: { hour: 12, garden: [row('sundial')], bare: [] },
  newDay: { isNewDay: true },
  nightObservatory: { hour: 23, ruin: 'observatory' },
  sameRings: { rings: Array(10).fill('signet') },
  dressingGown: { worn: { body: { line: 'robe', tier: 8 } }, rings: [] },
  oldClothes: { worn: WORN(1) },
  barefoot: {
    task: 'gather.plant3',
    worn: { hand: WORN(8).hand, head: WORN(8).head, body: WORN(8).body, charm: WORN(8).charm },
  },
  maskedDream: { fight: 1, worn: { ...WORN(8), head: { line: 'mask', tier: 2 } } },
  thirteen: { worn: WORN(13) },
  mothLamp: { hour: 22, party: ['moth'] },
  toadPotions: { party: ['toad'], potions: ['wood', 'plants', 'metals'] },
  dayOff: { party: [], trips: [] },
  sameTrips: { trips: ['orchard', 'orchard', 'orchard'] },
  sameEggs: { eggs: ['orchard', 'orchard', 'orchard'] },
  allFull: { isFull: true },
  bakersDozen: { owned: [13, 13, 13, 13] },
  oldFriends: { task: 'gather.plant1' },
  doingNothing: { task: null, queue: [], tab: 'Story' },
  toBeSure: { queue: ['gather.ore1', 'gather.ore1', 'gather.ore1'] },
  lostSpectacles: { tabsLately: 8 },
  stutter: { tried: ['PPP'] },
  mirror: { tried: ['WMPMW'] },
  optimist: { fight: 0.2 },
  lawn: { garden: Array(3).fill(row('daisy', 'daisy', 'daisy')), bare: [] },
  seat: {
    bare: [[1, 1]],
    garden: [
      row('daisy', 'poppy', 'mint'),
      row('mint', null, 'daisy'),
      row('daisy', 'mint', 'daisy'),
    ],
  },
  lunchBreak: { ruin: 'mill' },
  wispQueue: { wisps: 3 },
  waiting: { hasMoment: true },
};

describe('Secrets', () => {
  let game: GameService;
  let secrets: SecretService;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [SecretList, SecretWatcher, Story] });
    game = TestBed.inject(GameService);
    secrets = TestBed.inject(SecretService);
  };
  /** Watches, and lets some seconds go by. */
  const watch = () => {
    const fixture = TestBed.createComponent(SecretWatcher);
    fixture.detectChanges();
    return (seconds: number) => {
      fixture.detectChanges();
      vi.advanceTimersByTime(seconds * 1_000);
    };
  };
  const train = (skill: SkillId, level: number) =>
    game.xp.update((xp) => ({ ...xp, [skill]: xpForLevel(level) }));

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

  it('should each have its own title, a story and a clue', () => {
    expect(SECRETS).toHaveLength(SECRET_COUNT);
    for (const part of ['id', 'title', 'clue'] as const) {
      expect(new Set(SECRETS.map((secret) => secret[part])).size).toBe(SECRET_COUNT);
    }
    for (const { text } of SECRETS) expect(text.length).toBeGreaterThan(0);
    expect(Object.keys(ODD).sort()).toEqual(SECRETS.map(({ id }) => id).sort());
  });

  it('should not happen on an ordinary morning', () => {
    expect(SECRETS.filter(({ when }) => when(ORDINARY)).map(({ id }) => id)).toEqual([]);
  });

  it.each(SECRETS.map((secret) => [secret.id, secret] as const))(
    'should have a way to %s',
    (id, { when }) => {
      expect(when({ ...ORDINARY, ...ODD[id] })).toBe(true);
    },
  );

  it('should leave the rows of runes in two of them free of spells', () => {
    for (const { runes } of SPELLS) {
      const scene = { ...ORDINARY, tried: [runes] };
      expect(SECRETS.filter(({ when }) => when(scene))).toEqual([]);
    }
  });

  it('should find one in the real game, and tell the player once', () => {
    const wait = watch();
    TestBed.inject(SpellService).remember('MMM');
    wait(1);
    expect(secrets.found()).toEqual(['stutter']);
    wait(5);
    expect(game.log().filter((line) => line.includes('Three times the same'))).toHaveLength(1);
  });

  it('should see the garden as the player does', () => {
    const garden = TestBed.inject(GardenService);
    garden.load({ known: ['daisy', 'poppy'] });
    const wait = watch();
    for (const plot of garden.open())
      if (plot !== 7) garden.sow(plot, plot % 2 ? 'daisy' : 'poppy');
    wait(2);
    expect(secrets.found()).toEqual([]);
    garden.pass(24 * 3_600, false);
    wait(1);
    expect(secrets.found()).toEqual(['seat']);
  });

  it('should wait until something has gone on for long enough', () => {
    const wait = watch();
    const wisps = TestBed.inject(WispService);
    wisps.waiting.set(3);
    wait(500);
    wisps.waiting.set(2);
    wait(1);
    wisps.waiting.set(3);
    wait(500);
    expect(secrets.found()).not.toContain('wispQueue');
    wait(110);
    expect(secrets.found()).toContain('wispQueue');
  });

  it('should not count the time that the player is away', () => {
    const wait = watch();
    train('foraging', 10);
    wait(100);
    vi.setSystemTime(Date.now() + 24 * 3_600_000);
    wait(100);
    expect(secrets.found()).toEqual([]);
    wait(100);
    expect(secrets.found()).toEqual(['doingNothing']);
  });

  it('should notice when the day changes while the player is here', () => {
    const wait = watch();
    vi.setSystemTime(new Date(2027, 2, 10, 23, 59, 58));
    wait(1);
    expect(secrets.found()).toEqual([]);
    wait(3);
    expect(secrets.found()).toEqual(['newDay']);
  });

  it('should notice somebody who runs through all the tabs', () => {
    const wait = watch();
    const view = TestBed.inject(ViewState);
    const tabs = [
      'Magic',
      'Gather',
      'Processing',
      'Explore',
      'Buildings',
      'Equipment',
      'Research',
    ] as const;
    for (const tab of tabs) {
      view.activeTab.set(tab);
      wait(3);
    }
    expect(secrets.found()).toEqual([]);
    for (const tab of ['Story', ...tabs] as const) {
      view.activeTab.set(tab);
      wait(1);
    }
    expect(secrets.found()).toEqual(['lostSpectacles']);
  });

  it('should know which familiars dig', () => {
    vi.setSystemTime(new Date(2027, 2, 10, 0, 30));
    TestBed.inject(FamiliarService).found.set(['cat']);
    const wait = watch();
    const archaeology = TestBed.inject(ArchaeologyService);
    vi.spyOn(archaeology, 'helperIds').mockReturnValue(['cat']);
    wait(1);
    expect(secrets.found()).toEqual(['midnightCat']);
  });

  it('should keep them through a rewrite and a save, and ignore what isn’t right', () => {
    secrets.find('lawn');
    secrets.find('lawn');
    secrets.find('seat');
    secrets.markRead('seat');
    secrets.markRead('mirror');
    const saved = JSON.parse(JSON.stringify(secrets.save()));
    expect(saved).toEqual({ found: ['lawn', 'seat'], read: ['seat'] });
    game.save();
    start();
    expect(secrets.save()).toEqual(saved);
    secrets.load({ found: ['lawn', 4, 'lawn'], read: 'lawn' } as never);
    expect(secrets.save()).toEqual({ found: ['lawn'], read: [] });
    secrets.load(null);
    expect(secrets.hasNew()).toBe(false);
  });

  it('should only have a place on the Story tab once the player has found one', () => {
    const fixture = TestBed.createComponent(Story);
    fixture.detectChanges();
    const areas = () => fixture.nativeElement.querySelector('app-switch').textContent;
    expect(areas()).not.toContain('Secrets');
    secrets.find('lawn');
    fixture.detectChanges();
    expect(areas()).toContain('Secrets •');
  });

  it('should show the stories, and a different clue each time', () => {
    secrets.find('lawn');
    const fixture = TestBed.createComponent(SecretList);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(page.textContent).toContain('Secrets: 1 of 30');
    expect(page.textContent).toContain('the tidiest garden');
    const clues = new Set<string>();
    for (let i = 0; i < SECRET_COUNT - 1; i++) {
      page.querySelector<HTMLButtonElement>('section button')!.click();
      fixture.detectChanges();
      clues.add(page.querySelector('.clue')!.textContent!);
    }
    expect(clues.size).toBe(SECRET_COUNT - 1);
    expect(clues).not.toContain(SECRETS.find(({ id }) => id === 'lawn')!.clue);
  });
});

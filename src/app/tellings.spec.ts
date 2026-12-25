import { TestBed } from '@angular/core/testing';
import { ChallengeService } from './challenge.service';
import { MAX_CHALLENGE_RANK, CHALLENGES } from './challenges.data';
import { FamiliarService } from './familiar.service';
import { SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { LinnetBook } from './linnet-book';
import { MAKERS } from './makers.data';
import { PATHS } from './paths.data';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { Rewrite } from './rewrite';
import { StoryService } from './story.service';
import { TELLING_PARTS, TELLING_TEXTS } from './telling-texts.data';
import { TELLINGS, TELLINGS_AT_ONCE, TELLING_LEVEL } from './tellings.data';
import { MORNING } from './test-time';
import { ViewState } from './view-state';
import { WakingService } from './waking.service';

describe('Linnet’s tellings', () => {
  let game: GameService;
  let prestige: PrestigeService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.999);
    TestBed.configureTestingModule({ imports: [LinnetBook, Rewrite] });
    game = TestBed.inject(GameService);
    prestige = TestBed.inject(PrestigeService);
    TestBed.inject(StoryService).load(30);
    prestige.seals.set(SEALS.length); // or the level limit would be below the goal
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const setLevels = (level: number) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(level)])) as Record<
        SkillId,
        number
      >,
    );
  const wake = () => TestBed.inject(WakingService).woken.set(true);
  const tell = (id: string) => {
    setLevels(TELLING_LEVEL);
    game.rewrite(null, null, null, null, id);
  };
  const finish = (id: string) => {
    tell(id);
    setLevels(TELLING_LEVEL);
    game.rewrite();
  };

  it('should use every path, challenge and maker, each telling with a page', () => {
    expect(TELLINGS).toHaveLength(TELLING_PARTS.length * TELLINGS_AT_ONCE);
    expect(new Set(TELLINGS.map(({ id }) => id)).size).toBe(TELLINGS.length);
    expect(Object.keys(TELLING_TEXTS)).toEqual(TELLINGS.map(({ id }) => id));
    expect(new Set(TELLINGS.map(({ path }) => path)).size).toBe(PATHS.length);
    expect(new Set(TELLINGS.map(({ challenge }) => challenge)).size).toBe(CHALLENGES.length);
    expect(new Set(TELLINGS.map(({ maker }) => maker)).size).toBe(MAKERS.length);
    for (const { rank } of TELLINGS) expect(rank).toBeLessThanOrEqual(MAX_CHALLENGE_RANK);
  });

  it('should leave out what would cancel itself out', () => {
    for (const { path, challenge, maker } of TELLINGS) {
      expect(maker === 'potter' && challenge === 'brittleGlass').toBe(false);
      expect(path === 'forester' && challenge === 'wildLands').toBe(false);
      expect(path === 'explorer' && maker === 'beekeeper').toBe(false);
    }
  });

  it('should open after the Waking, three at a time', () => {
    expect(prestige.tellingsOpen()).toBe(0);
    expect(prestige.hasNewPages()).toBe(false);
    prestige.pickTelling(TELLINGS[0].id);
    expect(prestige.telling()).toBeNull();
    wake();
    expect(prestige.hasNewPages()).toBe(true);
    expect(prestige.tellingsOpen()).toBe(3);
    prestige.pickTelling(TELLINGS[3].id);
    expect(prestige.telling()).toBeNull();
    prestige.tellingsDone.set([TELLINGS[0].id, TELLINGS[2].id]);
    expect(prestige.tellingsOpen()).toBe(3);
    prestige.tellingsDone.set(TELLINGS.slice(0, 3).map(({ id }) => id));
    expect(prestige.tellingsOpen()).toBe(6);
    prestige.tellingsDone.set(TELLINGS.map(({ id }) => id));
    expect(prestige.tellingsOpen()).toBe(TELLINGS.length);
  });

  it('should bring its path, challenge and maker, and count for all of them', () => {
    wake();
    const [bees] = TELLINGS;
    tell(bees.id);
    expect(prestige.currentTelling()).toEqual(bees);
    expect(prestige.path()).toBe(bees.path);
    expect(prestige.currentChallenge()?.id).toBe(bees.challenge);
    expect(prestige.challengeRank()).toBe(bees.rank);
    expect(prestige.maker()).toBe(bees.maker);
    expect(TestBed.inject(FamiliarService).resting()).toBe(true);
    setLevels(TELLING_LEVEL);
    game.rewrite();
    expect(prestige.tellingsDone()).toEqual([bees.id]);
    expect(prestige.telling()).toBeNull();
    expect(prestige.path()).toBeNull();
    expect(prestige.challenge()).toBeNull();
    expect(prestige.maker()).toBeNull();
    expect(prestige.pathsDone()).toContain(bees.path);
    expect(prestige.makersDone()).toContain(bees.maker);
    expect(TestBed.inject(ChallengeService).ranks()[bees.challenge]).toBe(bees.rank);
    expect(game.log().some((line) => line.includes('A page in Linnet’s book'))).toBe(true);
  });

  it('should not give the page below its level', () => {
    wake();
    tell(TELLINGS[1].id);
    setLevels(TELLING_LEVEL - 1);
    game.rewrite();
    expect(prestige.tellingsDone()).toEqual([]);
    expect(prestige.telling()).toBeNull();
  });

  it('should stay in a save, and older saves should have none', () => {
    wake();
    finish(TELLINGS[0].id);
    tell(TELLINGS[1].id);
    prestige.seePages();
    const saved = JSON.parse(JSON.stringify(prestige.save()));
    prestige.load(null);
    expect(prestige.tellingsDone()).toEqual([]);
    expect(prestige.telling()).toBeNull();
    prestige.load(saved);
    expect(prestige.tellingsDone()).toEqual([TELLINGS[0].id]);
    expect(prestige.telling()).toBe(TELLINGS[1].id);
    expect(prestige.challengeRank()).toBe(TELLINGS[1].rank);
    expect(prestige.hasNewPages()).toBe(false);
    prestige.load({ telling: 'socks', tellingsDone: ['socks'], tellingsSeen: -3 });
    expect(prestige.telling()).toBeNull();
    expect(prestige.tellingsDone()).toEqual([]);
    expect(prestige.tellingsSeen()).toBe(0);
  });

  it('should go from Linnet’s book to the rewrite, and start there', async () => {
    wake();
    setLevels(TELLING_LEVEL);
    const view = TestBed.inject(ViewState);
    const book = TestBed.createComponent(LinnetBook);
    book.detectChanges();
    const page = book.nativeElement as HTMLElement;
    expect(page.querySelectorAll('article')).toHaveLength(TELLINGS_AT_ONCE);
    expect(page.textContent).not.toContain(TELLINGS[3].name);
    page.querySelector<HTMLButtonElement>('article button')!.click();
    expect(view.nextTelling()).toBe(TELLINGS[0].id);
    expect(view.storyArea()).toBe('rewrite');

    const rewrite = TestBed.createComponent(Rewrite);
    rewrite.detectChanges();
    const other = rewrite.nativeElement as HTMLElement;
    expect(other.textContent).toContain(TELLINGS[0].name);
    expect(other.textContent).not.toContain('Take on a challenge');
    const start = [...other.querySelectorAll('button')].find((button) =>
      button.textContent!.includes('Start the new telling'),
    )!;
    start.click();
    expect(prestige.telling()).toBe(TELLINGS[0].id);
    expect(view.nextTelling()).toBeNull();
  });

  it('should let the player choose something else after all', () => {
    wake();
    setLevels(TELLING_LEVEL);
    TestBed.inject(ViewState).nextTelling.set(TELLINGS[0].id);
    const rewrite = TestBed.createComponent(Rewrite);
    rewrite.detectChanges();
    const page = rewrite.nativeElement as HTMLElement;
    const button = (text: string) =>
      [...page.querySelectorAll('button')].find((each) => each.textContent!.includes(text))!;
    button('Choose something else').click();
    rewrite.detectChanges();
    expect(page.textContent).toContain('Take on a challenge');
    button('Start the new telling').click();
    expect(prestige.telling()).toBeNull();
    expect(prestige.path()).toBeNull();
  });
});

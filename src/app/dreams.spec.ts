import { TestBed } from '@angular/core/testing';
import { RUINS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { DreamFighter } from './dream-fighter.service';
import { DREAM_TEXTS } from './dream-texts.data';
import { DreamWatch } from './dream-watch';
import { DreamService, Fight } from './dream.service';
import {
  AID_FACTOR,
  DREAMS,
  DREAM_BOTTLES,
  DreamId,
  EASY_RATIO,
  FAIR_RATIO,
  HARD_RATIO,
  RETURN_STRENGTH,
  ValleyDream,
  WARNING_SECONDS,
  keepsakeEffects,
  keepsakeText,
} from './dreams.data';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { SKILLS, WORDS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { InterludeService } from './interlude.service';
import { INTERLUDES } from './interludes.data';
import { MomentumService } from './momentum.service';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { RUNE_TEXTS } from './lore.data';
import { MORNING } from './test-time';
import { StoryService } from './story.service';
import { TotalsService } from './totals.service';
import { WakingService } from './waking.service';

describe('Bad dreams', () => {
  let game: GameService;
  let dreams: DreamService;
  let fighter: DreamFighter;

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ imports: [DreamWatch] });
    game = TestBed.inject(GameService);
    dreams = TestBed.inject(DreamService);
    fighter = TestBed.inject(DreamFighter);
    // The scene in the story that wakes them.
    TestBed.inject(InterludeService).notice(INTERLUDES[0].after, INTERLUDES[0].level);
  };
  const dream = (id: DreamId): ValleyDream => DREAMS.find((each) => each.id === id)!;
  const findRuins = (count: number) => TestBed.inject(ArchaeologyService).load({ ruins: count });
  const reachLevel = (level: number) =>
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(level)])) as ReturnType<
        typeof game.xp
      >,
    );
  const beat = (...ids: DreamId[]) =>
    dreams.load({ wins: Object.fromEntries(ids.map((id) => [id, 1])) });

  /** Plays a fight to its end. `play` can cast before each tenth of a second. */
  const playOut = (
    play: (fight: Fight) => void = () => {},
  ): { outcome: string; seconds: number } => {
    let seconds = 0;
    while (seconds < 300) {
      play(dreams.fight()!);
      seconds += 0.1;
      const ended = dreams.pass(0.1);
      if (ended) return { outcome: ended.outcome!, seconds };
    }
    throw new Error('This fight never ends');
  };
  /** A player who shields each blow in time and strikes whenever there's time for it. */
  const playWell = ({ blow, rest, open, shield }: Fight) => {
    if (rest > 0) return;
    if (blow <= WARNING_SECONDS) {
      if (shield <= 0) dreams.cast('shield');
    } else if (open > 0 || blow > 2 * WARNING_SECONDS) dreams.cast('strike');
  };
  const fight = (id: DreamId, ratio: number, play?: (fight: Fight) => void) => {
    dreams.load(null);
    findRuins(RUINS.length);
    if (id === 'kitchen') beat(...DREAMS.slice(0, -1).map((each) => each.id));
    expect(dreams.start(dream(id), ratio, {}, null)).toBe(true);
    return playOut(play);
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0);
    start();
    TestBed.inject(TotalsService).count('dug');
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should give every dream a weakness that exists, hints, an ending and a drawing', () => {
    expect(new Set(DREAMS.map(({ ruin }) => ruin)).size).toBe(DREAMS.length);
    expect(new Set(DREAMS.map(({ weakness }) => weakness.familiar)).size).toBe(DREAMS.length);
    for (const { id, ruin, weakness, keepsake, every } of DREAMS) {
      expect(
        RUINS.some((each) => each.id === ruin),
        id,
      ).toBe(true);
      expect(
        WORDS.some((each) => each.id === weakness.word),
        id,
      ).toBe(true);
      expect(
        FAMILIARS.some((each) => each.id === weakness.familiar),
        id,
      ).toBe(true);
      // A shield needs a moment to be ready again.
      expect(every, id).toBeGreaterThan(2 * WARNING_SECONDS);
      const factors = Object.values(keepsake.effects);
      expect(new Set(factors).size, id).toBe(1);
      const text = DREAM_TEXTS[id];
      expect(text.end.length, id).toBe(2);
      expect(text.parts.length, id).toBeGreaterThan(3);
      for (const hint of [text.looks, ...Object.values(text.hints)]) {
        expect(hint, id).toMatch(/[.”]$/);
        expect(hint, id).not.toMatch(/['"]/);
      }
      // A hint mustn't simply give the answer away.
      const { name } = FAMILIARS.find((each) => each.id === weakness.familiar)!;
      expect(text.hints.familiar.toLowerCase(), id).not.toContain(name.toLowerCase());
    }
    // Each of the eight words helps against the dream of whoever left it.
    expect(new Set(DREAMS.map(({ weakness }) => weakness.word)).size).toBe(RUNE_TEXTS.length);
  });

  it('should open a dream with its ruin, and the last one after all the others', () => {
    TestBed.inject(TotalsService).totals.update((totals) => ({ ...totals, dug: 0 }));
    expect(dreams.open()).toEqual([]); // nobody has been on a dig
    TestBed.inject(TotalsService).count('dug');
    expect(dreams.open()).toEqual([dream('hive')]);
    expect(dreams.hasNew()).toBe(true);
    findRuins(3);
    expect(dreams.open().map(({ id }) => id)).toEqual(['hive', 'mouse', 'pot']);
    findRuins(RUINS.length);
    expect(dreams.open()).toHaveLength(8);
    beat(...DREAMS.slice(0, 8).map(({ id }) => id));
    expect(dreams.open()).toEqual([dream('kitchen')]);
    beat(...DREAMS.map(({ id }) => id));
    expect(dreams.open()).toEqual([]);
  });

  it('should let a player who is a good deal stronger win without casting', () => {
    for (const { id } of DREAMS) {
      expect(fight(id, EASY_RATIO + 0.05).outcome, id).toBe('won');
      expect(fight(id, 0.95).outcome, id).toBe('lost');
    }
  });

  it('should let a weaker player win by casting at the right moments, within about a minute', () => {
    for (const { id } of DREAMS) {
      const good = fight(id, FAIR_RATIO, playWell);
      expect(good.outcome, id).toBe('won');
      expect(good.seconds, id).toBeGreaterThan(20);
      expect(good.seconds, id).toBeLessThan(70);
      expect(fight(id, HARD_RATIO - 0.15, playWell).outcome, id).toBe('lost');
    }
  });

  it('should not let one kind of cast alone beat a dream that is much stronger', () => {
    for (const { id } of DREAMS) {
      for (const what of ['strike', 'calm'] as const) {
        expect(fight(id, HARD_RATIO, () => dreams.cast(what)).outcome, id).toBe('lost');
      }
    }
  });

  it('should stop a blow with a shield, and count a strike double after that', () => {
    dreams.start(dream('hive'), 1, {}, null);
    for (let tenth = 0; tenth < 80; tenth++) dreams.pass(0.1);
    const courage = dreams.fight()!.courage;
    expect(dreams.cast('shield')).toBe(true);
    expect(dreams.cast('strike')).toBe(false); // that needs a short rest first
    for (let tenth = 0; tenth < 31; tenth++) dreams.pass(0.1);
    const { courage: after, open, strength } = dreams.fight()!;
    expect(courage - after).toBeLessThan(0.05);
    expect(open).toBeGreaterThan(0);
    dreams.cast('strike');
    expect(strength - dreams.fight()!.strength).toBeCloseTo(0.08);
  });

  it('should cost nothing to lose, and tell the player one thing that helps', () => {
    game.amounts.update((amounts) => ({ ...amounts, tonic1: DREAM_BOTTLES }));
    const hive = dream('hive');
    expect(fighter.face(hive, { potion: 'plants' })).toBe(true);
    expect(dreams.fight()!.helped).toEqual(['potion']);
    expect(dreams.hasNew()).toBe(false);
    vi.advanceTimersByTime(120_000);
    const { outcome, learned } = dreams.fight()!;
    expect(outcome).toBe('lost');
    // The potion was right, so the next thing is the word.
    expect(learned).toBe('word');
    expect(dreams.knows(hive, 'word')).toBe(true);
    expect(dreams.knows(hive, 'familiar')).toBe(false);
    expect(game.amounts().tonic1).toBe(DREAM_BOTTLES);
    expect(game.log()[0]).toContain('You haven’t lost anything');
    expect(fighter.face(hive, {})).toBe(true); // straight away
  });

  it('should give a permanent keepsake for a win, and use up the bottles', () => {
    reachLevel(40);
    game.amounts.update((amounts) => ({ ...amounts, tonic1: 7, tonic2: 90 }));
    const before = TestBed.inject(PrestigeService).effects().herbalism;
    fighter.face(dream('hive'), { potion: 'plants' });
    vi.advanceTimersByTime(60_000);
    expect(dreams.fight()!.outcome).toBe('won');
    expect(dreams.beaten()).toEqual([dream('hive')]);
    expect(TestBed.inject(PrestigeService).effects().herbalism / before).toBeCloseTo(1.05);
    // The lowest tier that there's enough of.
    expect(game.amounts().tonic1).toBe(7 - DREAM_BOTTLES);
    expect(game.amounts().tonic2).toBe(90);
    expect(TestBed.inject(MomentumService).left().dream).toBeGreaterThan(0);
    expect(game.deedState().dreamsBeaten).toBe(1);
    expect(dreams.open()).toEqual([]);
    game.rewrite(null);
    expect(dreams.beaten()).toHaveLength(1);
  });

  it('should make the player stronger with levels, a familiar and what helps', () => {
    const hive = dream('hive');
    const levels = Object.values(game.levels()).map(({ level }) => level);
    const average = () => fighter.parts(undefined).reduce((sum, { amount }) => sum + amount, 0);
    expect(average()).toBeCloseTo(levels.reduce((sum, level) => sum + level, 0) / levels.length);
    reachLevel(30);
    expect(average()).toBeCloseTo(30);
    TestBed.inject(FamiliarService).load({ found: ['hedgehog'] });
    TestBed.inject(TotalsService).count('carved');
    expect(fighter.options('familiar').map(({ id }) => id)).toEqual(['hedgehog']);
    expect(fighter.options('word')).toHaveLength(WORDS.length);
    expect(fighter.options('potion')).toEqual([]);
    const brought = { familiar: 'hedgehog', word: 'glow' };
    // The player can't see in advance that these are right.
    expect(fighter.knownStrength(hive, brought)).toBeCloseTo(30.5);
    fighter.face(hive, brought);
    expect(dreams.fight()!.ratio).toBeCloseTo((30.5 * AID_FACTOR ** 2) / hive.strength);
    expect(fighter.knownStrength(hive, brought)).toBeCloseTo(30.5 * AID_FACTOR ** 2);
  });

  it('should ignore what the player doesn’t have, and dreams that aren’t there', () => {
    expect(fighter.face(dream('mouse'), {})).toBe(false);
    fighter.face(dream('hive'), { potion: 'plants', familiar: 'hedgehog', word: 'glow' });
    expect(dreams.fight()!.helped).toEqual([]);
    expect(fighter.face(dream('hive'), {})).toBe(false); // not during a fight
  });

  it('should stand still while the page sleeps', () => {
    fighter.face(dream('hive'), {});
    vi.setSystemTime(Date.now() + 3_600_000);
    vi.advanceTimersByTime(100);
    expect(dreams.fight()!.outcome).toBeNull();
    expect(dreams.fight()!.courage).toBeGreaterThan(0.95);
  });

  it('should bring the dreams back stronger after the Waking, with better keepsakes', () => {
    beat('hive');
    const hive = dream('hive');
    expect(dreams.open()).toEqual([]);
    TestBed.inject(WakingService).woken.set(true);
    expect(dreams.open()).toEqual([hive]);
    expect(dreams.strengthOf(hive)).toBe(RETURN_STRENGTH);
    dreams.start(hive, 3, {}, null);
    playOut();
    expect(dreams.winsOver(hive)).toBe(2);
    expect(dreams.strengthOf(hive)).toBeGreaterThan(RETURN_STRENGTH);
    expect(keepsakeEffects(hive, 2).herbalism).toBeCloseTo(1.06);
    expect(keepsakeText(hive, 2)).toBe('+6% mana from herbs and essence');
    expect(keepsakeText(dream('nought'), 2)).toBe('+2.4% skill XP');
  });

  it('should save what the player has won and tried, and survive a bad save', () => {
    beat('hive', 'mouse');
    findRuins(3);
    dreams.start(dream('pot'), 0.1, { word: 'temper', familiar: 'owl' }, null);
    playOut();
    const saved = JSON.parse(JSON.stringify(dreams.save()));
    start();
    dreams.load(saved);
    expect(dreams.save()).toEqual(saved);
    expect(dreams.knows(dream('pot'), 'potion')).toBe(true);
    expect(dreams.hasTried(dream('pot'), 'owl')).toBe(true);
    expect(dreams.fight()).toBeNull();
    dreams.load({ wins: { hive: -2, mouse: 'x' }, tried: { pot: 'owl', hive: ['x'] } } as never);
    expect(dreams.save()).toEqual({ wins: {}, tried: { hive: [] } });
  });

  it('should show the hints, the fight and what came of it', async () => {
    reachLevel(40);
    TestBed.inject(TotalsService).count('carved');
    const fixture = TestBed.createComponent(DreamWatch);
    const page = fixture.nativeElement as HTMLElement;
    const button = (name: string) =>
      [...page.querySelectorAll('button')].find((each) => each.textContent!.includes(name))!;
    fixture.detectChanges();
    expect(page.textContent).toContain('Bad dreams: 0 of 9');
    expect(page.textContent).toContain(DREAM_TEXTS.hive.hints.word);
    expect(page.textContent).toContain('You need 5 bottles');
    const word = page.querySelectorAll('select')[1];
    word.value = 'glow';
    word.dispatchEvent(new Event('change'));
    button('Face it').click();
    fixture.detectChanges();
    expect(page.textContent).toContain('The word helps against it.');
    vi.advanceTimersByTime(7_500);
    fixture.detectChanges();
    expect(page.textContent).toContain('Cast Shield now!');
    button('Shield').click();
    vi.advanceTimersByTime(3_000);
    fixture.detectChanges();
    expect(page.textContent).toContain('it’s off balance');
    vi.advanceTimersByTime(60_000);
    fixture.detectChanges();
    expect(page.textContent).toContain('You’ve seen off The Empty Hive');
    expect(page.textContent).toContain('+5% mana from herbs and essence');
    button('Carry on').click();
    fixture.detectChanges();
    expect(page.textContent).toContain('Bad dreams: 1 of 9');
    expect(page.textContent).toContain('A jar of Nan’s honey');
  });

  it('should end a fight when the player rewrites, because the strength in it is gone', () => {
    reachLevel(41);
    TestBed.inject(StoryService).load(SEALS[0].chapter);
    dreams.start(dream('hive'), 1, {}, null);
    game.rewrite(null);
    expect(TestBed.inject(PrestigeService).rewrites()).toBe(1);
    expect(dreams.fight()).toBeNull();
  });
});

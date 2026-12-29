import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SKILLS, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { ManaShaping } from './mana-shaping';
import { MasteryService } from './mastery.service';
import { pictureOf } from './pictures.data';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import { BOONS, BOON_CAP, BoonId, STRONG_SHARE, boonFactor, boonStrength } from './quests.data';
import { QUESTS } from './quest.service';
import { SHAPING_CARDS, paceOf } from './shaping-cards.data';
import {
  FIRST_PATTERN,
  SECTIONS,
  SHAPINGS,
  SHAPING_REST,
  ShapingId,
  shapingFactor,
  shapingPower,
  shapingSeconds,
  shapingText,
} from './shaping.data';
import { ShapingService } from './shaping.service';
import { softCapped, softCappedDiscount } from './soft-cap';
import { WHEEL } from './star-wheel.data';
import { MORNING } from './test-time';

const shapingOf = (id: ShapingId) => SHAPINGS.find((each) => each.id === id)!;

describe('Soft caps', () => {
  it('should give everything up to the cap, and then less and less', () => {
    expect(softCapped(0.3, 0.4)).toBe(0.3);
    expect(softCapped(0.4, 0.4)).toBe(0.4);
    expect(softCapped(0.8, 0.4)).toBeCloseTo(0.677, 3);
    expect(softCapped(4, 0.4)).toBeCloseTo(1.321, 3);
    // No jump at the cap itself.
    expect(softCapped(0.4001, 0.4)).toBeCloseTo(0.4001, 5);
  });

  it('should never make anything free', () => {
    expect(softCappedDiscount(0.4, 0.4)).toBe(0.4);
    expect(softCappedDiscount(0.8, 0.4)).toBeCloseTo(0.576, 3);
    expect(softCappedDiscount(1e9, 0.4)).toBeLessThan(1);
    for (const id of Object.keys(BOONS) as BoonId[]) {
      const cap = BOON_CAP * (BOONS[id].isStrong ? STRONG_SHARE : 1);
      expect(boonStrength(id, cap)).toBeCloseTo(cap);
      expect(boonFactor(id, boonStrength(id, 50))).toBeGreaterThan(0);
    }
  });
});

describe('Mana shaping', () => {
  let game: GameService;
  let shaping: ShapingService;
  let prestige: PrestigeService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    vi.setSystemTime(MORNING);
    TestBed.configureTestingModule({ imports: [ManaShaping] });
    game = TestBed.inject(GameService);
    shaping = TestBed.inject(ShapingService);
    prestige = TestBed.inject(PrestigeService);
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    vi.useRealTimers();
  });

  /** Plays some rounds without a mistake, and then stops. */
  const shape = (id: ShapingId, rounds: number) => {
    expect(shaping.start(shapingOf(id))).toBe(true);
    for (let round = 0; round < rounds; round++) {
      if (round > 0) shaping.nextRound();
      const { pattern } = shaping.run()!;
      pattern.forEach((section, index) =>
        expect(shaping.press(section)).toBe(index === pattern.length - 1 ? 'round' : 'right'),
      );
    }
    return game.settleShaping();
  };

  it('should have a card, a picture and a light for each of the twelve paths', () => {
    expect(SHAPINGS.length).toBe(12);
    expect(new Set(SHAPINGS.map(({ name }) => name)).size).toBe(12);
    for (const { id, light } of SHAPINGS) {
      expect(pictureOf(SHAPING_CARDS[id].picture)).toBeTruthy();
      expect(light).toMatch(/^#[0-9a-f]{6}$/);
    }
    expect(WHEEL.length).toBe(SECTIONS);
  });

  it('should give more for every round, in strength and in time', () => {
    const basket = shapingOf('basket');
    expect(shapingText(basket, 3)).toBe('+12% materials gathered');
    expect(shapingText(basket, 10)).toBe('+40% materials gathered');
    expect(shapingText(basket, 15)).toBe('+45% materials gathered');
    expect(shapingText(shapingOf('hand'), 10)).toBe('+20% task speed');
    expect(shapingText(shapingOf('page'), 10)).toBe('−40% research costs');
    expect(shapingSeconds(3)).toBe(20 * 60);
    expect(shapingSeconds(0)).toBe(0);
    for (const each of SHAPINGS) {
      for (let rounds = 1; rounds < 60; rounds++) {
        expect(shapingPower(each, rounds)).toBeGreaterThan(shapingPower(each, rounds - 1));
        expect(shapingFactor(each, rounds)).toBeGreaterThan(0);
      }
    }
  });

  it('should add one section each round, only ever one at a time, and get faster safely', () => {
    shaping.start(shapingOf('hand'));
    let before: number[] = [];
    for (let round = 1; round <= 30; round++) {
      const { pattern } = shaping.run()!;
      expect(pattern.length).toBe(FIRST_PATTERN + round - 1);
      expect(pattern.slice(0, before.length)).toEqual(before);
      expect(pattern.some((section, index) => section === pattern[index - 1])).toBe(false);
      expect(pattern.every((section) => section >= 0 && section < SECTIONS)).toBe(true);
      before = pattern;
      pattern.forEach((section) => shaping.press(section));
      shaping.nextRound();
      const { lit, dark } = paceOf(round);
      expect(lit + dark).toBeGreaterThanOrEqual(400); // under three flashes a second
    }
  });

  it('should end at a mistake, and keep the rounds before it', () => {
    shaping.start(shapingOf('basket'));
    shaping.run()!.pattern.forEach((section) => shaping.press(section));
    expect(shaping.press(0)).toBeNull(); // the next round hasn't begun
    shaping.nextRound();
    const wanted = shaping.run()!.pattern[0];
    expect(shaping.press((wanted + 1) % SECTIONS)).toBe('wrong');
    expect(shaping.run()!.missed).toBe(wanted);
    expect(shaping.press(wanted)).toBeNull();
    const before = prestige.effects().gathering;
    expect(game.settleShaping()?.rounds).toBe(1);
    expect(prestige.effects().gathering).toBeCloseTo(before * 1.04);
    expect(shaping.rest()).toBe(SHAPING_REST);
    expect(shaping.start(shapingOf('basket'))).toBe(false);
  });

  it('should let a new shaping take the place of the old one, but only with a finished round', () => {
    const { gathering, trips } = prestige.effects();
    shape('basket', 5);
    shaping.pass(SHAPING_REST);
    expect(shaping.isRested()).toBe(true);
    shape('road', 0);
    expect(shaping.active()!.shaping.id).toBe('basket');
    expect(shaping.isRested()).toBe(true);
    shape('road', 1);
    expect(prestige.effects().gathering).toBeCloseTo(gathering);
    expect(prestige.effects().trips).toBeCloseTo(trips * 1.04);
  });

  it('should change what each path is about', () => {
    for (const each of SHAPINGS) {
      if (!('effect' in each.changes)) continue;
      const before = prestige.effects()[each.changes.effect];
      shape(each.id, 10);
      expect(prestige.effects()[each.changes.effect], each.id).toBeCloseTo(
        before * shapingFactor(each, 10),
      );
      shaping.startTelling();
    }
    // Research does more, but the stores stay as large as they are.
    const herbLore = game.research.find(({ id }) => id === 'herbLore')!;
    const storage = game.research.find(({ bonus }) => bonus.id === 'storage');
    game.ranks.update((ranks) => ({
      ...ranks,
      herbLore: 2,
      ...(storage ? { [storage.id]: 2 } : {}),
    }));
    const lore = game.researchBonus(herbLore).amount;
    const space = game.spaceBonus();
    shape('ink', 10);
    expect(game.researchBonus(herbLore).amount).toBeCloseTo(lore * 1.4);
    expect(game.spaceBonus()).toBeCloseTo(space);
  });

  it('should teach mastery faster', () => {
    const mastery = TestBed.inject(MasteryService);
    const forage = game.tasks[0];
    const work = (seconds: number) => {
      mastery.load(null);
      game.toggleTask(forage);
      game.hurry(seconds);
      game.toggleTask(forage);
      return mastery.save().plant1!;
    };
    const before = work(60);
    shape('touch', 10);
    expect(work(60) / before).toBeCloseTo(1.4, 1);
  });

  it('should give more for quests, and say what the chance of another lead is', () => {
    game.xp.set(
      Object.fromEntries(SKILLS.map(({ id }) => [id, xpForLevel(40)])) as ReturnType<
        typeof game.xp
      >,
    );
    const planner = TestBed.inject(QuestPlanner);
    const leads = QUESTS.find(
      (quest) => quest.reward === 'leads' && planner.rewardFor(quest).text.startsWith('+2 leads'),
    )!;
    const boon = QUESTS.find(({ reward }) => reward === 'boon.gathering')!;
    const percent = (text: string) => Number(/\+([\d.]+)%/.exec(text)![1]);
    const before = percent(planner.rewardFor(boon).text);
    shape('valley', 10);
    expect(percent(planner.rewardFor(boon).text)).toBeCloseTo(before * 1.4, 0);
    expect(planner.rewardFor(leads).text).toContain('+2 leads (80% chance of one more)');
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    expect(planner.rewardFor(leads, true).text).toContain('+3 leads');
    vi.mocked(Math.random).mockReturnValue(0.9);
    expect(planner.rewardFor(leads, true).text).toContain('+2 leads');
    vi.restoreAllMocks();
  });

  it('should run out after its time, and end with a rewrite', () => {
    shape('basket', 3);
    shaping.pass(shapingSeconds(3) - 1);
    expect(shaping.active()).not.toBeNull();
    shaping.pass(2);
    expect(shaping.active()).toBeNull();
    expect(shaping.secondsToChange()).toBe(Infinity);
    shape('basket', 2);
    shaping.startTelling();
    expect(shaping.active()).toBeNull();
    expect(shaping.isRested()).toBe(true);
    expect(shaping.best()).toBe(3);
  });

  it('should keep the bonus in a save, and leave out what is broken', () => {
    shape('ink', 4);
    const saved = JSON.parse(JSON.stringify(shaping.save()));
    shaping.load(null);
    expect(shaping.save()).toEqual({ active: null, rest: 0, best: 0 });
    shaping.load(saved);
    expect(shaping.save()).toEqual(saved);
    expect(JSON.parse(game.backup()).shaping).toMatchObject({ best: 4 });
    shaping.load({
      active: { id: 'nothing' as ShapingId, rounds: 4, seconds: 60 },
      rest: 1e9,
      best: -3,
    });
    expect(shaping.save()).toEqual({ active: null, rest: SHAPING_REST, best: 0 });
    shaping.load({ active: { id: 'ink', rounds: 2, seconds: 1e9 } });
    expect(shaping.secondsLeft()).toBe(shapingSeconds(2));
  });

  describe('on the page', () => {
    let fixture: ComponentFixture<ManaShaping>;
    const page = () => fixture.nativeElement as HTMLElement;
    const button = (name: string) =>
      [...page().querySelectorAll('button')].find((each) => each.textContent!.includes(name))!;
    const sections = () => [...page().querySelectorAll<SVGGElement>('.section')];
    const wait = async (ms: number) => {
      await vi.advanceTimersByTimeAsync(ms);
      fixture.detectChanges();
    };
    const tap = (section: number) => {
      sections()[section].dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
      fixture.detectChanges();
    };
    const status = () => page().querySelector('.status')!.textContent;

    beforeEach(() => {
      fixture = TestBed.createComponent(ManaShaping);
      fixture.detectChanges();
    });

    it('should only offer the paths that are of use to the player', () => {
      expect(button('The Quick Hand')).toBeTruthy();
      expect(button('The Patient Wick')).toBeUndefined();
      expect(button('The Short Road')).toBeUndefined();
    });

    it('should show the pattern, take the answer, and go on to the next round', async () => {
      button('The Full Basket').click();
      fixture.detectChanges();
      button('Shape The Full Basket').click();
      fixture.detectChanges();
      expect(status()).toBe('Watch the pattern');
      const { pattern } = shaping.run()!;
      const seen: number[] = [];
      for (let ms = 0; ms < 5_000 && !status()!.startsWith('Your turn'); ms += 50) {
        await wait(50);
        const lit = sections().flatMap((each, index) =>
          each.classList.contains('lit') ? [index] : [],
        );
        expect(lit.length).toBeLessThanOrEqual(1);
        if (lit.length > 0 && seen.at(-1) !== lit[0]) seen.push(lit[0]);
      }
      expect(seen).toEqual(pattern);
      expect(status()).toBe('Your turn: 0 of 3');
      tap(pattern[0]);
      expect(status()).toBe('Your turn: 1 of 3');
      expect(page().querySelectorAll('.pearl.full').length).toBe(1);
      // The keys work as well.
      document.dispatchEvent(new KeyboardEvent('keydown', { key: String(pattern[1] + 1) }));
      tap(pattern[2]);
      expect(status()).toBe('Round 1 done');
      await wait(7_000);
      expect(status()).toBe('Your turn: 0 of 4');

      const wanted = shaping.run()!.pattern[0];
      tap((wanted + 1) % SECTIONS);
      expect(sections()[wanted].classList).toContain('answer');
      await wait(2_000);
      expect(shaping.run()).toBeNull();
      expect(status()).toBe('+4% materials gathered for 10m');
      expect(page().textContent).toContain('You can shape again in 1');
    });

    it('should stop when the player leaves, and keep what they have reached', () => {
      button('Shape The Quick Hand').click();
      shaping.run()!.pattern.forEach((section) => shaping.press(section));
      fixture.destroy();
      expect(shaping.run()).toBeNull();
      expect(shaping.active()!.rounds).toBe(1);
    });

    it('should not go on with a game that a backup has replaced', async () => {
      button('Shape The Quick Hand').click();
      fixture.detectChanges();
      shaping.load(null);
      await wait(3_000);
      expect(button('Shape The Quick Hand')).toBeTruthy();
      expect(page().querySelector('.lit')).toBeNull();
    });
  });
});

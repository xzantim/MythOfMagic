import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import {
  FAMILIES,
  ITEMS,
  Item,
  RESOURCES,
  SkillId,
  TASKS,
  WORDS,
  wordCost,
  xpForLevel,
} from './game.data';
import { GameService } from './game.service';
import { PerkService } from './perk.service';
import { PotionService } from './potion.service';
import { MOST_POTION_SECONDS, POTIONS } from './potions.data';
import { SEALS } from './prestige.data';
import { SAVE_KEY } from './save.service';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';

describe('Alchemy and Runecrafting', () => {
  let game: GameService;
  let potions: PotionService;

  const open = (save?: object) => {
    TestBed.resetTestingModule();
    if (save) localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    game = TestBed.inject(GameService);
    potions = TestBed.inject(PotionService);
  };
  const setLevel = (skill: SkillId, level: number) =>
    game.xp.update((xp) => ({ ...xp, [skill]: xpForLevel(level) }));
  const giveEverything = (amount: number) =>
    game.amounts.set(
      Object.fromEntries(RESOURCES.map(({ id }) => [id, amount])) as ReturnType<
        typeof game.amounts
      >,
    );
  const task = (id: string) => TASKS.find((each) => each.id === id)!;
  const item = (id: string): Item => ITEMS.find((each) => each.id === id)!;
  const word = (id: string) => WORDS.find((each) => each.id === id)!;
  const tonic = POTIONS.find(({ id }) => id === 'tonic1')!;
  const strongTonic = POTIONS.find(({ id }) => id === 'tonic2')!;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    open();
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('should have a potion and a rune for each tier of each family, made from what is there by then', () => {
    for (const skill of ['alchemy', 'runecrafting']) {
      const tasks = TASKS.filter((each) => each.skill === skill);
      expect(tasks.length).toBe(FAMILIES.length * 27);
      for (const { cost, level, family } of tasks) {
        for (const id of Object.keys(cost!)) {
          const source = TASKS.find(({ produces }) => produces === id)!;
          expect(source.family).toBe(family);
          // Only the first second material comes a little later than the skill itself.
          expect(source.level).toBeLessThanOrEqual(Math.max(level, 3));
        }
      }
    }
  });

  it('should brew a potion and train alchemy', () => {
    giveEverything(10);
    game.toggleTask(task('brew.plant1'));
    vi.advanceTimersByTime(6_200);
    expect(game.amounts().tonic1).toBe(11);
    expect(game.amounts().plant1).toBe(8);
    expect(game.amounts().berry1).toBe(9);
    expect(game.xp().alchemy).toBeGreaterThan(0);
  });

  it('should carve one more rune for every 15 levels, and never fail', () => {
    expect(game.successChance(task('carve.log1'))).toBe(1);
    expect(game.taskYield(task('carve.log1'))).toBeCloseTo(1);
    setLevel('runecrafting', 15);
    expect(game.taskYield(task('carve.log1'))).toBeCloseTo(1);
    setLevel('runecrafting', 16);
    expect(game.taskYield(task('carve.log1'))).toBeCloseTo(2);
    setLevel('runecrafting', 31);
    expect(game.taskYield(task('carve.log1'))).toBeCloseTo(3);
  });

  it('should use a potion for ten minutes a bottle, and then stop helping', () => {
    giveEverything(5);
    const { xp } = game.multipliers();
    game.usePotion(tonic, 0, 2);
    expect(game.amounts().tonic1).toBe(3);
    expect(game.multipliers().xp).toBeCloseTo(xp * 1.075);
    vi.advanceTimersByTime(19 * 60_000);
    expect(game.multipliers().xp).toBeCloseTo(xp * 1.075);
    vi.advanceTimersByTime(2 * 60_000);
    expect(game.multipliers().xp).toBeCloseTo(xp);
    expect(potions.save()).toEqual({ working: [], bottles: {} });
  });

  it('should let one potion of each kind work, and replace the one before', () => {
    giveEverything(5);
    game.usePotion(tonic, 0, 3);
    game.usePotion(strongTonic);
    expect(potions.isActive(tonic, 0)).toBe(false);
    expect(potions.isActive(strongTonic, 0)).toBe(true);
    expect(potions.timeLeft(strongTonic, 0)).toBe(600);
    const oil = POTIONS.find(({ id }) => id === 'oil1')!;
    game.usePotion(oil);
    expect(potions.active().length).toBe(2);
  });

  it('should not waste bottles past twelve hours', () => {
    giveEverything(1_000);
    game.usePotion(tonic, 0, Infinity);
    expect(game.amounts().tonic1).toBe(1_000 - 72);
    expect(potions.secondsLeft()['tonic1.0']).toBe(MOST_POTION_SECONDS);
    game.usePotion(tonic);
    expect(game.amounts().tonic1).toBe(1_000 - 72);
  });

  it('should end a potion at the right moment while the player is away', () => {
    giveEverything(5);
    game.usePotion(tonic, 0, 3);
    game.save();
    vi.setSystemTime(Date.now() + 25 * 60_000);
    open();
    expect(potions.secondsLeft()['tonic1.0']).toBeCloseTo(5 * 60);
    game.save();
    vi.setSystemTime(Date.now() + 60 * 60_000);
    open();
    expect(potions.active()).toEqual([]);
  });

  it('should ignore potions in a save that make no sense', () => {
    open({
      version: 3,
      savedAt: Date.now(),
      amounts: {},
      potions: {
        plants: { potion: 'tonic99', use: 'mind', seconds: 60 },
        wood: { potion: 'oil1', use: 'mind', seconds: 60 },
        metals: { potion: 'tincture1', use: 'walls', seconds: 1e9 },
      },
    });
    // A potion from before they were concentrated keeps working. Its old use no longer matters.
    expect(potions.active().map(({ potion, step }) => [potion.id, step])).toEqual([
      ['oil1', 0],
      ['tincture1', 0],
    ]);
    expect(potions.secondsLeft()['tincture1.0']).toBeLessThanOrEqual(MOST_POTION_SECONDS);
  });

  it('should write a word with runes, as strong as the item or the skill allows', () => {
    giveEverything(1_000);
    const staff = item('staff2');
    game.write(staff, word('glow'));
    expect(game.wordOn(staff)).toBeNull(); // not crafted yet
    game.crafted.set(['staff2', 'ring1']);
    game.equipped.update((all) => ({ ...all, hand: 'staff2' }));
    expect(game.wordTier(staff)).toBe(1);
    const { magic } = game.multipliers();
    game.write(staff, word('glow'));
    expect(game.wordOn(staff)).toEqual({ word: word('glow'), tier: 1 });
    expect(game.multipliers().magic).toBeCloseTo(magic + 0.15);
    const left = game.amounts().metalRune1;
    game.write(staff, word('glow')); // the same again would change nothing
    expect(game.amounts().metalRune1).toBe(left);

    setLevel('runecrafting', 20);
    game.write(staff, word('glow'));
    expect(game.wordOn(staff)?.tier).toBe(2); // not 4, because the staff is of tier 2
    game.write(item('ring1'), word('wend'));
    expect(game.wordOn(item('ring1'))).toBeNull();
  });

  it('should write a word in the runes that the player chooses or has', () => {
    setLevel('runecrafting', 20);
    giveEverything(1_000);
    game.crafted.set(['staff4']);
    const staff = item('staff4');
    game.write(staff, word('glow'), 2);
    expect(game.wordOn(staff)?.tier).toBe(2);
    expect(game.amounts().plantRune4).toBe(1_000);
    // Worse runes than it has already change nothing for the same word.
    expect(game.canWrite(staff, word('glow'), 1)).toBe(false);

    // Without a choice it's the best that they can pay for.
    game.amounts.update((all) => ({ ...all, plantRune4: 0 }));
    expect(game.tierToWrite(staff, word('glow'))).toBe(3);
    game.write(staff, word('glow'));
    expect(game.wordOn(staff)?.tier).toBe(3);
    // Only tier 4 would be better now, so that's the price to show.
    expect(game.tierToWrite(staff, word('glow'))).toBe(4);
    expect(game.canWrite(staff, word('glow'))).toBe(false);
    game.write(staff, word('ken'), 27);
    expect(game.wordOn(staff)?.word.id).toBe('glow');
  });

  it('should let the same word work once, or twice with a perk', () => {
    giveEverything(1_000);
    game.crafted.set(['staff1', 'hood1']);
    game.equipped.update((all) => ({ ...all, hand: 'staff1', head: 'hood1' }));
    const { xp } = game.multipliers();
    game.write(item('staff1'), word('ken'));
    game.write(item('hood1'), word('ken'));
    expect(game.workingWords().length).toBe(1);
    expect(game.multipliers().xp).toBeCloseTo(xp + 0.05);
    TestBed.inject(PerkService).learned.set(['doubleMeaning']);
    expect(game.multipliers().xp).toBeCloseTo(xp + 0.1);
  });

  it('should keep words and working potions in the save, and lose them in a new run', () => {
    giveEverything(1_000);
    game.crafted.set(['staff1']);
    game.write(item('staff1'), word('ken'));
    game.usePotion(tonic);
    game.save();
    open();
    expect(game.wordOn(item('staff1'))?.word.id).toBe('ken');
    expect(potions.isActive(tonic, 0)).toBe(true);
    game.reset();
    expect(game.wordOn(item('staff1'))).toBeNull();
    expect(potions.active()).toEqual([]);
  });

  it('should fit the price of every word in the stores', () => {
    for (const each of WORDS) {
      expect(Math.max(...Object.values(wordCost(each, 14)))).toBeLessThan(400);
    }
  });

  describe('with a save from before', () => {
    const levels = (level: number) => {
      // Every level up to 99 needed 10% more than the last in those versions.
      const xp = 80 * ((1.1 ** (level - 1) - 1) / 0.1) + 50;
      return { foraging: xp * 3, woodcutting: xp, mining: xp, refining: xp * 2, processing: xp };
    };
    const totals = {
      mana: 1e9,
      gathered: 5e5,
      processed: 1e4,
      refined: 3_000,
      bought: 500,
      crafted: 100,
    };
    const waking = { drawn: 4, given: [], woken: false, omens: 5 };

    it('should start the new skills at the level of the weakest one', () => {
      open({ version: 3, savedAt: Date.now(), amounts: {}, xp: levels(89), totals, waking });
      expect(game.levels().alchemy.level).toBe(89);
      expect(game.levels().runecrafting.level).toBe(89);
      expect(game.lowestLevel()).toBe(89);
      expect(game.log().join()).toContain('two new skills');

      // Only once: what the player does from then on counts.
      game.save();
      open();
      expect(game.levels().alchemy.level).toBe(89);
      expect(game.log().join()).not.toContain('two new skills');
    });

    it('should keep the story, and the seals that were ready', () => {
      open({
        version: 3,
        savedAt: Date.now(),
        amounts: {},
        xp: levels(89),
        totals,
        waking,
        chaptersRead: 11,
      });
      // It had finished 11 chapters. There are four new ones among them, with digging.
      const story = TestBed.inject(StoryService);
      expect(story.finished()).toBe(15);
      expect(story.hasNew()).toBe(false);
      expect(game.sealsReady()).toBe(2);
      expect(SEALS[1].chapter).toBe(15);
    });

    it('should leave a new chapter open for a player who has not got that far', () => {
      open({
        version: 3,
        savedAt: Date.now(),
        amounts: {},
        xp: levels(12),
        totals: { gathered: 5_000, processed: 200, bought: 80, refined: 50 },
        waking: { ...waking, drawn: 0 },
        chaptersRead: 3,
      });
      expect(TestBed.inject(StoryService).finished()).toBe(4); // three, and one about digging
      expect(game.deedState().totals.brewed).toBe(0);
    });

    it('should not touch a new game', () => {
      open();
      expect(game.levels().alchemy.level).toBe(1);
      expect(game.log().join()).not.toContain('two new skills');
    });
  });

  it('should show for each tap what it uses and what it gives', () => {
    open();
    const [consume] = game.actions;
    game.amounts.update((all) => ({ ...all, mana: 0, plant1: 4 }));
    // Ten times isn't possible, so the card shows what four times uses and makes.
    const plan = game.planAction(consume, 10);
    expect(plan).toMatchObject({ count: 4, cost: { plant1: 4 } });
    expect(plan.output).toBeCloseTo(4 * game.actionOutput(consume));
    game.do(consume, 10);
    expect(game.amounts()).toMatchObject({ plant1: 0, mana: plan.output });
    // With nothing left it still shows the price of one.
    expect(game.planAction(consume, 10)).toMatchObject({ count: 1, cost: { plant1: 1 } });

    giveEverything(1e6);
    const staff = item('staff1');
    game.craft(staff);
    const after = game.itemBonus(staff, 1).amount;
    expect(after).toBeGreaterThan(game.itemBonus(staff).amount);
    game.improve(staff);
    expect(game.itemBonus(staff).amount).toBeCloseTo(after);
  });

  it('should show potions, brewing, carving and words on the screen', async () => {
    vi.useRealTimers();
    open();
    game.amounts.update((all) => ({ ...all, tonic1: 5 }));
    game.crafted.set(['staff1']);
    const fixture = TestBed.createComponent(App);
    const page = fixture.nativeElement as HTMLElement;
    const view = TestBed.inject(ViewState);
    const text = () => page.querySelector('main')!.textContent!;

    view.activeTab.set('Crafting');
    view.craftingArea.set('alchemy');
    await fixture.whenStable();
    expect(text()).toContain('Alchemy: level 1');
    // Plants, wood and metals share one list, so there is nothing to switch.
    for (const name of ['Brew herb tonic', 'Press pine oil', 'Distil copper tincture']) {
      expect(text()).toContain(name);
    }
    expect(page.querySelector('[aria-label="Kind of material"]')).toBeNull();
    const brewCard = page.querySelector('[data-tour="brew.plant1"]')!.textContent!;
    expect(brewCard).toContain('You get');
    expect(brewCard).toMatch(/\+1\s+Herb tonic/);
    expect(brewCard).toMatch(/\+[\d.]+ XP/);
    expect(brewCard).toContain('Cost');
    view.craftingArea.set('carve');
    await fixture.whenStable();
    expect(text()).toContain('Carve herb runes');
    expect(text()).toContain('Carve copper runes');
    expect(text()).toContain('in 15 levels');

    view.activeTab.set('Magic');
    view.magicArea.set('potions');
    await fixture.whenStable();
    const cards = [...page.querySelectorAll<HTMLButtonElement>('app-potion-cards .card')];
    expect(cards.length).toBe(1);
    expect(cards[0].textContent).toMatch(/Cost\s*1 of your 5 bottles/);
    cards[0].click();
    await fixture.whenStable();
    expect(page.querySelector('.working')!.textContent).toContain('Herb tonic');

    view.activeTab.set('Crafting');
    view.craftingArea.set('equipment');
    view.benchArea.set('write');
    await fixture.whenStable();
    expect(page.querySelectorAll('app-workbench .card').length).toBe(WORDS.length);
  });
});

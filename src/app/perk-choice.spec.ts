import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FairSwap } from './fair-swap';
import { ResourceId, SKILLS, SkillId, xpForLevel } from './game.data';
import { GameService } from './game.service';
import { MasteryService, MATERIALS } from './mastery.service';
import { MAX_MASTERY, workForMastery } from './mastery.data';
import { PATHS } from './paths.data';
import { PerkChoiceCards } from './perk-choice';
import { PerkSettingsPanel } from './perk-settings';
import { PerkService } from './perk.service';
import { PERKS, PERK_CHOICES, PerkId } from './perks.data';
import { QuestPlanner } from './quest-planner.service';
import { QuestService, questOf } from './quest.service';
import { SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { StorageService } from './storage.service';
import { SWAP_SECONDS, swapsFor } from './swap.data';
import { MORNING } from './test-time';
import { WispService } from './wisp.service';
import { WorksService } from './works.service';

describe('The free perks', () => {
  let game: GameService;
  let perks: PerkService;
  let prestige: PrestigeService;
  const [choice, later] = PERK_CHOICES;

  function open(): void {
    TestBed.resetTestingModule();
    game = TestBed.inject(GameService);
    perks = TestBed.inject(PerkService);
    prestige = TestBed.inject(PrestigeService);
  }
  /** Skill levels that come to this together, or a little more. */
  function setTotal(total: number): void {
    const xp = xpForLevel(Math.ceil(total / SKILLS.length));
    game.xp.set(Object.fromEntries(SKILLS.map(({ id }) => [id, xp])) as Record<SkillId, number>);
  }
  const wait = (seconds: number) => vi.advanceTimersByTime(seconds * 1_000);
  function take(id: PerkId): void {
    prestige.seals.set(choice.seals);
    setTotal(choice.levels);
    wait(0.2);
    game.choosePerk(id);
    expect(perks.has(id)).toBe(true);
  }
  /** The same for one of the perks from the fifth telling. */
  function takeLater(id: PerkId): void {
    take('cartWisp');
    prestige.seals.set(later.seals);
    setTotal(later.levels);
    wait(0.2);
    game.choosePerk(id);
    expect(perks.has(id)).toBe(true);
  }
  const have = (id: ResourceId, part: number) =>
    game.amounts.update((all) => ({ ...all, [id]: Math.ceil(game.caps()[id] * part) }));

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

  it('should come early in the telling, and then wait for the player', () => {
    prestige.seals.set(choice.seals - 1);
    setTotal(choice.levels + 50);
    wait(0.2);
    expect(perks.choice()).toBeNull(); // not in the telling before
    prestige.seals.set(choice.seals);
    setTotal(choice.levels - SKILLS.length);
    wait(0.2);
    expect(perks.choice()).toBeNull();
    setTotal(choice.levels);
    wait(0.2);
    expect(perks.choice()).toBe(choice);
    expect(game.log().filter((line) => line.includes('There’s a new perk for you'))).toHaveLength(
      1,
    );

    setTotal(SKILLS.length);
    game.save();
    open();
    wait(0.2);
    expect(perks.choice()).toBe(choice);
    expect(game.log().join()).not.toContain('There’s a new perk for you'); // told already
  });

  it('should be there for somebody who is past it already, also in a later book', () => {
    expect(perks.offer(choice.seals + 1, 9, false)).toBe(true);
    expect(perks.offer(choice.seals + 1, 9, false)).toBe(false);
    perks.load({ learned: [], canForget: false });
    expect(perks.choice()).toBeNull();
    expect(perks.offer(0, 9, false)).toBe(false);
    expect(perks.offer(0, 9, true)).toBe(true);
  });

  it('should give one for free, and put the others on the list for wisdom', () => {
    const [first, second] = choice.perks;
    const perkOf = (id: PerkId) => PERKS.find((perk) => perk.id === id)!;
    const all = Object.fromEntries(MATERIALS.map((id) => [id, workForMastery(MAX_MASTERY)]));
    TestBed.inject(MasteryService).load(all);
    perks.learn(perkOf(second));
    expect(perks.has(second)).toBe(false);
    game.choosePerk(first); // nothing on the table yet
    expect(perks.has(first)).toBe(false);

    const wisdom = perks.wisdom();
    take(first);
    expect(perks.wisdom()).toBe(wisdom);
    game.choosePerk(second);
    expect(perks.has(second)).toBe(false);
    perks.learn(perkOf(second));
    expect(perks.has(second)).toBe(true);
    expect(perks.wisdom()).toBe(wisdom - perkOf(second).cost);

    game.save();
    open();
    expect(perks.chosen()).toEqual([first]);
    expect(perks.learned()).toEqual([second]);
    perks.canForget.set(true);
    perks.forget();
    expect(perks.all()).toEqual([]);
    expect(perks.wisdom()).toBe(wisdom);
    expect(perks.choice()).toBe(choice);
  });

  it('should read a damaged save', () => {
    perks.load({ chosen: [...choice.perks], offered: 99 });
    expect(perks.chosen()).toEqual([choice.perks[0]]);
    perks.load({ chosen: [choice.perks[0]] }); // never offered
    expect(perks.chosen()).toEqual([]);
    perks.load({ chosen: 'all' as never, offered: 'one' as never });
    expect(perks.choice()).toBeNull();
  });

  it('should show three cards until the player takes one', () => {
    const fixture = TestBed.createComponent(PerkChoiceCards);
    const cards = () => {
      fixture.detectChanges();
      return [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    };
    expect(cards()).toHaveLength(0);
    perks.offer(choice.seals, choice.levels, false);
    expect(cards()).toHaveLength(3);
    cards()[1].click();
    expect(perks.chosen()).toEqual([choice.perks[1]]);
    expect(cards()).toHaveLength(0);
  });

  it('should let the player change their way once in each telling', () => {
    take('secondThoughts');
    const [path] = PATHS;
    prestige.path.set(path.id);
    game.changeTurn(); // the path hasn't split yet
    expect(prestige.turn()).toBeNull();
    setTotal(prestige.turnLevel() * SKILLS.length);
    game.takeTurn(0);
    game.changeTurn();
    expect(prestige.currentTurns()).toEqual([path.turns[1]]);
    game.changeTurn();
    expect(prestige.turn()).toBe(1);
    prestige.load(prestige.save());
    expect(prestige.canChangeTurn()).toBe(false);

    prestige.collect({ average: 1, lowest: 1 }, 0);
    prestige.path.set(path.id);
    prestige.turn.set(0);
    expect(prestige.canChangeTurn()).toBe(true);
  });

  it('should swap half of a store for a third as much, once an hour', () => {
    have('plant1', 1);
    game.swap('plant1', 'log1'); // without the perk
    expect(game.amounts().log1).toBe(0);
    take('fairSwap');
    have('plant1', 0.74);
    expect(game.canSwap('plant1')).toBe(false);
    have('plant1', 1);
    const before = game.amounts().plant1;
    const xp = game.xp();
    const gathered = game.deedState().totals.gathered;
    game.swap('plant1', 'plank1'); // not the same kind
    game.swap('plant1', 'log2'); // not the same tier
    expect(game.amounts().plant1).toBe(before);
    game.swap('plant1', 'log1');
    const got = game.amounts().log1;
    expect(got).toBe(Math.floor(before / 6));
    expect(game.amounts().plant1).toBe(before - 3 * got);
    expect(game.xp()).toEqual(xp);
    expect(game.deedState().totals.gathered).toBe(gathered);

    have('plant1', 1);
    game.swap('plant1', 'log1');
    expect(game.amounts().log1).toBe(got);
    const storage = TestBed.inject(StorageService);
    storage.load(storage.save());
    expect(storage.isSwapReady()).toBe(false);
    wait(SWAP_SECONDS + 1);
    have('plant1', 1);
    expect(game.canSwap('plant1')).toBe(true);
  });

  it('should never take more in a swap than there is room for', () => {
    take('fairSwap');
    have('plant1', 1);
    game.amounts.update((all) => ({ ...all, log1: game.caps().log1 - 2 }));
    expect(game.swapOffer('plant1', 'log1')).toEqual({ give: 6, get: 2 });
    have('log1', 1);
    const before = game.amounts().plant1;
    game.swap('plant1', 'log1');
    expect(game.amounts().plant1).toBe(before);
  });

  it('should only swap things of the same kind and tier, and never mana or anything rare', () => {
    expect(swapsFor('plant3').length).toBe(5);
    expect(swapsFor('plant3')).toContain('log3');
    expect(swapsFor('cloth3').length).toBe(2);
    expect(swapsFor('mana')).toEqual([]);
    expect(swapsFor('shards')).toEqual([]);
    take('fairSwap');
    prestige.seals.set(SEALS.length);
    setTotal(SKILLS.length); // level 1: nothing of tier 3 is known
    expect(game.swapsOf('plant3')).toEqual([]);
  });

  it('should show what the player can swap, and how long until the next time', () => {
    const fixture = TestBed.createComponent(FairSwap);
    const text = () => {
      fixture.detectChanges();
      return (fixture.nativeElement as HTMLElement).textContent!;
    };
    expect(text().trim()).toBe('');
    take('fairSwap');
    expect(text()).toContain('Nothing of yours is three quarters full');
    have('plant1', 1);
    expect(text()).toContain('Swap some of your');
    const buttons: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('button')];
    expect(buttons.length).toBe(game.swapsOf('plant1').length);
    buttons[0].click();
    expect(text()).toContain('You can swap again in');
  });

  it('should bring one choice after the other, also when both are due', () => {
    perks.offer(SEALS.length, 9, false);
    perks.offer(SEALS.length, 9, false);
    expect(perks.choice()).toBe(choice);
    game.choosePerk(later.perks[0]); // not on the table yet
    expect(perks.all()).toEqual([]);
    game.choosePerk(choice.perks[0]);
    expect(perks.choice()).toBe(later);
    game.choosePerk(later.perks[0]);
    expect(perks.choice()).toBeNull();
    game.save();
    open();
    expect(perks.chosen()).toEqual([choice.perks[0], later.perks[0]]);
  });

  it('should keep what the player has set for the perks, and read a damaged save', () => {
    perks.set({ store: 'wood', teacher: 'mining', pupil: 'foraging', guest: 'geese' });
    const settings = perks.settings();
    game.save();
    open();
    expect(perks.settings()).toEqual(settings);
    perks.load({ settings: { store: 'mana', teacher: 'juggling', pupil: 7, guest: 7 } as never });
    expect(perks.settings()).toEqual({ store: null, teacher: null, pupil: null, guest: null });
  });

  it('should carry part of the marked store through a rewrite, and leave room in the new one', () => {
    takeLater('bookmark');
    perks.set({ store: 'plants' });
    TestBed.inject(StorageService).raise('plants', 10);
    vi.spyOn(game, 'canRewrite').mockReturnValue(true);
    game.amounts.update((all) => ({ ...all, plant1: 1e4, plant2: 41, log1: 1e4 }));
    const gathered = game.deedState().totals.gathered;
    game.rewrite();
    expect(game.amounts().plant1).toBe(Math.floor(game.caps().plant1 / 2));
    expect(game.amounts().plant2).toBe(10);
    expect(game.amounts().log1).toBe(0);
    expect(game.deedState().totals.gathered).toBe(gathered);
  });

  it('should pass on a third of the XP from work, and nothing of a reward', () => {
    takeLater('teachingHand');
    setTotal(SKILLS.length);
    const gain = (work: () => void) => {
      const before = game.xp();
      work();
      const after = game.xp();
      return [after.foraging - before.foraging, after.mining - before.mining];
    };
    const forage = () => {
      game.toggleTask(game.tasks[0]);
      wait(game.loopSeconds(game.tasks[0]) + 0.2);
      game.toggleTask(game.tasks[0]);
    };
    const [alone, none] = gain(forage);
    expect(alone).toBeGreaterThan(0);
    expect(none).toBe(0);
    perks.set({ teacher: 'foraging', pupil: 'mining' });
    const [first, second] = gain(forage);
    expect(first + second).toBeCloseTo(alone);
    expect(second).toBeCloseTo(alone / 3);
    const [reward, shared] = gain(() => game.teach({ skill: 'foraging', xp: 30, mana: 0 }));
    expect(reward).toBeCloseTo(30);
    expect(shared).toBe(0);
    perks.set({ pupil: 'foraging' });
    expect(gain(forage)[0]).toBeCloseTo(alone);
  });

  it('should always have a quest from the guest, except after a "Not now"', () => {
    takeLater('invitation');
    const planner = TestBed.inject(QuestPlanner);
    const quests = TestBed.inject(QuestService);
    game.owned.update((all) => ({ ...all, garden: 1 }) as never);
    vi.spyOn(planner, 'isFirst').mockReturnValue(false);
    vi.spyOn(planner, 'isOpen').mockReturnValue(true);
    planner.update();
    const people = () => quests.board().map((id) => questOf(id).person.id);
    const size = quests.board().length;
    const guest = ['geese', 'kettle', 'clock', 'loom'].find((id) => !people().includes(id))!;
    perks.set({ guest });
    planner.update();
    expect(people()).toContain(guest);
    expect(quests.board()).toHaveLength(size);
    const theirs = () => quests.board().find((id) => questOf(id).person.id === guest)!;

    planner.turnAway(theirs());
    planner.update();
    expect(people()).not.toContain(guest);
    planner.turnAway(quests.board()[0]); // somebody else
    expect(people()).toContain(guest);

    planner.accept(theirs());
    planner.update();
    expect(people()).not.toContain(guest); // one at a time
    quests.finish(quests.active()[0].id);
    planner.update();
    expect(people()).toContain(guest);
    perks.set({ guest: 'nobody' });
    planner.update();
    expect(quests.board()).toHaveLength(size);
  });

  it('should show the settings of the perks that the player has', () => {
    const fixture = TestBed.createComponent(PerkSettingsPanel);
    const selects = () => {
      fixture.detectChanges();
      return [...fixture.nativeElement.querySelectorAll('select')] as HTMLSelectElement[];
    };
    expect(selects()).toHaveLength(0);
    takeLater('teachingHand');
    const [from, to] = selects();
    for (const select of [from, to]) {
      select.value = 'mining';
      select.dispatchEvent(new Event('change'));
    }
    expect(perks.settings()).toMatchObject({ teacher: 'mining', pupil: 'mining' });
    selects();
    expect(fixture.nativeElement.textContent).toContain('two different skills');
    from.value = '';
    from.dispatchEvent(new Event('change'));
    expect(perks.settings().teacher).toBeNull();
    fixture.componentRef.setInput('only', 'invitation');
    expect(selects()).toHaveLength(0);
  });

  it('should bring a wisp with each cart that comes home, while there’s room', () => {
    const works = TestBed.inject(WorksService);
    const wisps = TestBed.inject(WispService);
    vi.spyOn(wisps, 'pass').mockImplementation(() => undefined); // only the ones from the carts
    // The whole way takes an hour, and works.spec.ts waits for that.
    const sendCarts = (count: number) => {
      for (let i = 0; i < count; i++) works.sendCart();
      works.carts.update((carts) => carts.map(() => 60));
    };
    sendCarts(1);
    wait(61);
    expect(wisps.waiting()).toBe(0); // without the perk

    take('cartWisp');
    sendCarts(1);
    wait(55);
    expect(wisps.waiting()).toBe(0);
    wait(6);
    expect(wisps.waiting()).toBe(1);
    sendCarts(9);
    wait(61);
    expect(wisps.hasRoom()).toBe(false);
    expect(wisps.waiting()).toBeLessThan(9);
  });
});

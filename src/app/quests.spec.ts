import { TestBed } from '@angular/core/testing';
import { DelveFighter } from './delve-fighter.service';
import { DelveService } from './delve.service';
import { AttributeService } from './attribute.service';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RUINS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { DivinityService } from './divinity.service';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import {
  Amounts,
  MAGIC_UPGRADES,
  RESOURCES,
  SKILLS,
  TIER_LEVELS,
  UPGRADES,
  listAmounts,
  xpForLevel,
} from './game.data';
import { GameService } from './game.service';
import { GuildHall } from './guild-hall';
import { GuildPlanner } from './guild-planner.service';
import { GUILD_TEXTS } from './guild-texts.data';
import { GuildService } from './guild.service';
import { GUILDS, MOST_PART_RANKS, PACES, PARTS } from './guilds.data';
import { MomentService } from './moment.service';
import { LATER_DRAWINGS, LaterShape } from './later-pictures.data';
import { PictureId, partsOf, pictureOf } from './pictures.data';
import { POTIONS } from './potions.data';
import { countOf, PrestigeService } from './prestige.service';
import { QUEST_TEXTS } from './quest-texts.data';
import { QuestBoard } from './quest-board';
import { QuestLine } from './quest-line';
import { QuestPlanner } from './quest-planner.service';
import { ActiveQuest, QUESTS, QuestService, questOf } from './quest.service';
import { ENDLESS_TITLES } from './endless-quests.data';
import { makeUp } from './endless-quests';
import { endlessText } from './endless-texts.data';
import { JournalService } from './journal.service';
import { QuestChainService } from './quest-chain.service';
import { CHAIN_TEXTS } from './quest-chain-texts.data';
import { CHAINS, CHAIN_QUESTS, questIn } from './quest-chains.data';
import { PEOPLE } from './quest-list.data';
import {
  BOONS,
  BoonId,
  GIFTS,
  GIFT_EVERY,
  BOON_CAP,
  boonStrength,
  MOST_QUESTS,
  Need,
  OFFERS,
  isAtLeast,
  sizeOf,
} from './quests.data';
import { RITUALS } from './rituals.data';
import { STORES } from './storage.data';
import { MORNING } from './test-time';
import { TitleService } from './title.service';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { PLACES } from './wayfaring.data';
import { WayfaringService } from './wayfaring.service';
import { WispService } from './wisp.service';

describe('Quests', () => {
  let game: GameService;
  let quests: QuestService;
  let planner: QuestPlanner;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    game = TestBed.inject(GameService);
    quests = TestBed.inject(QuestService);
    planner = TestBed.inject(QuestPlanner);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  /** Fills every store as far as it goes, so that the player can pay for what they do. */
  function stock(): void {
    const caps = game.caps();
    const full = Object.fromEntries(
      RESOURCES.map(({ id }) => [id, Number.isFinite(caps[id]) ? caps[id] : 1_000]),
    );
    game.amounts.set(full as ReturnType<GameService['amounts']>);
  }

  /** Plays the way that somebody would have to get to a level: what they can buy, they have. */
  function reach(level: number, rewrites: number): void {
    const save = JSON.parse(game.backup());
    for (const { id } of SKILLS) save.xp[id] = xpForLevel(level);
    Object.assign(save.prestige, { rewrites, seals: rewrites, candles: 3 });
    save.totals.crafted = 1;
    save.chaptersFinished = level > 40 ? 15 : 0;
    save.familiars.found = FAMILIARS.slice(0, 1 + Math.floor(level / 15)).map(({ id }) => id);
    save.wayfaring.seconds = level ** 2 * 100;
    save.archaeology.ruins = Math.min(RUINS.length, 1 + Math.floor(level / 10));
    const tier = TIER_LEVELS.filter((least) => least <= level).length;
    save.storage = {
      levels: Object.fromEntries(STORES.map(({ id }) => [id, tier + 1])),
      wardSeconds: 0,
    };
    for (const upgrade of UPGRADES) if (upgrade.tier <= tier) save.owned[upgrade.id] = 9;
    save.attributes = { isOpen: level > 40 };
    expect(game.restore(JSON.stringify(save))).toBe(true);
    stock();
    for (const item of game.nextItems()) game.craft(item);
    stock();
    planner.update();
  }

  /** Does what a need asks for with what a player can tap, until it's done. */
  function doIt(need: Need, isDone: () => boolean): void {
    const wisps = TestBed.inject(WispService);
    const archaeology = TestBed.inject(ArchaeologyService);
    const wayfaring = TestBed.inject(WayfaringService);
    const pay = (cost: Amounts) => game.canAfford(cost);
    const once: Record<Need['kind'], () => unknown> = {
      give: () => 0,
      work: () => work(need),
      train: () => work(need),
      mana: () => {
        game.amounts.update((amounts) => ({ ...amounts, mana: 0 }));
        game.actions.forEach((action) => game.do(action, 100));
      },
      learn: () =>
        game.learn(
          game.research.find((each) => need.kind === 'learn' && each.id === need.research)!,
        ),
      research: () => game.learn(game.learnable()[0]),
      dig: () => digUp(need.kind === 'dig' ? need.ruin : undefined),
      sweep: () => digUp(undefined),
      trip: () => travel(need.kind === 'trip' ? need.place : undefined),
      trips: () => travel(undefined),
      ritual: () => {
        TestBed.inject(PrestigeService).bringCandles(1);
        game.perform(RITUALS.find(({ id }) => need.kind === 'ritual' && id === need.ritual)!);
      },
      wisps: () => {
        wisps.waiting.set(1);
        game.catchWisp();
      },
      events: () => {
        TestBed.inject(MomentService).load({ waiting: 'hare', secondsToNext: 100 });
        game.chooseMoment(0);
      },
      craft: () => game.craft(game.nextItems().find((item) => pay(game.craftCost(item)))!),
      improve: () => game.improve(game.improvable()[0]),
      enchant: () => {
        const item = game.usefulItems()[0];
        const other = game.enchantments.find(
          (each) =>
            each.id !== game.enchanted()[item.id]?.id &&
            pay(game.planEnchantment(item, each)!.cost),
        );
        game.enchant(item, other!);
      },
      write: () => {
        const item = game.usefulItems().find(({ slot }) => slot !== 'finger')!;
        game.write(
          item,
          game.words.find((word) => game.canWrite(item, word))!,
        );
      },
      buy: () => game.buy(MAGIC_UPGRADES[0]),
      store: () => game.expand(STORES.find((store) => pay(game.storeCost(store)))!),
      empower: () => {
        for (const upgrade of UPGRADES) {
          if (game.canEmpower(upgrade)) return game.empower(upgrade);
        }
        for (const upgrade of UPGRADES) {
          const next = game.nextEmpowerment(upgrade);
          if (next && upgrade.tier <= game.maxTier()) game.buy(upgrade);
          if (game.canEmpower(upgrade)) return;
        }
      },
      floors: () => {
        const stairs = TestBed.inject(DelveFighter);
        if (!stairs.goDown()) stairs.start(1);
        TestBed.inject(DelveService).descent.update(
          (at) =>
            at && { ...at, coming: [], fight: { ...at.fight!, life: 0.001, isScared: false } },
        );
        stairs.pass(0.1);
      },
      drink: () => {
        const potion = POTIONS.find(({ id }) => game.amounts()[id] >= 1)!;
        game.usePotion(potion);
        // The effect wears off, so that there's room for the next.
        vi.advanceTimersByTime(1_000);
      },
    };
    const digUp = (id: string | undefined) => {
      const ruin = archaeology.ruins().find((each) => !id || each.id === id)!;
      game.startDig(ruin, false);
      // With enough strokes the player finds everything. How to do that isn't what this is about.
      archaeology.dig.update((dig) => dig && { ...dig, strokes: 999, strokesLeft: 999 });
      for (let turn = 0; turn < 6 && game.dig(); turn++) {
        for (let tile = 0; tile < 36; tile++) game.strikeAt('trowel', tile);
      }
    };
    const travel = (id: string | undefined) => {
      const place = PLACES.find((each) => !id || each.id === id)!;
      const familiar = wayfaring.atHome()[0];
      game.sendOnTrip(familiar, place, 0.5);
      vi.setSystemTime(Date.now() + 1_800_000);
      vi.advanceTimersByTime(200);
      wayfaring.waiting().forEach((trip) => game.welcomeHome(trip));
    };
    const work = ({ kind, ...rest }: Need) => {
      if (!(kind === 'work' || kind === 'train') || !('skill' in rest)) return;
      const family = 'family' in rest ? rest.family : null;
      const task = game.tasks
        .filter((each) => each.skill === rest.skill && (!family || each.family === family))
        .filter((each) => game.canStart(each))
        .sort((a, b) => a.level - b.level)
        // The second materials count for training only.
        .filter(({ produces }) => kind === 'train' || !/^(berry|timber|stone)/.test(produces))
        .at(-1)!;
      if (game.activeTask() !== task) game.toggleTask(task);
      // It needs room for what it makes, such as after giving some to the valley.
      game.amounts.update((amounts) => ({ ...amounts, [task.produces]: 0 }));
      vi.setSystemTime(Date.now() + 600_000);
      vi.advanceTimersByTime(200);
      stock();
    };
    for (let turn = 0; turn < 60 && !isDone(); turn++) {
      stock();
      once[need.kind]();
    }
  }

  const answer = (id: string) => quests.active().find((each) => each.id === id)!;

  /** Takes a quest on, wherever it is on the board. */
  function take(id: string): void {
    quests.board.set([id]);
    planner.accept(id);
  }

  it('should have at least 200 different quests, with words for each', () => {
    expect(QUESTS.length).toBeGreaterThanOrEqual(200);
    expect(new Set(QUESTS.map(({ id }) => id)).size).toBe(QUESTS.length);
    expect(new Set(QUESTS.map(({ title }) => title)).size).toBe(QUESTS.length);
    expect(Object.keys(QUEST_TEXTS).sort()).toEqual(QUESTS.map(({ id }) => id).sort());
    expect(new Set(Object.values(QUEST_TEXTS).map(({ ask }) => ask)).size).toBe(QUESTS.length);
    for (const { needs, reward, id } of QUESTS) {
      expect(needs.length, id).toBeGreaterThanOrEqual(1);
      expect(needs.length, id).toBeLessThanOrEqual(5);
      // The same thing twice would hide how much of it somebody wants.
      const same = needs.map((need) => JSON.stringify({ ...need, minutes: 0, count: 0 }));
      expect(new Set(same).size, id).toBe(same.length);
      if (reward.startsWith('boon.')) expect(BOONS[reward.slice(5) as BoonId], id).toBeDefined();
    }
    // Every length has its share, so that the rewards do too.
    for (const size of [0, 1, 2]) {
      expect(QUESTS.filter((quest) => sizeOf(quest) === size).length).toBeGreaterThan(40);
    }
    for (const { picture, name } of PEOPLE) {
      const { shape } = pictureOf(picture as PictureId);
      const parts = partsOf(shape) ?? LATER_DRAWINGS[shape as LaterShape];
      expect(parts?.length, name).toBeGreaterThan(0);
    }
  });

  // This plays quests from start to end, with only what the player can tap. Together these play every
  // one of them. To play them all from each level, which takes a minute, take the filter away.
  it.each([
    { level: 12, rewrites: 0, least: 150 },
    { level: 75, rewrites: 1, least: 220 },
    { level: 200, rewrites: 7, least: 220 },
  ])(
    'should only ask for what the player can do at level $level after $rewrites rewrites',
    ({ level, rewrites, least }) => {
      const early = (() => {
        reach(12, 0);
        return QUESTS.filter((quest) => planner.isPossible(quest));
      })();
      reach(level, rewrites);
      const start = game.backup();
      const possible = QUESTS.filter((quest) => planner.isPossible(quest));
      expect(possible.length).toBeGreaterThanOrEqual(least);
      // Some that the game makes up too, one for each person.
      const madeUp = PEOPLE.map((person) =>
        makeUp(person, (quest) => planner.isPossible(quest))!,
      ).filter((quest) => quest);
      expect(madeUp.length).toBeGreaterThan(MOST_QUESTS + OFFERS);
      const written = possible.filter((quest, index) => {
        if (level === 12) return true;
        return level === 75 ? !early.includes(quest) : index % 8 === 0;
      });
      for (const { id, needs } of [...written, ...madeUp]) {
        game.restore(start);
        take(id);
        needs.forEach((need, index) => {
          const isDone = () => {
            const goal = answer(id).goals[index];
            return planner.have(need, goal) >= goal.amount;
          };
          doIt(need, isDone);
          expect(isDone(), `${id}: ${JSON.stringify(need)}`).toBe(true);
        });
        stock();
        expect(planner.finish(id)?.gained, id).toMatch(/\d|hour/);
        expect(quests.active(), id).toEqual([]);
      }
    },
    60_000,
  );

  it('should put four different people on the board once the player has made something', () => {
    planner.update();
    expect(planner.isOpen()).toBe(false);
    expect(quests.board()).toEqual([]);
    TestBed.inject(TotalsService).count('crafted');
    planner.update();
    const people = quests.board().map((id) => questOf(id).person.id);
    expect(new Set(people).size).toBe(OFFERS);
    for (const id of quests.board()) expect(planner.isPossible(questOf(id))).toBe(true);
    const [first] = quests.board();
    planner.turnAway(first);
    expect(quests.board().length).toBe(OFFERS);
    expect(quests.board()).not.toContain(first);
  });

  it('should let the player take on three at once, as often as they like', () => {
    reach(30, 1);
    for (let count = 0; count < MOST_QUESTS; count++) planner.accept(quests.board()[0]);
    expect(quests.active().length).toBe(MOST_QUESTS);
    expect(quests.board().length).toBe(OFFERS);
    planner.accept(quests.board()[0]);
    expect(quests.active().length).toBe(MOST_QUESTS);
    // No time goes by here, and still there is always another one.
    for (let count = 0; count < 300; count++) {
      const [{ id, goals }] = quests.active();
      quests.active.update(([first, ...others]) => [
        { ...first, goals: goals.map((goal) => ({ ...goal, amount: 0 })) },
        ...others,
      ]);
      stock();
      expect(planner.finish(id)).not.toBeNull();
      planner.accept(quests.board()[0]);
      expect(quests.active().length).toBe(MOST_QUESTS);
    }
    expect(TestBed.inject(TotalsService).totals().helped).toBe(300);
    // Everybody goes through their list before the game makes anything up.
    const left = QUESTS.filter(
      (quest) => planner.isPossible(quest) && !quests.done().includes(quest.id),
    );
    expect(left).toEqual([]);
    expect(quests.done().length).toBeGreaterThan(190);
    expect(quests.active().every(({ id }) => id.includes('~'))).toBe(true);
  });

  it.each([1, 12, 200])('should never run out of quests at level %i', (level) => {
    reach(level, 2);
    quests.load({ done: QUESTS.map(({ id }) => id) });
    for (let count = 0; count < 100; count++) {
      while (!quests.isFull()) {
        planner.update();
        expect(quests.board().length).toBe(OFFERS);
        planner.accept(quests.board()[0]);
      }
      const { id } = quests.active()[count % MOST_QUESTS];
      quests.giveUp(id);
    }
    const sizes = PEOPLE.flatMap((person) =>
      [1, 2, 3, 4, 5].flatMap(() => makeUp(person, (quest) => planner.isPossible(quest)) ?? []),
    ).map(sizeOf);
    for (const size of [0, 1, 2]) expect(sizes).toContain(size);
  });

  it('should make up quests with words for everything they ask for', () => {
    reach(75, 1);
    quests.done.set(QUESTS.map(({ id }) => id));
    const seen = new Set<string>();
    const kinds = new Set<string>();
    for (let count = 0; count < 300; count++) {
      quests.board.set([]);
      planner.update();
      expect(quests.board().length).toBe(OFFERS);
      for (const id of quests.board()) {
        const quest = questOf(id);
        seen.add(id);
        expect(planner.isPossible(quest), id).toBe(true);
        const { ask, thanks } = endlessText(quest);
        quest.needs.forEach((need) => kinds.add(need.kind));
        // Each thing has a sentence of its own, after the reason.
        expect(ask, id).not.toMatch(/undefined|[{}*#]/);
        expect(ask.split(/[.?!] /).length, id).toBeGreaterThan(quest.needs.length);
        expect(thanks.length, id).toBeGreaterThan(10);
        expect(planner.offers().find((offer) => offer.quest.id === id)!.reward).toMatch(/\d|hour/);
      }
    }
    expect(seen.size).toBeGreaterThan(1_100);
    expect(kinds.size).toBeGreaterThan(15);
    planner.update();
    const [first] = quests.board();
    planner.accept(first);
    const saved = JSON.parse(JSON.stringify(quests.save()));
    quests.load(null);
    quests.load(saved);
    expect(quests.save()).toEqual(saved);
    expect(quests.active()[0].id).toBe(first);
    quests.load({ board: ['geese~9~xp~dig.3', 'geese~1~gold~dig.3', 'geese~1~xp~dig.1e9'] });
    expect(quests.board()).toEqual([]);
  });

  it('should only leave out the s for exactly one', () => {
    expect(countOf(1, 'folio')).toBe('1 folio');
    expect(countOf(1.001, 'footnote')).toBe('1 footnote'); // it shows as 1
    expect(countOf(0, 'glyph')).toBe('0 glyphs');
    expect(countOf(2, 'glyph')).toBe('2 glyphs');
  });

  it('should ask for the number that a made-up quest counts to', () => {
    const askOf = (needs: string) => endlessText(questOf(`geese~0~xp~${needs}`)).ask;
    expect(askOf('wisps.1')).toContain('catch a wisp, ');
    expect(askOf('wisps.4')).toContain('catch four wisps, ');
    expect(askOf('craft.1')).toContain('make a new piece of equipment');
    expect(askOf('craft.2')).toContain('make two new pieces of equipment');
    expect(askOf('sweep.3')).toContain('dig out three whole sites');
  });

  it('should have a title and words of its own for every reason that people have', () => {
    const titles = [...Object.values(ENDLESS_TITLES).flat(), ...QUESTS.map(({ title }) => title)];
    expect(new Set(titles).size).toBe(titles.length);
    for (const { id } of PEOPLE) {
      const asks = ENDLESS_TITLES[id].map(
        (_, reason) => endlessText(questOf(`${id}~${reason}~xp~dig.3`)).ask,
      );
      expect(asks.length).toBeGreaterThan(0);
      expect(new Set(asks).size).toBe(asks.length);
    }
  });

  it('should bring a wisp for a quest with the open door from a seal', () => {
    reach(45, 0);
    const wisps = TestBed.inject(WispService);
    TestBed.inject(DivinityService).gifts.set(['openDoor']);
    take('geese2');
    quests.count({ kind: 'work', skill: 'foraging', resource: 'plant27' }, 1e9);
    expect(wisps.waiting()).toBe(0);
    planner.finish('geese2');
    expect(wisps.waiting()).toBe(1);
  });

  it('should give something permanent for every ten quests', () => {
    reach(45, 0);
    const prestige = TestBed.inject(PrestigeService);
    const totals = TestBed.inject(TotalsService);
    const before = prestige.effects().gathering;
    totals.count('helped', GIFT_EVERY - 1);
    expect(quests.gifts()).toEqual([]);
    take('geese2');
    quests.count({ kind: 'work', skill: 'foraging', resource: 'plant27' }, 1e9);
    planner.finish('geese2');
    expect(quests.gifts()).toEqual([GIFTS[0]]);
    expect(game.log().join()).toContain('10 quests done. The valleys thank you with +3% materials');
    game.rewrite();
    expect(prestige.effects().gathering).toBeCloseTo(before * (1 + GIFTS[0].amount));
    // After the last gift they start again, and add up.
    totals.count('helped', GIFT_EVERY * GIFTS.length);
    expect(quests.gifts().length).toBe(GIFTS.length);
    expect(quests.gifts()[0].amount).toBeCloseTo(2 * GIFTS[0].amount);
    expect(quests.gifts()[1].amount).toBeCloseTo(GIFTS[1].amount);
    expect(quests.nextGift()).toBe(GIFTS[1]);
  });

  it('should count what the player does for every quest at once, from when they take it on', () => {
    reach(30, 1);
    quests.count({ kind: 'dig', ruin: 'house' });
    quests.load({ active: [], board: [] });
    take('geese1');
    take('well1');
    const done = () => quests.active().map(({ goals }) => goals.map((goal) => goal.done));
    expect(done()).toEqual([
      [0, 0],
      [0, 0, 0],
    ]);
    quests.count({ kind: 'dig', ruin: 'house' });
    quests.count({ kind: 'dig', ruin: 'mill' });
    quests.count({ kind: 'dig', ruin: 'mill' }, 9);
    expect(done()).toEqual([
      [0, 1],
      [0, 3, 0],
    ]);
  });

  it('should count better materials too, but not worse ones', () => {
    reach(30, 1);
    take('geese2');
    const { resource } = answer('geese2').goals[0];
    expect(resource).toBe('plant5');
    const gather = (id: 'plant4' | 'berry4' | 'berry5' | 'plant6' | 'cloth6') =>
      quests.count({ kind: 'work', skill: 'foraging', resource: id });
    gather('plant4');
    gather('berry4');
    gather('cloth6');
    expect(answer('geese2').goals[0].done).toBe(0);
    gather('plant6');
    expect(answer('geese2').goals[0].done).toBe(1);
    // The second material of the same tier takes a higher level, so it counts as well.
    gather('berry5');
    expect(answer('geese2').goals[0].done).toBe(2);
  });

  it('should count every gathering task from the wanted one up', () => {
    const gathering = game.tasks.filter(({ id }) => id.startsWith('gather.'));
    for (const wanted of gathering.filter(({ produces }) => /^(plant|log|ore)/.test(produces))) {
      for (const { skill, level, produces } of gathering) {
        const counts = skill === wanted.skill && level >= wanted.level;
        expect(isAtLeast(produces, wanted.produces), `${produces} for ${wanted.produces}`).toBe(
          counts,
        );
      }
    }
  });

  it('should take the goods once, and give the reward once', () => {
    reach(30, 1);
    take('geese1');
    const archaeology = TestBed.inject(ArchaeologyService);
    const leads = archaeology.leads();
    const { resource, amount } = answer('geese1').goals[0];
    expect(planner.finish('geese1')).toBeNull();
    quests.count({ kind: 'dig', ruin: 'house' }, 2);
    game.amounts.update((amounts) => ({ ...amounts, [resource!]: amount - 1 }));
    expect(planner.finish('geese1')).toBeNull();
    game.amounts.update((amounts) => ({ ...amounts, [resource!]: amount + 5 }));
    planner.update();
    expect(planner.ready()).toEqual(['geese1']);
    expect(game.log().join()).toContain('Quest ready: Wheezing geese.');
    expect(planner.finish('geese1')?.gained).toBe('+2 leads');
    expect(planner.finish('geese1')).toBeNull();
    expect(game.amounts()[resource!]).toBe(5);
    expect(archaeology.leads()).toBe(leads + 2);
  });

  it('should count research that the player has done already', () => {
    reach(30, 1);
    const need = questOf('geese9').needs.findIndex(({ kind }) => kind === 'learn');
    const goal = () => planner.goalsOf(questOf('geese9'))[need];
    expect(goal().amount).toBe(1);
    const greenThumb = game.research.find(({ id }) => id === 'greenThumb')!;
    for (let rank = 0; rank < 30; rank++) {
      stock();
      const cost = game.researchCost(greenThumb);
      if (cost && listAmounts(cost).every(({ id }) => !/1[0-9]|[6-9]$/.test(id))) {
        game.learn(greenThumb);
      }
    }
    // There is no next rank that a player at level 30 can get the materials for.
    const rank = game.ranks().greenThumb;
    expect(rank).toBeGreaterThan(1);
    expect(goal().amount).toBe(rank);
    expect(planner.isPossible(questOf('geese9'))).toBe(true);
    take('geese9');
    expect(planner.have(questOf('geese9').needs[need], answer('geese9').goals[need])).toBe(rank);
  });

  it('should add boons to the bonuses until the myth is rewritten, but less and less past the cap', () => {
    reach(45, 0);
    const prestige = TestBed.inject(PrestigeService);
    const before = prestige.effects().gathering;
    quests.addBoon('gathering', BOON_CAP);
    expect(prestige.effects().gathering).toBeCloseTo(before * (1 + BOON_CAP));
    let last = Infinity;
    for (let count = 0; count < 40; count++) {
      const gain = quests.boonGain('gathering', 0.12);
      expect(gain).toBeGreaterThan(0);
      expect(gain).toBeLessThan(Math.min(0.12, last));
      last = gain;
      quests.addBoon('gathering', quests.boonStep('gathering', 0.12));
    }
    expect(quests.boons().gathering).toBeCloseTo(5.2);
    expect(prestige.effects().gathering).toBeCloseTo(before * (1 + boonStrength('gathering', 5.2)));
    expect(prestige.effectSources().map(({ name }) => name)).toContain('Quests');
    // The board says what the player really gets, and not what it would have been.
    expect(planner.rewardFor(questOf('geese2')).text).toMatch(/^\+0\.\d% materials gathered/);
    quests.addBoon('itemCost', 0.05);
    expect(quests.effects().itemCost).toBeCloseTo(0.95);
    game.rewrite();
    expect(quests.boons()).toEqual({});
    expect(prestige.effects().gathering).toBeCloseTo(before);
  });

  it('should keep quests through a rewrite, with goals for the first materials again', () => {
    reach(45, 0);
    take('geese1');
    take('fence2');
    quests.count({ kind: 'dig', ruin: 'house' });
    const wood = answer('fence2').goals[0];
    const half = Math.ceil(wood.amount / 2);
    quests.count({ kind: 'work', skill: 'woodcutting', resource: wood.resource! }, half);
    game.rewrite();
    expect(planner.ready()).toEqual([]);
    planner.update();
    expect(answer('geese1').goals.map(({ done }) => done)).toEqual([0, 1]);
    expect(answer('geese1').goals[0].resource).toBe('plant1');
    const { amount, done, resource } = answer('fence2').goals[0];
    expect(resource).toBe('log1');
    expect(done / amount).toBeCloseTo(0.5, 0);
    expect(done).toBeLessThan(amount);
  });

  it('should let the player off trips when their familiars rest for a whole telling', () => {
    reach(45, 0);
    take('fence1');
    const isTrip = ({ needs }: { needs: Need[] }) => needs.some(({ kind }) => /^trip/.test(kind));
    game.rewrite();
    // As in the telling of the beekeeper.
    TestBed.inject(FamiliarService).resting.set(true);
    planner.update();
    expect(answer('fence1').goals[1]).toEqual({ amount: 0, done: 0 });
    expect(QUESTS.filter((quest) => planner.isPossible(quest)).some(isTrip)).toBe(false);
  });

  it('should keep what is done of the trips through a telling in which the familiars rest', () => {
    reach(45, 0);
    take('fence1');
    const index = 1;
    quests.active.update((active) =>
      active.map((each) => ({
        ...each,
        goals: each.goals.map((goal, at) => (at === index ? { ...goal, done: goal.amount } : goal)),
      })),
    );
    game.rewrite();
    const familiars = TestBed.inject(FamiliarService);
    familiars.resting.set(true);
    planner.update();
    // Also when the player closes the game in that telling.
    quests.load(JSON.parse(JSON.stringify(quests.save())));
    expect(answer('fence1').goals[index]).toEqual({ amount: 0, done: 1 });
    familiars.resting.set(false);
    quests.isStale.set(true);
    planner.update();
    const { amount, done } = answer('fence1').goals[index];
    expect(amount).toBeGreaterThan(0);
    expect(done).toBe(amount);
  });

  it('should leave small events out when the player has switched them off', () => {
    reach(60, 1);
    TestBed.inject(ViewState).moments.set('off');
    const possible = QUESTS.filter((quest) => planner.isPossible(quest));
    expect(possible.some(({ needs }) => needs.some(({ kind }) => kind === 'events'))).toBe(false);
  });

  it('should keep quests in a save, and leave out what is broken', () => {
    reach(60, 1);
    take('geese1');
    take('fence2');
    quests.count({ kind: 'dig', ruin: 'house' });
    quests.addBoon('xp', 0.01);
    const saved = JSON.parse(JSON.stringify(quests.save()));
    quests.load(null);
    expect(quests.active()).toEqual([]);
    quests.load(saved);
    expect(quests.save()).toEqual(saved);
    const broken = {
      active: [{ id: 'nobody1' }, null, { id: 'geese1', goals: 'x' }] as unknown as ActiveQuest[],
      board: ['geese1', 'nobody', 'well1', 'well1'],
      done: 'geese1' as unknown as string[],
      boons: { xp: -4, gathering: 99, nonsense: 1 } as Record<string, number>,
    };
    quests.load(broken);
    expect(quests.active().map(({ id }) => id)).toEqual(['geese1']);
    expect(quests.board()).toEqual(['well1']);
    expect(quests.boons()).toEqual({ gathering: 99 });
  });

  it('should turn the requests of an older save into quests', () => {
    reach(60, 1);
    const save = JSON.parse(game.backup());
    delete save.quests;
    save.requests = {
      open: [
        { id: 'wedding', done: [1, 1], goods: { cloth3: 50 } },
        { id: 'well', done: [3, 0], goods: { ore3: 50 } },
        { id: 'moon', done: [0, 2], goods: { tonic3: 5 } },
      ],
      secondsToNext: 300,
      recent: [],
    };
    expect(game.restore(JSON.stringify(save))).toBe(true);
    planner.update();
    expect(quests.active().map(({ id }) => questOf(id).title)).toEqual([
      'Saturday',
      'Pennies',
      'At the full moon',
    ]);
    const done = quests.active().map(({ goals }) => goals.map((goal) => goal.done));
    expect(done).toEqual([
      [0, 1, 1],
      [0, 3, 0],
      [0, 2, 0],
    ]);
    for (const { goals } of quests.active()) {
      for (const { amount } of goals) expect(amount).toBeGreaterThan(0);
    }
  });

  it('should show the board, and hand in a quest there', () => {
    reach(30, 1);
    quests.load({ board: ['geese1', 'well1', 'kiln1', 'fence1'] });
    const board = TestBed.createComponent(QuestBoard);
    const line = TestBed.createComponent(QuestLine);
    const page: HTMLElement = board.nativeElement;
    const update = () => {
      board.detectChanges();
      line.detectChanges();
    };
    const press = (text: string) => {
      const buttons = [...page.querySelectorAll('button')];
      buttons.find((each) => each.textContent?.includes(text))!.click();
      update();
    };
    update();
    expect(page.textContent).toContain(QUEST_TEXTS['geese1'].ask);
    press('Take it on');
    expect(quests.active().map(({ id }) => id)).toEqual(['geese1']);
    expect(line.nativeElement.textContent).toContain('Wheezing geese');
    quests.count({ kind: 'dig', ruin: 'house' }, 2);
    update();
    expect(line.nativeElement.textContent).toContain('Ready');
    press('Hand it in');
    expect(page.textContent).toContain(QUEST_TEXTS['geese1'].thanks);
    expect(quests.active()).toEqual([]);

    // Giving up takes two taps.
    press('Take it on');
    press('Give up');
    expect(quests.active().length).toBe(1);
    press('Give up, and lose progress');
    expect(quests.active()).toEqual([]);
  });

  describe('with the numbers that they ask for', () => {
    /** Makes the player's tasks give this many times as much. */
    function strengthen(times: number): void {
      const before = game.taskYield.bind(game);
      vi.spyOn(game, 'taskYield').mockImplementation((task) => before(task) * times);
    }

    it('should grow more slowly than what the player makes', () => {
      reach(14, 3);
      const { needs } = questOf('loom1');
      const amounts = () => planner.questGoals(needs).map(({ amount }) => amount);
      const before = amounts();
      const full = planner.goalsOf({ needs }).map(({ amount }) => amount);
      strengthen(8);
      const after = amounts();
      const fullAfter = planner.goalsOf({ needs }).map(({ amount }) => amount);
      after.forEach((amount, index) => {
        expect(amount).toBeGreaterThan(before[index]);
        expect(amount / before[index]).toBeLessThan((fullAfter[index] / full[index]) * 0.75);
      });
      expect(Math.max(...after)).toBeLessThan(150);
    });

    it('should never ask for more work than fits in an empty store', () => {
      reach(60, 1);
      strengthen(1e6);
      const needs: Need[] = [
        { kind: 'work', skill: 'foraging', family: 'plants', minutes: 8 },
        { kind: 'work', skill: 'processing', family: 'metals', minutes: 12 },
      ];
      for (const { amount, resource } of [
        ...planner.goalsOf({ needs }),
        ...planner.questGoals(needs),
      ]) {
        expect(amount).toBeGreaterThan(0.5 * game.caps()[resource!]);
        expect(amount).toBeLessThanOrEqual(game.caps()[resource!]);
      }
    });

    it('should make work from an older save fit in its store', () => {
      reach(60, 1);
      const needs: Need[] = [
        { kind: 'work', skill: 'foraging', family: 'plants', minutes: 8 },
        { kind: 'give', family: 'wood', form: 'raw', minutes: 8 },
      ];
      const goals = planner.goalsOf({ needs });
      expect(planner.fitWork(needs, goals)).toBeNull();
      const space = game.caps()[goals[0].resource!];
      const [work, goods] = planner.fitWork(needs, [
        { ...goals[0], amount: 30 * space, done: 5 },
        goals[1],
      ])!;
      expect(work.amount).toBeLessThanOrEqual(space);
      expect(work.done).toBe(5);
      expect(goods).toBe(goals[1]);
      // Whoever has made more than that by now is done.
      const [done] = planner.fitWork(needs.slice(0, 1), [
        { ...goals[0], amount: 30 * space, done: 2 * space },
      ])!;
      expect(done.done).toBe(done.amount);

      const guilds = TestBed.inject(GuildService);
      const guildPlanner = TestBed.inject(GuildPlanner);
      guilds.join('farmers');
      guildPlanner.update();
      const index = guilds.needs().findIndex(({ kind }) => kind === 'work');
      const active = guilds.active()!;
      expect(index).toBeGreaterThanOrEqual(0);
      guilds.active.set({
        ...active,
        goals: active.goals.map((goal) => ({ ...goal, amount: goal.amount * 1e6 })),
      });
      guildPlanner.update();
      const { amount, resource } = guilds.active()!.goals[index];
      expect(amount).toBeLessThanOrEqual(game.caps()[resource!]);
    });

    it('should ask for older materials after the first ones', () => {
      reach(60, 1);
      const tiers = (id: string) =>
        planner
          .questGoals(questOf(id).needs)
          .flatMap(({ resource }) => (resource ? [Number(/\d+$/.exec(resource)![0])] : []));
      const [first, second, third] = tiers('harvest9');
      expect(second).toBe(first - 1);
      expect(third).toBe(first - 2);
      // There is nothing below the first tier.
      reach(1, 1);
      expect(tiers('fence10')).toEqual([1, 1]);
    });

    it('should give more for a longer quest, and leave the festivals as they were', () => {
      reach(45, 1);
      const idea = (minutes: number) => ({
        title: '',
        reward: 'boon.gathering' as const,
        needs: [{ kind: 'work', skill: 'foraging', family: 'plants', minutes } as Need],
      });
      expect(planner.rewardFor(idea(10)).text).toMatch(/^\+4% /);
      expect(planner.rewardFor(idea(20)).text).toMatch(/^\+7% /);
      expect(planner.rewardFor(idea(40)).text).toMatch(/^\+12% .*; \+.* Foraging XP$/);
      expect(planner.festivalRewardFor(idea(40)).text).toMatch(/^\+8% [^;]*$/);
    });
  });

  describe('in a chain', () => {
    let chains: QuestChainService;

    beforeEach(() => {
      chains = TestBed.inject(QuestChainService);
    });

    /** Does everything that a quest asks for at once, and hands it in. */
    function hurry(id: string) {
      planner.accept(id);
      quests.active.update((active) =>
        active.map((each) =>
          each.id === id
            ? { ...each, goals: each.goals.map((goal) => ({ ...goal, amount: 0 })) }
            : each,
        ),
      );
      const done = planner.finish(id);
      expect(done, id).not.toBeNull();
      return done!;
    }
    const begin = (id: string) =>
      chains.load({ going: [{ id, parts: 0, isDue: true, waited: 0 }] });
    const offered = () => planner.chainOffers().map(({ quest }) => quest.id);

    it('should have words for each of the five to ten quests, and an ending', () => {
      expect(new Set(CHAINS.map(({ form }) => form)).size).toBe(3);
      expect(Object.keys(CHAIN_TEXTS).sort()).toEqual(CHAINS.map(({ id }) => id).sort());
      const others = [...Object.values(ENDLESS_TITLES).flat(), ...QUESTS.map(({ title }) => title)];
      const titles = [...others, ...CHAIN_QUESTS.map(({ title }) => title)];
      expect(new Set(titles).size).toBe(titles.length);
      for (const { id, person, quests: parts, form } of CHAINS) {
        expect(PEOPLE.some((each) => each.id === person)).toBe(true);
        expect(parts.length, id).toBeGreaterThanOrEqual(5);
        expect(parts.length, id).toBeLessThanOrEqual(10);
        expect(CHAIN_TEXTS[id].quests.length, id).toBe(parts.length);
        expect(CHAIN_TEXTS[id].ending.length, id).toBeGreaterThan(1);
        if (form !== 'steady') continue;
        // The next one has to be there every time, so nothing in it can be out of reach for a while.
        const always = 'give work train mana dig sweep wisps buy drink'.split(' ');
        for (const { needs } of parts) {
          for (const { kind } of needs) expect(always, id).toContain(kind);
        }
      }
    });

    it('should only ask for what the player can do', () => {
      reach(45, 1);
      const start = game.backup();
      for (const { id, needs } of CHAIN_QUESTS) {
        game.restore(start);
        expect(planner.isPossible(questOf(id)), id).toBe(true);
        take(id);
        needs.forEach((need, index) => {
          const isDone = () =>
            planner.have(need, answer(id).goals[index]) >= answer(id).goals[index].amount;
          doIt(need, isDone);
          expect(isDone(), `${id}: ${JSON.stringify(need)}`).toBe(true);
        });
        stock();
        expect(planner.finish(id)?.gained, id).toMatch(/\d|hour/);
      }
    }, 60_000);

    it('should always have the next quest of a steady chain ready, up to the ending', () => {
      reach(45, 1);
      begin('bread');
      const { quests: parts } = CHAINS.find(({ id }) => id === 'bread')!;
      const before = TestBed.inject(PrestigeService).effects().alchemy;
      parts.forEach((_, index) => {
        const id = questIn('bread', index);
        expect(offered()).toContain(id);
        // The first one can go away, and the others can't.
        if (index > 0) planner.postpone(CHAINS.find((each) => each.id === 'bread')!);
        expect(offered()).toContain(id);
        const { ending } = hurry(id);
        if (index < parts.length - 1) return expect(ending).toBeUndefined();
        expect(ending?.chain.id).toBe('bread');
        expect(ending?.gained).toMatch(/^\+\d.*permanently$/);
      });
      expect(chains.told()).toEqual(['bread']);
      expect(chains.going().some(({ id }) => id === 'bread')).toBe(false);
      expect(quests.done()).toEqual([]);
      expect(TestBed.inject(PrestigeService).effects().alchemy).toBeCloseTo(before * 1.04);
      // The memento stays through a rewrite, and comes only once.
      game.rewrite();
      expect(chains.effects().gathering).toBeCloseTo(1.04);
      const again = planner.chainRewardFor(CHAINS.find(({ id }) => id === 'bread')!);
      expect(again.text).not.toContain('permanently');
    });

    it('should bring the next quest of a wandering chain after some others', () => {
      reach(45, 1);
      begin('pause');
      const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
      hurry(questIn('pause', 0));
      expect(offered()).toEqual([]);
      expect(chains.quiet().map(({ chain, parts }) => [chain.id, parts])).toEqual([['pause', 1]]);
      // The chance is 20%, then 35%, then 50%, then 65%.
      for (let count = 0; count < 3; count++) {
        hurry(quests.board()[0]);
        expect(offered()).toEqual([]);
      }
      hurry(quests.board()[0]);
      expect(offered()).toEqual([questIn('pause', 1)]);
      expect(game.log().join()).toContain('The story goes on: The clock that waits.');
      planner.postpone(CHAINS.find(({ id }) => id === 'pause')!);
      expect(offered()).toEqual([]);
      expect(chains.quiet().length).toBe(1);
      random.mockRestore();
    });

    it('should begin a chain now and then, one of each kind at most', () => {
      reach(60, 1);
      const begun: number[] = [];
      for (let count = 1; count <= 120; count++) {
        const before = chains.going().length;
        hurry(quests.board()[0]);
        if (chains.going().length > before) begun.push(count);
        expect(quests.board().length).toBe(OFFERS);
      }
      expect(begun.length).toBe(2);
      expect(begun[0]).toBeGreaterThanOrEqual(5);
      const forms = chains.going().map(({ id }) => CHAINS.find((each) => each.id === id)!.form);
      expect([...forms].sort()).toEqual(['steady', 'wandering']);
    });

    it('should bring the quests of a studied chain at their share of the research', () => {
      reach(60, 1);
      const journal = TestBed.inject(JournalService);
      const chain = CHAINS.find(({ form }) => form === 'studied')!;
      const percents = chain.percents!;
      expect(percents).toHaveLength(chain.quests.length);
      expect([...percents].sort((a, b) => a - b)).toEqual(percents);
      /** Learns this much of all the research, the same in every subject. */
      const study = (percent: number) => {
        const rank = Math.ceil((27 * percent) / 100);
        const ranks = Object.fromEntries(game.research.map(({ id }) => [id, rank]));
        journal.note(ranks as never);
      };
      journal.load(null);
      expect(offered()).toEqual([]);
      expect(chains.quiet()).toEqual([]);
      chain.quests.forEach((_, index) => {
        const id = questIn(chain.id, index);
        if (index > 0) {
          expect(offered(), id).toEqual([]);
          expect(chains.quiet().map(({ percent }) => percent)).toEqual([percents[index]]);
        }
        study(percents[index]);
        planner.update();
        expect(offered(), id).toEqual([id]);
        expect(game.log().join()).toContain(chain.title);
        planner.postpone(chain);
        expect(offered(), id).toEqual([id]);
        const saved = JSON.parse(JSON.stringify(quests.save()));
        quests.load(saved);
        expect(offered(), id).toEqual([id]);
        hurry(id);
      });
      expect(chains.told()).toEqual([chain.id]);
      // It never comes again, not even in the next telling.
      game.rewrite();
      expect(TestBed.inject(PrestigeService).rewrites()).toBe(2);
      expect(offered()).toEqual([]);
    });

    it('should never ask for research in a studied chain, because there may be none left', () => {
      const studied = CHAINS.filter(({ form }) => form === 'studied');
      const kinds = studied.flatMap(({ quests: all }) => all.flatMap(({ needs }) => needs));
      expect(kinds.some(({ kind }) => ['research', 'learn'].includes(kind))).toBe(false);
    });

    it('should give a quest back after giving up, and keep the place in a save', () => {
      reach(45, 1);
      chains.load({ going: [{ id: 'lamp', parts: 3, isDue: true, waited: 0 }], told: ['bread'] });
      const id = questIn('lamp', 3);
      planner.accept(id);
      expect(offered()).toEqual([]);
      const saved = JSON.parse(JSON.stringify(quests.save()));
      quests.load(null);
      expect(chains.going()).toEqual([]);
      quests.load(saved);
      expect(quests.save()).toEqual(saved);
      expect(quests.active()[0].id).toBe(id);
      planner.giveUp(id);
      expect(offered()).toEqual([id]);
      quests.load({
        chains: { going: [{ id: 'lamp', parts: 99 }, null, { id: 'x' }], told: 'lamp' } as never,
      });
      expect(chains.going()).toEqual([]);
      expect(chains.told()).toEqual([]);
    });

    it('should show the story on the board, and its ending', () => {
      reach(45, 1);
      chains.load({ going: [{ id: 'bread', parts: 4, isDue: true, waited: 0 }] });
      const board = TestBed.createComponent(QuestBoard);
      const page: HTMLElement = board.nativeElement;
      board.detectChanges();
      expect(page.textContent).toContain('The flat loaves, part 5 of 5');
      expect(page.textContent).toContain('At the end of the story');
      planner.accept(questIn('bread', 4));
      quests.active.update((active) =>
        active.map((each) => ({
          ...each,
          goals: each.goals.map((goal) => ({ ...goal, amount: 0 })),
        })),
      );
      board.detectChanges();
      const buttons = [...page.querySelectorAll('button')];
      buttons.find((each) => each.textContent?.includes('Hand it in'))!.click();
      board.detectChanges();
      for (const paragraph of CHAIN_TEXTS['bread'].ending) {
        expect(page.textContent).toContain(paragraph);
      }
      expect(page.textContent).toContain('Stories you’ve finished (1 of 7)');
    });
  });

  // The guilds ask for the same kinds of things, so their tests are here, with what plays those.
  describe('of a guild', () => {
    let guilds: GuildService;
    let guildPlanner: GuildPlanner;

    beforeEach(() => {
      guilds = TestBed.inject(GuildService);
      guildPlanner = TestBed.inject(GuildPlanner);
    });

    /** Does everything that the part asks for, and hands it in. */
    function finishPart(): string {
      const { title } = guilds.currentPart()!;
      guilds.needs().forEach((need, index) => {
        const isDone = () =>
          planner.have(need, guilds.active()!.goals[index]) >= guilds.active()!.goals[index].amount;
        doIt(need, isDone);
        expect(isDone(), `${title}: ${JSON.stringify(need)}`).toBe(true);
      });
      stock();
      const done = guildPlanner.finish();
      expect(done?.part.title).toBe(title);
      return done!.gained;
    }

    // Any guild in any telling, the first one too.
    it.each([0, 1, 2, 3, 4, 5, 6, 7])(
      'should let the player finish any line with %i open seals',
      (seals) => {
        const { opens } = PACES[seals];
        for (const { id, parts } of GUILDS) {
          game.reset();
          reach(6, seals);
          expect(guildPlanner.canJoin(), id).toBe(true);
          guildPlanner.join(id);
          for (const part of parts) {
            const least = opens[guilds.part() - 1] ?? 0;
            if (guildPlanner.totalLevel() < least) {
              expect(guilds.active(), part.title).toBeNull();
              const save = JSON.parse(game.backup());
              reach(Math.ceil(least / SKILLS.length), seals);
              expect(JSON.parse(game.backup()).guilds).toEqual(save.guilds);
              guildPlanner.update();
            }
            expect(guilds.currentPart()).toBe(part);
            expect(guilds.active(), `${id}: ${part.title}`).not.toBeNull();
            expect(finishPart()).toContain('permanently');
          }
          expect(guilds.isLineDone()).toBe(true);
          expect(guilds.lines()[id]).toBe(1);
          vi.advanceTimersByTime(200);
          expect(TestBed.inject(TitleService).earned()).toContain(`guild.${id}`);
        }
      },
      60_000,
    );

    it('should have something else to do for whoever can’t go on trips or perform rituals', () => {
      reach(41, 0);
      TestBed.inject(FamiliarService).resting.set(true);
      TestBed.inject(ViewState).moments.set('off');
      vi.spyOn(TestBed.inject(PrestigeService), 'hasRituals').mockReturnValue(false);
      for (const id of ['rangers', 'mages'] as const) {
        guilds.startTelling();
        guildPlanner.join(id);
        for (let part = 0; part < PARTS; part++) {
          const kinds = guilds.needs().map(({ kind }) => kind);
          expect(kinds.length, `${id} ${part}`).toBeGreaterThan(1);
          for (const kind of ['trips', 'events', 'ritual']) expect(kinds).not.toContain(kind);
          finishPart();
        }
      }
    });

    it('should allow one guild in a telling, and any of them after a rewrite', () => {
      reach(45, 0);
      guildPlanner.join('mages');
      guildPlanner.join('farmers');
      expect(guilds.guild()).toBe('mages');
      finishPart();
      const sources = TestBed.inject(PrestigeService).effectSources();
      const { effects } = sources.find(({ name }) => name === 'Guilds')!;
      expect(effects.refining).toBeCloseTo(1.02);
      // Half of a part is lost, and so is the place in the line, but no bonus.
      game.rewrite();
      expect(guilds.guild()).toBeNull();
      expect(guilds.part()).toBe(0);
      expect(guilds.ranks().mages).toEqual([1, 0, 0, 0, 0, 0]);
      for (const { id } of GUILDS) {
        guilds.startTelling();
        expect(guildPlanner.canJoin()).toBe(true);
        guildPlanner.join(id);
        expect(guilds.guild()).toBe(id);
      }
    });

    it('should add the bonus of a part up three times, and no more', () => {
      reach(45, 0);
      for (const turn of [1, 2, 3, 4]) {
        const times = Math.min(turn, MOST_PART_RANKS);
        guilds.startTelling();
        guildPlanner.join('farmers');
        const gained = finishPart();
        expect(gained.includes('permanently')).toBe(turn <= MOST_PART_RANKS);
        expect(guilds.ranks().farmers[0]).toBe(times);
        expect(guilds.effects().gathering).toBeCloseTo(1 + 0.02 * times);
      }
      expect(guildPlanner.rewardText('farmers', 0)).toContain('3 times already');
    });

    it('should keep the guild in a save, and leave out what is broken', () => {
      reach(45, 0);
      guildPlanner.join('scholars');
      quests.count({ kind: 'dig', ruin: 'house' });
      finishPart();
      guilds.count({ kind: 'dig', ruin: 'house' });
      const saved = JSON.parse(JSON.stringify(guilds.save()));
      expect(saved.active.goals.some(({ done }: { done: number }) => done === 1)).toBe(true);
      guilds.load(null);
      expect(guilds.guild()).toBeNull();
      guilds.load(saved);
      expect(guilds.save()).toEqual(saved);
      guilds.load({
        guild: 'bakers',
        part: 99,
        active: 'x',
        ranks: { farmers: [9, -1, 'x'] },
        lines: 4,
      } as never);
      expect(guilds.guild()).toBeNull();
      expect(guilds.part()).toBe(0);
      expect(guilds.ranks().farmers).toEqual([MOST_PART_RANKS, 0, 0, 0, 0, 0]);
      expect(guilds.lines().farmers).toBe(0);
    });

    it('should have words for every part, and show the way through a line', () => {
      for (const { id, parts } of GUILDS) {
        expect(parts.length).toBe(PARTS);
        expect(GUILD_TEXTS[id].parts.length).toBe(PARTS);
      }
      reach(45, 0);
      const hall = TestBed.createComponent(GuildHall);
      const page: HTMLElement = hall.nativeElement;
      const press = (text: string) => {
        const buttons = [...page.querySelectorAll('button')];
        buttons.find((each) => each.textContent?.includes(text))!.click();
        hall.detectChanges();
      };
      hall.detectChanges();
      expect(page.querySelectorAll('article').length).toBe(GUILDS.length);
      // Joining takes two taps.
      press('Join');
      expect(guilds.guild()).toBeNull();
      press('Join until you rewrite');
      expect(guilds.guild()).toBe('farmers');
      const [{ ask, thanks }] = GUILD_TEXTS.farmers.parts;
      expect(page.textContent).toContain(ask);
      guilds.active.update((active) => ({
        ...active!,
        goals: active!.goals.map((goal) => ({ ...goal, done: goal.amount })),
      }));
      hall.detectChanges();
      press('Hand it in');
      expect(page.textContent).toContain(thanks);
      expect(page.textContent).toContain('+2% materials gathered, permanently');
    });
  });
});

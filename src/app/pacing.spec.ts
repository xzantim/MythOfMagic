import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Amounts, ResourceId, TASKS, Task, UPGRADES, listAmounts } from './game.data';
import { GameService } from './game.service';
import { BookService } from './book.service';
import { ArchaeologyService } from './archaeology.service';
import { FamiliarService } from './familiar.service';
import { FAMILIARS } from './familiars.data';
import { SEAT_IDS, SeatId } from './divinity.data';
import { DivinityService } from './divinity.service';
import { DreamFighter } from './dream-fighter.service';
import { DreamService } from './dream.service';
import { DEEDS } from './deeds.data';
import { TitleService } from './title.service';
import { TITLES } from './titles.data';
import { Dream, DreamAid, FAIR_RATIO, FIRST_DREAM, HARD_RATIO } from './dreams.data';
import { EggService } from './egg.service';
import { FestivalPlanner } from './festival-planner.service';
import { FESTIVALS } from './festivals.data';
import { FestivalService } from './festival.service';
import { CHALLENGE_LEVEL, CHALLENGES, MAX_CHALLENGE_RANK } from './challenges.data';
import { ChallengeService } from './challenge.service';
import { CROSSES, WIDEST } from './garden.data';
import { GardenService } from './garden.service';
import { GuildService } from './guild.service';
import { ListeningPlanner } from './listening-planner.service';
import { ListeningService } from './listening.service';
import { ListeningSite } from './listening-site.service';
import { MAKER_LEVEL } from './makers.data';
import { ReadinessService } from './readiness.service';
import { RITUAL_PAIRS } from './rituals.data';
import { SECRETS } from './secrets.data';
import { SecretService } from './secret.service';
import { TELLING_LEVEL, TELLINGS } from './tellings.data';
import { DECORATIONS } from './valley.data';
import { Need } from './quests.data';
import type { Goal } from './quest.service';
import { DEVICES } from './archaeology.data';
import { scoreOf } from './divinity.data';
import { GuildPlanner } from './guild-planner.service';
import { ALL_GUILDS_STORY_ID, GUILDS } from './guilds.data';
import { UNLOCKS } from './index.data';
import { InterludeService } from './interlude.service';
import { INTERLUDES } from './interludes.data';
import { JournalService } from './journal.service';
import { LoreService } from './lore.service';
import { PerkService } from './perk.service';
import { PERKS } from './perks.data';
import { PATHS } from './paths.data';
import { SCHOOLS } from './studies.data';
import { VoidCaller } from './void-caller.service';
import { BOOSTS } from './prestige.data';
import { PotionService } from './potion.service';
import { POTIONS } from './potions.data';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import { QuestService } from './quest.service';
import { RITUALS } from './rituals.data';
import { STORES } from './storage.data';
import { CHAPTERS } from './story.data';
import { StoryService } from './story.service';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { isStrongEnough, SEALS } from './prestige.data';
import { WayfaringService } from './wayfaring.service';
import { PLACES } from './wayfaring.data';
import { SpellCaster } from './spell-caster.service';
import { SpellService } from './spell.service';
import { SPELLS } from './spells.data';
import { GIFT_SEALS, GIFTS, WAKING_COST } from './waking.data';
import { WakingService } from './waking.service';
import { WispService } from './wisp.service';
import { WorksService } from './works.service';

/**
 * How long a book takes. A simple player goes through the real game, with the clock sped up. It takes a
 * minute or so, and its numbers are for reading, so it only runs on request:
 *
 *   PACING=half npx ng test --watch=false --include src/app/pacing.spec.ts
 *
 * PACING_BOOKS says how many books to play, and PACING_SEATS which seats their gods take, such as
 * "hearth,shadow". Each book ends with its Waking, and then the player passes it on.
 *
 * With PACING_COLLECT=1 the player goes after everything that the best ending needs: research, the guilds,
 * the Temple, bad dreams, challenges, trips and the rest. After the last Waking they go on until they have it.
 *
 * Use it to compare two versions of the game. A real player does other things, and some of them better.
 */
declare const process: {
  env: Record<string, string | undefined>;
  stderr: { write(text: string): void };
};
const WHO = process.env['PACING'];
/** Stop here, and say how far it got. */
const LIMIT_MS = Number(process.env['PACING_MS'] ?? 55_000);
const BOOKS = Number(process.env['PACING_BOOKS'] ?? 1);
/** Somebody who loves digging: this many times as many digs. */
const DIGS = Number(process.env['PACING_DIGS'] ?? 1);
const COLLECTS = process.env['PACING_COLLECT'] === '1';
/** How long somebody who collects stays in a book after its Waking to finish things, in hours. */
const LINGER = Number(process.env['PACING_LINGER'] ?? 2);
/** How many guilds they want to finish with in each book. */
const GUILD_GOAL = 3;
const SEATS = (process.env['PACING_SEATS'] ?? 'hearth,shadow,names').split(',') as SeatId[];

interface Player {
  /** How long they play, and how long they're gone after that, in seconds. */
  session: number;
  gone: number;
  /** They look at the game once in this many seconds. */
  looks: number;
}
const HOUR = 3_600;
const PLAYERS: Record<string, Player> = {
  /** Never leaves, and hardly ever looks away. */
  perfect: { session: Infinity, gone: 0, looks: 30 },
  /** Never leaves either, but is slow to react. */
  slow: { session: Infinity, gone: 0, looks: 600 },
  /** An hour twice a day, and slow to react. */
  half: { session: HOUR, gone: 11 * HOUR, looks: 600 },
  /** The same hours, but they look twice as often. */
  steady: { session: HOUR, gone: 11 * HOUR, looks: 300 },
  /** An evening a day. */
  evening: { session: 2 * HOUR, gone: 22 * HOUR, looks: 600 },
};
const STEP = 15;
const AIDS: DreamAid[] = ['potion', 'word', 'familiar'];

describe.skipIf(!WHO)('Pacing', () => {
  const random = Math.random;
  afterEach(() => {
    Math.random = random;
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it(
    'plays through the books',
    () => {
      localStorage.clear();
      vi.useFakeTimers({ now: MORNING, toFake: ['Date', 'setInterval', 'setTimeout'] });
      let seed = Number(process.env['PACING_SEED'] ?? 1);
      // Not a spy, because those remember every call, and a long game has hundreds of millions.
      Math.random = () => {
        seed = (seed + 0x6d2b79f5) >>> 0;
        let mixed = Math.imul(seed ^ (seed >>> 15), seed | 1);
        mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
        return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
      };
      const report = play(PLAYERS[WHO!]);
      process.stderr.write(`\n${report.map((line) => `# ${line}`).join('\n')}\n`);
      expect(report.length).toBeGreaterThan(1);
      expect(report.filter((line) => line.startsWith('WRONG'))).toEqual([]);
    },
    LIMIT_MS * 3,
  );
});

function play({ session, gone, looks }: Player): string[] {
  const game = TestBed.inject(GameService);
  const prestige = TestBed.inject(PrestigeService);
  const story = TestBed.inject(StoryService);
  const waking = TestBed.inject(WakingService);
  const archaeology = TestBed.inject(ArchaeologyService);
  const wayfaring = TestBed.inject(WayfaringService);
  const caster = TestBed.inject(SpellCaster);
  const spells = TestBed.inject(SpellService);
  const quests = TestBed.inject(QuestService);
  const planner = TestBed.inject(QuestPlanner);
  const potions = TestBed.inject(PotionService);
  const guilds = TestBed.inject(GuildPlanner);
  const perks = TestBed.inject(PerkService);
  const familiars = TestBed.inject(FamiliarService);
  const caller = TestBed.inject(VoidCaller);
  const works = TestBed.inject(WorksService);
  const interludes = TestBed.inject(InterludeService);
  const journal = TestBed.inject(JournalService);
  const divinity = TestBed.inject(DivinityService);
  const dreams = TestBed.inject(DreamService);
  const lore = TestBed.inject(LoreService);
  const inside = game as unknown as { tick(): void; setActive(id: null): void };
  const wisps = TestBed.inject(WispService);
  const fighter = TestBed.inject(DreamFighter);
  const readiness = TestBed.inject(ReadinessService);
  const eggs = TestBed.inject(EggService);
  const festivals = TestBed.inject(FestivalService);
  const festival = TestBed.inject(FestivalPlanner);
  const challenges = TestBed.inject(ChallengeService);
  const garden = TestBed.inject(GardenService);
  const guild = TestBed.inject(GuildService);
  const temple = TestBed.inject(ListeningService);
  const templePlan = TestBed.inject(ListeningPlanner);
  const site = TestBed.inject(ListeningSite);
  const secrets = TestBed.inject(SecretService);
  /** What the perks that are free in telling 3 have done. */
  const count = {
    carts: vi.spyOn(works, 'sendCart'),
    cartWisps: vi.spyOn(wisps, 'call'),
    swaps: vi.spyOn(game, 'swap'),
  };
  const started = performance.now();

  let now = Date.now();
  let screen = 0;
  let days = 0;
  let sinceLook = Infinity;
  let sinceBreak = 0;
  let full = 0;
  const lines = [`player: ${WHO}`];
  /** The longest time at the screen without each kind of news. */
  const news = { level: 0, material: 0, turn: 0 };
  const since = { level: 0, material: 0, turn: 0 };
  let seen = { level: 0, material: 0, turn: 0 };
  let telling = { screen: 0, start: now };
  let book = { number: 1, screen: 0, days: 0 };
  /** What can never happen, whatever the player does. */
  const wrong = new Set<string>();
  let written = 0;
  /** When each thing that the next seal needs was ready, in hours of this telling. */
  let ready: Record<string, string> = {};
  let climb: number[] = [];
  /** Every turning point of this telling: chapters, circles, gifts and seals, with the hour. */
  let turns: string[] = [];
  /** Every choice of this telling: perks learned and the path splitting, with the hour and the lowest level. */
  let choices: string[] = [];
  /** When each scene and journal page of this telling turned up, and the chapter that it came after. */
  let pages: string[] = [];
  const known = new Set<string>();
  const chose = (what: string) =>
    choices.push(
      `${what} ${(screen / HOUR - telling.screen).toFixed(1)} (level ${game.lowestLevel()})`,
    );

  /** What a player wants most from an enchantment. */
  const worth = (bonus: string) => ['taskSpeed', 'xp'].indexOf(bonus);
  const producer = new Map<ResourceId, Task>(TASKS.map((task) => [task.produces, task]));
  const level = (task: Task) => game.levels()[task.skill].level;

  const times = (goods: Amounts, factor: number): Amounts =>
    Object.fromEntries(listAmounts(goods).map(({ id, amount }) => [id, amount * factor]));
  /** Enough loops to be busy for a while, so that nobody changes tasks all the time. */
  const batch = (task: Task) =>
    Math.max(3, Math.ceil(Math.max(300, 1.5 * looks) / game.loopSeconds(task)));
  const canDo = (task: Task, loops: number) =>
    listAmounts(task.cost ?? {}).every(
      ({ id, amount }) => game.amounts()[id] >= Math.min(amount * loops, game.caps()[id] * 0.8),
    );
  const isGoing = (task: Task) => game.activeTaskId() === task.id && game.canStart(task);
  /** Starts what brings some goods closer, or returns false if nothing does. */
  const pursue = (goods: Amounts, depth = 0, tried = new Set<string>()): boolean => {
    for (const { id, amount } of listAmounts(goods)) {
      // What led nowhere a moment ago still does. Without this, a few stores that need each other take for ever.
      if (tried.has(id)) continue;
      // Something that needs more than fits asks for a bigger store first.
      const group = game.resources.find((each) => each.id === id)?.group;
      const store = STORES.find((each) => each.id === group);
      if (store && depth < 5 && amount > game.caps()[id]) {
        game.expand(store, false);
        if (!tried.has(store.id)) {
          tried.add(store.id);
          if (pursue(game.storeCost(store), depth + 1, tried)) return true;
        }
      }
      if (id === 'mana' || game.amounts()[id] >= Math.min(amount, game.caps()[id] * 0.8)) continue;
      const task = producer.get(id);
      if (!task || !game.isUnlocked(task)) continue;
      const loops = Math.min(
        batch(task),
        Math.ceil(
          (amount - game.amounts()[id]) / (game.taskYield(task) * game.successChance(task)),
        ),
      );
      if (isGoing(task) || canDo(task, loops)) return begin(task);
      tried.add(id);
      if (depth < 5 && pursue(times(task.cost ?? {}, loops), depth + 1, tried)) return true;
    }
    return false;
  };
  /** Lines up a batch, and something to gather once the materials run out. */
  const begin = (task: Task): boolean => {
    if (game.activeTaskId() === task.id) return true;
    const raw = task.cost && listAmounts(task.cost).map(({ id }) => producer.get(id)!);
    const gather = raw?.find((each) => each && !each.cost && game.isUnlocked(each));
    inside.setActive(null);
    game.queue.set([
      { taskId: task.id, loops: gather ? batch(task) * 2 : null },
      ...(gather ? [{ taskId: gather.id, loops: null }] : []),
    ]);
    game.startQueue();
    return game.activeTaskId() === task.id;
  };
  /** The best work in a skill, for the family that the player has the least of. */
  const trainIn = (skill: string): boolean => {
    const open = TASKS.filter((task) => task.skill === skill && game.isUnlocked(task))
      .sort((a, b) => b.level - a.level || game.amounts()[a.produces] - game.amounts()[b.produces])
      .slice(0, 6);
    const room = open.filter((task) => !game.isFull(task.produces));
    const list = room.length > 0 ? room : open;
    const going = list.find(isGoing);
    if (going) return true;
    const ready = list.find((task) => canDo(task, batch(task)));
    if (ready) return begin(ready);
    return list.some((task) => pursue(times(task.cost ?? {}, batch(task))));
  };
  const SKILL_FOR: Record<string, string> = {
    processed: 'processing',
    refined: 'refining',
    brewed: 'alchemy',
    carved: 'runecrafting',
  };
  const train = (): boolean => {
    // The seal needs a chapter as well, so nobody lets its goal wait.
    const goal = story.next()?.goal.total;
    const isBehind = story.finished() < (prestige.nextSeal()?.chapter ?? CHAPTERS.length);
    if (isBehind && goal && SKILL_FOR[goal] && Math.random() < 0.3 && trainIn(SKILL_FOR[goal]))
      return true;
    return [...game.skills]
      .sort((a, b) => game.levels()[a.id].level - game.levels()[b.id].level)
      .some(({ id }) => trainIn(id));
  };
  /** Whether something costs only this share of what the player has. */
  const isCheap = (cost: Amounts, share: number) =>
    listAmounts(cost).every(({ id, amount }) => amount <= game.amounts()[id] * share);

  /** Makes what the next research, enchantments and items need, when that isn't much work. */
  const prepare = (): boolean => {
    const goal = story.next()?.goal.total;
    /** Whether everything for it can be made, and soon enough. */
    const isNear = (cost: Amounts, seconds: number) =>
      listAmounts(cost).every(({ id, amount }) => {
        if (game.amounts()[id] >= amount) return true;
        if (id === 'mana') return amount <= game.amounts().mana * 2;
        const task = producer.get(id);
        if (!task || !game.isUnlocked(task) || amount > game.caps()[id]) return false;
        const loops = (amount - game.amounts()[id]) / game.taskYield(task);
        return loops * game.loopSeconds(task) < seconds;
      });
    if (goal === 'crafted' || Math.random() < 0.2) {
      const costs = game.items
        .filter((each) => !game.isCrafted(each) && each.tier <= game.knownTier())
        .map((each) => game.craftCost(each))
        .filter((cost) => isNear(cost, HOUR / 4))
        .slice(0, 5);
      if (costs.some((cost) => pursue(cost))) return true;
    }
    const useful = (bonus: string) => (bonus === 'xp' ? 2 : bonus === 'taskSpeed' ? 1 : 0);
    const research = [...game.openResearch()]
      .filter((each) => game.researchCost(each))
      .sort(
        (a, b) =>
          game.ranks()[a.id] -
          useful(a.bonus.id) * 2 -
          (game.ranks()[b.id] - useful(b.bonus.id) * 2),
      )
      .slice(0, 3)
      .map((each) => times(game.researchCost(each)!, 2));
    const enchanting = game.wornIds().flatMap((id) => {
      const current = game.enchanted()[id];
      const best = game.enchantments.find((each) =>
        current ? each.id === current.id : each.bonus.id === 'xp',
      );
      const plan = best && game.planEnchantment(game.itemOf(id), best);
      return plan ? [times(plan.cost, 2.5)] : [];
    });
    return [...research, ...enchanting].some((cost) => isNear(cost, HOUR / 2) && pursue(cost));
  };

  // --- Somebody who wants everything ---------------------------------------------------------------

  /** Goes to a bad dream with the best guess, and casts at the right moments. */
  const fight = (dream: Dream): void => {
    const pick = (aid: DreamAid) => {
      const options = fighter.options(aid).map(({ id }) => id);
      if (dreams.knows(dream, aid)) return dream.weakness[aid];
      return options.find((id) => !dreams.hasTried(dream, id)) ?? options[0];
    };
    const brought = Object.fromEntries(AIDS.map((aid) => [aid, pick(aid)]));
    const strength = fighter.knownStrength(dream, brought);
    // A lost fight costs nothing and shows whether the things they brought help, so it's worth a try with the last one.
    const least = dream === FIRST_DREAM ? HARD_RATIO : FAIR_RATIO * 1.05;
    if (strength < least * dreams.strengthOf(dream)) {
      if (dream === FIRST_DREAM && !known.has('weak')) {
        known.add('weak');
        lines.push(
          `  too weak for it: ${strength.toFixed(0)} of ${dreams.strengthOf(dream).toFixed(0)}`,
        );
      }
      return;
    }
    if (!fighter.face(dream, brought)) return;
    for (let second = 0; second < 600 && dreams.fight() && !dreams.fight()!.outcome; second++) {
      const { blow, shield, courage } = dreams.fight()!;
      dreams.cast(blow <= 2.5 && shield <= 0 ? 'shield' : courage < 0.5 ? 'calm' : 'strike');
      now += 1_000;
      screen += 1;
      vi.setSystemTime(now);
      inside.tick();
    }
    if (dreams.fight()?.outcome === 'won' && !known.has(`won ${dream.id}`)) {
      known.add(`won ${dream.id}`);
      pages.push(`beat ${dream.id} ${(screen / HOUR - telling.screen).toFixed(1)}`);
    }
    dreams.leave();
    // Back in step with the clock of the loop below.
    const rest = (STEP - (screen % STEP)) % STEP;
    now += rest * 1_000;
    screen += rest;
  };

  /** What the next telling should be: one of Linnet's, a maker's or a challenge. */
  const rewriteFor = (): void => {
    const seals = prestige.seals() + game.sealsReady();
    // What this telling finishes only counts once it's over, so don't choose the same again.
    const told = TELLINGS.slice(0, prestige.tellingsOpen()).find(
      ({ id }) => !prestige.tellingsDone().includes(id) && id !== prestige.telling(),
    );
    if (told && prestige.canTell(seals)) {
      game.rewrite(null, null, null, null, told.id);
      return;
    }
    const maker = prestige
      .knownMakers()
      .find(({ id }) => !prestige.makersDone().includes(id) && id !== prestige.maker());
    const trial = [...CHALLENGES]
      .filter(({ id }) => challenges.ranks()[id] < MAX_CHALLENGE_RANK)
      .sort((a, b) => challenges.ranks()[a.id] - challenges.ranks()[b.id])[0];
    // Each book counts three of these, also ones that the player has done before.
    const isTrial = !maker && trial && prestige.canPickChallenge();
    const path = PATHS.find(({ id }) => !prestige.pathsDone().includes(id)) ?? PATHS[0];
    game.rewrite(
      prestige.canPickPath() ? path.id : null,
      isTrial ? trial.id : null,
      null,
      maker?.id ?? (isTrial ? null : 'eighth'),
    );
  };
  const hasFeatsLeft = () =>
    prestige.tellingsDone().length < TELLINGS.length ||
    CHALLENGES.some(({ id }) => challenges.ranks()[id] < MAX_CHALLENGE_RANK);
  /** Whether a telling that opens no seal has done what it was for. */
  const isToldOut = () => {
    if (!waking.woken() || !game.canRewrite() || game.sealsReady() > 0) return false;
    // Another telling takes the research with it, so only for something that this book still needs.
    const isGuildLeft = guild.isLineDone() && game.bookProgress().guilds < GUILD_GOAL;
    if (!hasFeatsLeft() && !isGuildLeft && game.bookProgress().feats >= 3) return false;
    if (isGuildLeft) return true;
    const lowest = game.lowestLevel();
    if (prestige.telling()) return lowest >= TELLING_LEVEL;
    if (prestige.challenge()) return lowest >= CHALLENGE_LEVEL;
    if (prestige.maker()) return lowest >= MAKER_LEVEL;
    return lowest >= CHALLENGE_LEVEL;
  };

  /** Two plants for something new, in the corners, with room between them. */
  const tend = (): void => {
    if (!garden.isOpen()) return;
    const next = CROSSES.find(
      ({ id, parents }) => !garden.isKnown(id) && parents!.every((each) => garden.isKnown(each)),
    );
    if (!next || garden.promising().length > 0) return;
    const plots = garden.plots();
    // Whatever is still growing may be something new.
    if (garden.open().some((plot) => plots[plot] && garden.secondsLeft(plot) > 0)) return;
    for (const plot of garden.open()) {
      const [row, column] = [Math.floor(plot / WIDEST), plot % WIDEST];
      garden.digUp(plot);
      if (row % 2 === 0 && column % 2 === 0)
        garden.sow(plot, next.parents![((row + column) / 2) % 2]);
    }
  };

  /** The jobs that somebody has asked for, which come before the player's own. */
  const wishes = (): { need: Need; goal: Goal }[] => {
    // Somebody whose guild asks for floors goes down the stairs, about one floor each time that they look.
    if (guild.needs().some(({ kind }) => kind === 'floors')) game.note({ kind: 'floors' });
    const list: { need: Need; goal: Goal }[] = [];
    const add = (needs: (Need | null)[], goals: Goal[]) =>
      needs.forEach((need, index) => need && list.push({ need, goal: goals[index] }));
    const active = guild.active();
    if (active) add(guild.needs(), active.goals);
    const work = temple.work();
    if (work && templePlan.stage() !== null) add(work.needs, work.goals);
    return list.filter(({ need, goal }) => planner.have(need, goal) < goal.amount);
  };
  /**
   * Fills the queue with what all of those and the next ranks of research need, as far as there are places. The
   * journal has to be whole for the best ending. Returns false if nothing here needs the player's hands.
   */
  const lineUp = (): boolean => {
    const list = new Map<Task, number>();
    /** What is spoken for, and what the list will make. */
    const change: Partial<Record<ResourceId, number>> = {};
    const shift = (id: ResourceId, amount: number) => (change[id] = (change[id] ?? 0) + amount);
    const have = (id: ResourceId) => game.amounts()[id] + (change[id] ?? 0);
    let seconds = 0;
    const isFull = () => list.size >= game.queuePlaces() || seconds > 2 * looks;
    const make = (task: Task, loops: number, depth: number): boolean => {
      if (!game.isUnlocked(task) || depth > 5 || !Number.isFinite(loops)) return false;
      const cost = listAmounts(task.cost ?? {});
      // No more than the stores can feed at once.
      const most = Math.min(
        loops,
        ...cost.map(({ id, amount }) => Math.floor(game.caps()[id] / amount)),
      );
      if (most < 1) return false;
      for (const { id, amount } of cost) if (!get(id, amount * most, depth + 1)) return false;
      for (const { id, amount } of cost) shift(id, -amount * most);
      shift(task.produces, most * game.taskYield(task) * game.successChance(task));
      list.set(task, (list.get(task) ?? 0) + most);
      seconds += most * game.loopSeconds(task);
      return true;
    };
    const get = (id: ResourceId, amount: number, depth = 0): boolean => {
      if (have(id) >= amount) return true;
      const task = producer.get(id);
      if (!task || id === 'mana') return false;
      if (amount > game.caps()[id]) {
        const store = STORES.find(
          (each) => each.id === game.resources.find((one) => one.id === id)?.group,
        );
        if (store && depth < 3) {
          game.expand(store, false);
          for (const one of listAmounts(game.storeCost(store))) {
            if (one.amount <= game.caps()[one.id]) get(one.id, one.amount, depth + 1);
          }
        }
        return false;
      }
      const each = game.taskYield(task) * game.successChance(task);
      return make(task, Math.ceil(((amount - have(id)) / each) * 1.1), depth);
    };
    // What the tenth circle takes, once the gods are strong enough for it.
    const circle = game.toDraw();
    if (circle && waking.woken()) {
      for (const { id, amount } of listAmounts(circle.cost)) get(id, amount);
    }
    for (const { need, goal } of wishes()) {
      const left = goal.amount - planner.have(need, goal);
      if (need.kind === 'give') get(goal.resource!, goal.amount);
      if (need.kind === 'train') {
        const best = TASKS.filter((task) => task.skill === need.skill && game.isUnlocked(task))
          .filter((task) => !game.isFull(task.produces))
          .at(-1);
        if (best) make(best, Math.ceil((2 * looks) / game.loopSeconds(best)), 0);
      }
      if (need.kind === 'work') {
        const task = producer.get(goal.resource!);
        // A full store teaches and counts for nothing, so some of it goes to the valley first.
        if (task && game.isFull(task.produces)) game.sendToValley(task.produces);
        if (task)
          make(task, Math.ceil((left / game.taskYield(task) / game.successChance(task)) * 1.1), 0);
      }
      if (need.kind === 'craft') {
        const cost = game.nextItems().map((item) => game.craftCost(item))[0];
        for (const { id, amount } of listAmounts(cost ?? {})) get(id, amount);
      }
      if (isFull()) break;
    }
    const open = [...game.openResearch()].sort((a, b) => game.ranks()[a.id] - game.ranks()[b.id]);
    for (const each of open) {
      if (isFull()) break;
      for (const { id, amount } of listAmounts(game.researchCost(each) ?? {})) {
        if (get(id, amount) && id !== 'mana') shift(id, -amount);
      }
    }
    if (list.size === 0) return false;
    inside.setActive(null);
    const last = TASKS.filter((task) => !task.cost && game.canWork(task)).at(-1);
    game.queue.set([
      ...[...list].slice(0, game.queuePlaces()).map(([{ id }, loops]) => ({ taskId: id, loops })),
      ...(last ? [{ taskId: last.id, loops: null }] : []),
    ]);
    game.startQueue();
    // Once the book's own work is done, they stay with these short jobs, and look again when they're through.
    if (waking.woken()) sinceLook = Math.max(0, looks - Math.max(60, seconds));
    return true;
  };

  /** Everything beside the work that somebody does who wants it all. */
  const collect = (): void => {
    for (const index of [0, 1, 2]) if (festival.ready()[index]) festival.finish(index);
    const missing = FESTIVALS.find((each) => !festivals.hasAll(each));
    if (missing && festival.canLight()) festival.light(missing);
    for (const egg of eggs.nest()) game.hatchEgg(egg);
    tend();
    // At the Temple.
    site.update();
    for (let scene = site.scene(), count = 0; scene; scene = site.scene()) {
      site.close(scene);
      if (++count > 200) throw new Error(`El keeps saying ${scene.id ?? 'hello'}`);
    }
    for (let stage: number | null = 0; stage !== null;) {
      const { goals = [] } = temple.work() ?? {};
      goals.forEach((_, index) => {
        site.bring(index);
        if (temple.work()?.clearing === null) site.clear(index);
        site.attend(index);
        site.place(index, 'last');
      });
      const before = temple.finished();
      stage = site.finish();
      if (stage !== null && temple.finished() === before) throw new Error(`stage ${stage} stays`);
    }
    // One spell after another, which takes a real player a few tries each.
    const hidden = SPELLS.find(
      (each) => !spells.isKnown(each) && each.runes.length <= spells.longest(),
    );
    if (hidden && game.levels().runecrafting.level >= 20 && Math.random() < 0.2) {
      caster.attempt(hidden.runes);
    }
    // Nobody can play the secrets here, because they are about odd things that a player does on a screen.
    const found = Math.min(SECRETS.length, Math.floor(screen / HOUR / 4));
    for (const { id } of SECRETS.slice(0, found)) secrets.find(id);
    const pair = RITUAL_PAIRS.find(({ id }) => !prestige.pairsFound().includes(id));
    for (const id of pair?.rituals ?? []) {
      const ritual = RITUALS.find((each) => each.id === id)!;
      if (prestige.ritualSeconds()[id] === 0) game.perform(ritual);
    }
    for (const { need } of wishes()) {
      if (need.kind !== 'ritual') continue;
      const ritual = RITUALS.find((each) => each.id === need.ritual)!;
      if (prestige.canPerform(ritual.id)) game.perform(ritual);
    }
    for (const device of DEVICES) game.mend(device);
    game.workOnKeepsake();
    for (const each of DECORATIONS)
      if (prestige.canDecorate(each)) prestige.decorate(each, each.id);
    const words = game.words.filter(({ id }) => !TestBed.inject(BookService).words().includes(id));
    for (const word of words) {
      const item = game
        .wornIds()
        .map((id) => game.itemOf(id))
        .find((each) => game.canWrite(each, word));
      if (item) game.write(item, word);
    }
    const dream = dreams.open().find((each) => each !== FIRST_DREAM && !dreams.isBeatenNow(each));
    if (dream) fight(dream);
  };
  /** Where to dig next. Somebody who collects goes on where they have found a corner, and reads the hints. */
  const tileToStrike = (): number => {
    const site = archaeology.dig()!;
    const covered = (tiles: number[]) => tiles.filter((tile) => !site.open.includes(tile));
    const begun = site.finds.find(
      ({ tiles }) => covered(tiles).length > 0 && covered(tiles).length < tiles.length,
    );
    const hinted = site.finds.flatMap(({ tiles }) => covered(tiles));
    const pick = (tiles: number[]) => tiles[Math.floor(Math.random() * tiles.length)];
    if (COLLECTS && begun && Math.random() < 0.85) return pick(covered(begun.tiles));
    if (COLLECTS && hinted.length > 0 && Math.random() < 0.35) return pick(hinted);
    return COLLECTS
      ? pick(covered(Array.from({ length: 36 }, (_, tile) => tile)))
      : Math.floor(Math.random() * 36);
  };
  /** The ruin that the player needs most: one that gave nothing in this book, or that has more to give. */
  const ruinToDig = () => {
    const ruins = archaeology.ruins();
    const need = wishes().find(({ need: each }) => each.kind === 'dig' && each.ruin)?.need;
    const asked = need?.kind === 'dig' ? ruins.find(({ id }) => id === need.ruin) : null;
    const start = divinity.start().ruins;
    const copies = archaeology.copies();
    const count = (ruin: (typeof ruins)[number]) =>
      ruin.artefacts.reduce((sum, { id }) => sum + (copies[id] ?? 0), 0);
    return (
      asked ??
      ruins.find((ruin) => count(ruin) <= (start[ruin.id] ?? 0)) ??
      ruins.find((ruin) => !archaeology.hasBlueprint(ruin)) ??
      ruins.find((ruin) => ruin.artefacts.some(({ id }) => !copies[id])) ??
      // A ruin gives up its wonder only once, so there's no use in going on in the same one.
      archaeology.missingWonders().at(-1) ??
      ruins.at(-1)!
    );
  };
  /** How the player stands for the last ritual. */
  const standing = (): string => {
    const progress = game.bookProgress();
    const left = readiness
      .lasting()
      .filter(({ have, goal }) => have < goal)
      .map(({ name, have, goal }) => `${name} ${have}/${goal}`);
    return (
      `ready ${readiness.ready()}% (gods ${readiness.strength()}, lasting ${readiness.lastingPercent()}%), journal ${journal.percent()}%, ` +
      `Temple ${temple.finished()}, this book ${scoreOf(progress)} ${JSON.stringify(progress)}; left: ${left.join(', ')}`
    );
  };
  /** What the guild, the Temple and the next research still wait for. */
  const waitingFor = (): string => {
    const have = ({ id, amount }: { id: ResourceId; amount: number }) =>
      `${id} ${game.amounts()[id].toExponential(1)}/${amount.toExponential(1)} (fits ${game.caps()[id].toExponential(1)})`;
    const jobs = (needs: (Need | null)[], goals: Goal[]) =>
      needs
        .map(
          (need, index) =>
            `${need ? Object.values(need).join(' ') : 'here'} ${Math.floor(need ? planner.have(need, goals[index]) : goals[index].done)}/${goals[index].amount} ${goals[index].resource ?? ''}`,
        )
        .join(' + ');
    const active = guild.active();
    const work = temple.work();
    const next = [...game.openResearch()].sort((a, b) => game.ranks()[a.id] - game.ranks()[b.id]);
    return [
      `guild ${guild.guild()} part ${guild.part()} ${active ? jobs(guild.needs(), active.goals) : `opens at ${guilds.nextOpensAt()} of ${game.totalLevel()}`}`,
      `Temple ${temple.finished()} ${templePlan.stage() === null ? 'closed' : work ? jobs(work.needs, work.goals) : 'no work'}`,
      `research ${next.map((each) => `${each.id} ${game.ranks()[each.id]}`).join(', ')}; first: ${listAmounts(
        game.researchCost(next[0]) ?? {},
      )
        .map(have)
        .join(', ')}`,
    ].join(' | ');
  };
  /** After the Waking: what's left of this book, and in the last one the way to the gate. Null to go on. */
  const finishUp = (): boolean | null => {
    const hours = (screen - wokenAt) / HOUR;
    if (book.number < BOOKS) {
      if (scoreOf(game.bookProgress()) < 98 && hours < LINGER) return null;
      return passOn();
    }
    if (readiness.ready() < 95 || !readiness.knowsEnough()) return null;
    if (!known.has('ready')) {
      known.add('ready');
      lines.push(`  ready after ${hours.toFixed(1)} h, tenth circle ${waking.tenth()}`);
    }
    if (!waking.tenth()) return null;
    if (!dreams.isBeatenNow(FIRST_DREAM)) fight(FIRST_DREAM);
    readiness.openGate();
    if (!waking.settled()) return null;
    const last = waking.endings().at(-1);
    lines.push(`ENDING ${last}: ${hours.toFixed(1)} h after the last Waking`, `  ${standing()}`);
    const earned = TestBed.inject(TitleService).earned();
    const titles = TITLES.filter(({ id }) => !earned.includes(id)).map(({ id }) => id);
    const deeds = DEEDS.filter(({ id }) => !prestige.deedsDone().includes(id)).map(({ id }) => id);
    lines.push(`  never earned: titles ${titles.join(', ')}; deeds ${deeds.join(', ')}`);
    if (last !== 'utopian') wrong.add(`the ending is ${last}`);
    return false;
  };
  let wokenAt = 0;

  /** Takes a seat in the lodge and begins the next book. Returns false after the last one. */
  const passOn = (): boolean => {
    const hours = screen / HOUR;
    lines.push(
      `BOOK ${book.number}: ${(hours - book.screen).toFixed(1)} h at the screen, ${(days - book.days).toFixed(1)} days`,
      `  longest without a level ${(news.level / 60).toFixed(0)} min, a material ${(news.material / 60).toFixed(0)} min, a turn ${(news.turn / 60).toFixed(0)} min`,
    );
    if (COLLECTS) lines.push(`  ${standing()}`);
    const chapters = story.finished();
    const seat = SEATS[book.number - 1] ?? SEAT_IDS.find((id) => !divinity.has(id))!;
    const scenes = interludes.save();
    game.passOn(seat, '');
    const isRight = (fact: boolean, what: string) =>
      fact || wrong.add(`after book ${book.number}: ${what}`);
    isRight(divinity.gods().length === book.number, `${divinity.gods().length} gods`);
    isRight(divinity.has(seat), `nobody has the seat of ${seat}`);
    isRight(story.finished() === chapters, `${story.finished()} chapters, not ${chapters}`);
    isRight(interludes.save().shown.length === scenes.shown.length, 'a scene is gone');
    isRight(prestige.seals() === 0 && waking.drawn() === 0 && !waking.woken(), 'not a new book');
    isRight(game.totalLevel() === game.skills.length, `levels add up to ${game.totalLevel()}`);
    isRight(works.carts().length === 0, 'a cart is still out');
    // Somebody who closes the game now must find the same book again.
    const backup = game.backup();
    isRight(game.restore(backup), 'the save does not load');
    isRight(
      story.finished() === chapters && divinity.gods().length === book.number,
      'lost by loading',
    );
    turns = [];
    choices = [];
    pages = [];
    climb = [];
    ready = {};
    news.level = news.material = news.turn = 0;
    since.level = since.material = since.turn = 0;
    telling = { screen: hours, start: now };
    book = { number: book.number + 1, screen: hours, days };
    return book.number <= BOOKS;
  };

  /** Everything that the player does when they look. */
  const look = (): boolean => {
    if ((game.sealsReady() > 0 && game.canRewrite()) || (COLLECTS && isToldOut())) {
      if (COLLECTS) lines.push(`  waits: ${waitingFor()}`);
      const hours = screen / HOUR;
      lines.push(
        `telling ${prestige.seals() + 1}: ${(hours - telling.screen).toFixed(1)} h at the screen, ` +
          `${((now - telling.start) / HOUR / 1000).toFixed(1)} h by the clock`,
      );
      const path = PATHS.find(({ id }) => !prestige.pathsDone().includes(id)) ?? PATHS[0];
      if (COLLECTS) rewriteFor();
      else game.rewrite(prestige.canPickPath() ? path.id : null);
      const way = prestige.telling() ?? prestige.maker() ?? prestige.challenge();
      if (way) lines.push(`  next: ${way} ${prestige.challenge() ? prestige.challengeRank() : ''}`);
      for (const { id } of SCHOOLS.slice(-1)) prestige.makePact(id);
      const made = TestBed.inject(TotalsService).totals();
      const kinds = [
        'gathered',
        'processed',
        'refined',
        'bought',
        'crafted',
        'carved',
        'dug',
      ] as const;
      lines.push(`  ready: ${JSON.stringify(ready)}`);
      lines.push(
        `  ready totals: ${kinds.map((kind) => `${kind} ${Math.round(made[kind])}`).join(', ')}`,
      );
      // The levels after 12, 24, 36, 48 and 60% of the telling, for PACES in guilds.data.ts.
      const at = [0.12, 0.24, 0.36, 0.48, 0.6].map(
        (part) => climb[Math.floor(part * climb.length)],
      );
      lines.push(`  opens: ${at.join(', ')}`);
      climb = [];
      lines.push(`  turns: ${turns.join(', ')}`, `  choices: ${choices.join(', ')}`);
      lines.push(
        `  pages: ${pages.join(', ')}; research ${journal.percent()}%, archaeology ${archaeology.level()}`,
      );
      turns = [];
      choices = [];
      pages = [];
      ready = {};
      telling = { screen: hours, start: now };
    }
    for (const unlock of UNLOCKS) while (prestige.canUnlock(unlock)) game.unlock(unlock);
    for (let bought = true; bought;) {
      bought = false;
      for (const boost of BOOSTS) {
        if (prestige.canBuy(boost)) {
          prestige.buy(boost);
          bought = true;
        }
      }
    }
    while (game.canDraw()) if (!game.drawCircle()) break;
    for (const gift of GIFTS) if (game.canGive(gift)) game.give(gift);
    if (game.canWake()) {
      game.wake();
      lines.push(`  ready: ${JSON.stringify(ready)}`, `  turns: ${turns.join(', ')}`);
      lines.push(
        `  pages: ${pages.join(', ')}; research ${journal.percent()}%, archaeology ${archaeology.level()}`,
      );
      lines.push(
        `telling ${prestige.seals() + 1}: ${(screen / HOUR - telling.screen).toFixed(1)} h at the screen`,
      );
      wokenAt = screen;
      if (!COLLECTS) return passOn();
    }
    if (COLLECTS) {
      collect();
      const end = waking.woken() ? finishUp() : null;
      if (end !== null) return end;
    }
    for (const id of divinity.offer().slice(0, 1)) {
      game.chooseGift(id, id, '');
      chose(`gift ${id}`);
    }
    prestige.raiseLowest();
    const wanted = (process.env['PACING_PERK'] ?? '').split(',');
    const free = perks.choice()?.perks.find((id) => wanted.includes(id));
    if (free) {
      chose(`free ${free}`);
      game.choosePerk(free);
    }
    game.changeTurn();
    const byLevel = [...game.skills].sort(
      (a, b) => game.levels()[b.id].level - game.levels()[a.id].level,
    );
    perks.set({
      store: 'plants',
      teacher: byLevel[0].id,
      pupil: byLevel.at(-1)!.id,
      guest: 'geese',
    });
    while (game.catchWisp());
    for (const { id } of game.resources.filter((each) => game.canSwap(each.id)).reverse()) {
      const least = game
        .swapsOf(id)
        .sort((a, b) => game.amounts()[a] / game.caps()[a] - game.amounts()[b] / game.caps()[b])[0];
      game.swap(id, least);
    }
    for (const perk of PERKS) {
      if (perks.canLearn(perk)) chose(perk.id);
      perks.learn(perk);
    }
    if (guilds.canJoin()) {
      const before = divinity.start().guilds;
      // The ones with a story that the player doesn't know the end of, and then those for this book.
      const left =
        GUILDS.find(({ id }) => guild.lines()[id] === 0) ??
        GUILDS.find(({ id }) => guild.lines()[id] <= (before[id] ?? 0)) ??
        GUILDS[0];
      guilds.join(COLLECTS ? left.id : GUILDS[prestige.seals() % GUILDS.length].id);
    }
    guilds.update();
    if (guilds.isReady()) guilds.finish();
    for (const familiar of familiars.found()) {
      const each = familiars.party().some((one) => one.familiar.id === familiar);
      if (!each && familiars.party().length === 0) {
        familiars.toggle(FAMILIARS.find(({ id }) => id === familiar)!);
      }
    }
    if (prestige.canTurn(game.lowestLevel())) {
      chose('path splits');
      game.takeTurn(0);
    }
    while (caller.call()) caller.keep();
    planner.update();
    for (const id of planner.ready()) planner.finish(id);
    for (const id of quests.board()) if (!quests.isFull()) planner.accept(id);
    for (const ritual of RITUALS) if (prestige.canPerform(ritual.id)) game.perform(ritual);
    for (const store of STORES) {
      const used = Math.max(
        ...game.resources
          .filter(({ id, group }) => (group ?? 'mana') === store.id && id in game.caps())
          .map(({ id }) => game.amounts()[id] / game.caps()[id]),
      );
      if (used >= 0.7) game.expand(store, false);
    }
    // Once every gift is given, all that's left is the mana for the Waking.
    const isLast = waking.circlesDone() && waking.given().length === GIFTS.length;
    const forCircle = game.lowestLevel() >= (game.toDraw()?.level ?? Infinity);
    const saving = isLast ? WAKING_COST.mana! : forCircle ? game.circleMana() : 0;
    // It saves up once all of it fits, and spends on more income before that.
    const isSaving = isLast && game.caps().mana >= saving;
    const isNear = game.manaIncome() * 1_800 >= saving;
    if (!isSaving && (game.amounts().mana > saving * 0.5 || saving === 0 || !isNear)) {
      game.empowerAll(UPGRADES);
      for (let count = 0; count < 200; count++) {
        const next = game.bestBuy(game.upgrades, (cost) => isCheap(cost, 0.5));
        if (!next) break;
        game.buy(next, 1, false);
      }
    }
    for (const line of game.buildingLines) {
      for (let count = 0; count < 20; count++) {
        const next = game.bestBuy(line.tiers, (cost) => isCheap(cost, 0.25));
        if (!next) break;
        game.buy(next, 1, false);
      }
    }
    for (let count = 0; count < 40; count++) {
      const next = game.learnable().find((each) => isCheap(game.researchCost(each)!, 0.5));
      if (!next) break;
      game.learn(next, false);
    }
    if (story.next()?.goal.total === 'crafted') game.craftAll();
    for (const item of game.nextItemsWithin((cost) => isCheap(cost, 0.6))) game.craft(item, false);
    for (const item of game.improvable()) {
      const plan = game.planImprovement(item);
      if (plan && isCheap(plan.cost, 0.25)) game.improve(item, 1, false);
    }
    for (const id of game.wornIds()) {
      const item = game.itemOf(id);
      const wanted = game.enchanted()[id]
        ? game.enchantments.filter((each) => each.id === game.enchanted()[id]!.id)
        : [...game.enchantments].sort((a, b) => worth(b.bonus.id) - worth(a.bonus.id));
      for (const enchantment of wanted) {
        const plan = game.planEnchantment(item, enchantment);
        if (!plan || !isCheap(plan.cost, 0.4)) continue;
        game.enchant(item, enchantment, 1, false);
        break;
      }
      const written = game.wordOn(item);
      const word =
        written?.word ??
        game.words.find(
          (each) =>
            game.canWrite(item, each) &&
            each.bonuses.some(({ id: bonus }) => worth(bonus) >= 0) &&
            game.workingWords().filter((one) => one.word === each).length < game.wordUses(),
        );
      if (
        word &&
        game.canWrite(item, word) &&
        game.tierToWrite(item, word) > (written?.tier ?? 0)
      ) {
        game.write(item, word);
      }
    }
    // Herbs and essence that nobody needs are worth more as mana.
    for (const action of game.actions) {
      const [{ id }] = listAmounts(action.cost);
      // Without any mana on its way, all of it.
      const kept = game.manaIncome() > 0 ? 0.5 : 0;
      const spare = game.amounts()[id] - game.caps()[id] * kept;
      if (spare > 0 && game.amounts().mana < game.caps().mana * 0.5)
        game.do(action, Math.floor(spare));
    }
    for (const potion of [...POTIONS].reverse()) {
      if (game.amounts()[potion.id as ResourceId] > 20 && potions.secondsToChange() < 60) {
        game.usePotion(potion);
      }
    }
    while (game.catchWisp());
    game.chooseMoment(0);
    // One dig, as far as the strokes go. Most of them miss.
    game.findRuin();
    for (let digs = 0; digs < DIGS; digs++) {
      const ruin = COLLECTS ? ruinToDig() : archaeology.ruins().at(-1)!;
      game.startDig(ruin, archaeology.leads() >= 1);
      for (let stroke = 0; stroke < 500 && archaeology.isDigging(); stroke++) {
        game.strikeAt('trowel', tileToStrike());
      }
    }
    for (const trip of wayfaring.waiting()) game.welcomeHome(trip);
    for (const familiar of wayfaring.atHome()) {
      const places = PLACES.filter((each) => game.canVisit(each));
      const unread = places.find(({ id, notes }) => (wayfaring.notes()[id] ?? 0) < notes.length);
      const place = (COLLECTS && unread) || places.at(-1);
      // Before they leave for the night, a long one. Those bring the eggs.
      const isLate = COLLECTS && sinceBreak >= session - looks;
      if (place && wayfaring.canSend(familiar, place)) {
        game.sendOnTrip(familiar, place, isLate ? 8 : COLLECTS ? 1 : 2);
      }
    }
    // One spell that a player finds early, and always casts.
    const spell = SPELLS[0];
    if (game.levels().runecrafting.level >= 20 && !spells.isKnown(spell)) spells.discover(spell);
    if (spells.isKnown(spell) && caster.canCast(spell)) caster.cast(spell);

    const circle = game.toDraw();
    const isOpen = circle && prestige.seals() >= circle.seals;
    const missing = isOpen && game.lowestLevel() >= circle.level ? circle.cost : null;
    const gift =
      waking.circlesDone() && prestige.seals() >= GIFT_SEALS
        ? GIFTS.find(({ id }) => !waking.given().includes(id))
        : null;
    const obliges = COLLECTS && Math.random() < (waking.woken() ? 0.8 : 0.4) && lineUp();
    if (
      !obliges &&
      !(missing && pursue(missing)) &&
      !(gift && pursue(gift.cost)) &&
      !prepare() &&
      !train()
    ) {
      const free = TASKS.filter((task) => !task.cost && game.isUnlocked(task)).at(-1)!;
      begin(free);
    }
    const others = TASKS.filter((task) => !game.isFull(task.produces) && game.canStart(task))
      .filter(({ id }) => id !== game.activeTaskId())
      .sort((a, b) => level(a) - level(b) || b.level - a.level);
    if (game.sidePlaces() > 0 && others[0] && !game.isAside(others[0].id)) {
      game.toggleSideTask(others[0]);
    }
    // They read the message, and give away what keeps them waiting.
    const task = game.activeTask();
    if (task && game.isWaiting()) game.sendToValley(task.produces);
    // The tips lead a player to this. It brings the first cart.
    if (!works.hasGiven()) {
      const full = game.resources.find(
        ({ id }) => game.valleyWorkFor(id) && game.amounts()[id] >= game.caps()[id] * 0.9,
      );
      if (full) game.sendToValley(full.id);
    }
    return true;
  };

  const measure = (): void => {
    climb.push(game.totalLevel());
    if (COLLECTS && waking.woken() && (screen - wokenAt) % (5 * HOUR) === 0) {
      lines.push(`  ${(screen / HOUR).toFixed(0)} h: ${standing()}`, `  waits: ${waitingFor()}`);
    }
    if (story.finished() < written) wrong.add(`a chapter is gone, in book ${book.number}`);
    written = story.finished();
    // Nobody may read ahead, however much they dig or help the guilds.
    for (const ruin of archaeology.ruins()) {
      if (written < (ruin.chapter ?? 0)) wrong.add(`${ruin.id} in chapter ${written}`);
    }
    for (const [id, amount] of Object.entries(game.amounts())) {
      if (!Number.isFinite(amount) || amount < -1e-6) wrong.add(`${id} is ${amount}`);
    }
    const seal = SEALS[prestige.seals()];
    const hours = (screen / HOUR - telling.screen).toFixed(1);
    if (seal && isStrongEnough(game.skillLevels(), seal)) ready['levels'] ??= hours;
    const chapter = story.finished();
    if (chapter > 0 && !(`ch${chapter}` in ready)) {
      const { goal } = CHAPTERS[chapter - 1];
      // The tier says whether a chapter that names a material comes before the player has seen it.
      ready[`ch${chapter}`] = `${hours} ${goal.total} tier ${game.knownTier()}`;
    }
    for (const id of [
      ...INTERLUDES.filter((each) => interludes.has(each.id)).map((each) => each.id),
      ...journal.pages().map((each) => `journal ${each.id}`),
      ...archaeology.ruins().map(({ id }) => `ruin ${id}`),
      ...dreams.open().map(({ id }) => `dream ${id}`),
      ...lore.guildStories().filter((id) => id === ALL_GUILDS_STORY_ID),
    ]) {
      if (known.has(id)) continue;
      known.add(id);
      pages.push(`${id} ${hours} (ch${chapter})`);
    }
    const next = {
      level: game.totalLevel(),
      material: TASKS.filter((task) => game.isUnlocked(task)).length,
      turn:
        story.finished() * 1_000 + (waking.drawn() + waking.given().length) * 10 + prestige.seals(),
    };
    if (next.turn !== seen.turn) {
      const what = `${story.finished()}c${waking.drawn()}g${waking.given().length}s${prestige.seals()}`;
      turns.push(`${what} ${(screen / HOUR - telling.screen).toFixed(1)}`);
    }
    for (const kind of ['level', 'material', 'turn'] as const) {
      since[kind] = next[kind] === seen[kind] ? since[kind] + STEP : 0;
      news[kind] = Math.max(news[kind], since[kind]);
    }
    seen = next;
    const task = game.activeTask();
    if (!task || game.isWaiting()) full += STEP;
  };

  while (performance.now() - started < LIMIT_MS) {
    if (sinceLook >= looks) {
      sinceLook = 0;
      if (!look()) break;
    }
    now += STEP * 1_000;
    vi.setSystemTime(now);
    inside.tick();
    screen += STEP;
    sinceLook += STEP;
    sinceBreak += STEP;
    measure();
    if (process.env['PACING_TRACE'] && screen % Number(process.env['PACING_TRACE']) === 0) {
      const { title, goal, have } = story.next() ?? {};
      lines.push(
        `  ${(screen / HOUR).toFixed(1)} h: ${game.skills.map(({ id }) => game.levels()[id].level).join(' ')}; chapter ${story.finished()} (${title}: ${have}/${JSON.stringify(goal)}); waiting ${game.isWaiting()}; next ${listAmounts(
          game.toDraw()?.cost ?? GIFTS.find(({ id }) => !waking.given().includes(id))?.cost ?? {},
        )
          .map(({ id, amount }) => `${id} ${Math.round(game.amounts()[id])}/${amount}`)
          .join(
            ' ',
          )}; circle ${waking.drawn()}; mana ${game.amounts().mana.toExponential(1)} of ${game.caps().mana.toExponential(1)}, +${game.manaIncome().toExponential(1)}; ${game.activeTaskId()}; speed ${game.multipliers().taskSpeed.toFixed(1)} xp ${game.multipliers().xp.toFixed(1)}; ranks ${Object.values(game.ranks()).join('')} items ${game.crafted().length} boosts ${Object.values(prestige.boosts()).join('')} glyphs ${prestige.glyphs()} folios ${prestige.folios()}; ${game
          .bonusSources()
          .filter(({ bonus }) => bonus.id === 'xp')
          .map(({ name, bonus }) => `${name} ${bonus.amount.toFixed(2)}`)
          .join(', ')}; ${Object.entries(prestige.effects())
          .filter(([id]) => id === 'xp' || id === 'taskSpeed')
          .join(' ')}`,
      );
    }
    if (sinceBreak >= session) {
      look();
      now += gone * 1_000;
      days += (session + gone) / (24 * HOUR);
      vi.setSystemTime(now);
      do inside.tick();
      while (game.catchUp());
      game.awayReport.set(null);
      sinceBreak = 0;
      sinceLook = Infinity;
    }
  }
  const at = game.skillLevels();
  lines.push(
    ...[...wrong].map((what) => `WRONG: ${what}`),
    `${book.number > BOOKS ? 'THE WAKING' : 'stopped'} after ${(screen / HOUR).toFixed(1)} h at the screen, ${days.toFixed(1)} days`,
    `works ${JSON.stringify(works.levels())}, quests ${quests.finished()}`,
    `carts ${count.carts.mock.calls.length}, wisps from them ${count.cartWisps.mock.calls.length}, swaps ${count.swaps.mock.calls.length}`,
    `seals ${prestige.seals()}, level ${at.average.toFixed(0)} (lowest ${at.lowest}), chapter ${story.finished()} of ${CHAPTERS.length}, circles ${waking.drawn()}`,
    `longest without a level ${(news.level / 60).toFixed(0)} min, a material ${(news.material / 60).toFixed(0)} min, a turn ${(news.turn / 60).toFixed(0)} min`,
    `waiting or full for ${((100 * full) / screen).toFixed(0)}% of the time; levels ${game.skills.map(({ id }) => `${id} ${game.levels()[id].level}`).join(', ')}`,
    `next chapter ${JSON.stringify(story.next())}`,
  );
  return lines;
}

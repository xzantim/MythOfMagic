import { DestroyRef, Injectable, computed, inject } from '@angular/core';
import { AttributeService } from './attribute.service';
import { DelveService } from './delve.service';
import { ErrandService } from './errand.service';
import {
  ERRANDS,
  ERRAND_BY_ID,
  ERRAND_MINUTES,
  ERRAND_SHARE,
  ERRAND_TIERS_BELOW,
  ErrandIdea,
  QUESTS_BEFORE_ERRANDS,
} from './errands.data';
import { formatAmount } from './amount.pipe';
import { RUINS, potShards } from './archaeology.data';
import { ArchaeologyService, inText } from './archaeology.service';
import { FamiliarService } from './familiar.service';
import { MAX_FAMILIAR_LEVEL } from './familiars.data';
import { FeedbackService } from './feedback.service';
import {
  Amounts,
  FAMILIES,
  RESOURCE_NAMES,
  ResourceId,
  SkillId,
  TIERS,
  Task,
  UPGRADES,
  listAmounts,
  roundUp,
  secondId,
  wordCost,
} from './game.data';
import { GameService } from './game.service';
import { MomentumService } from './momentum.service';
import { PLACES } from './wayfaring.data';
import { PerkService } from './perk.service';
import { PrestigeService } from './prestige.service';
import { QuestChainService } from './quest-chain.service';
import { QuestChain, chainOf, mementoText, partOf } from './quest-chains.data';
import { ActiveQuest, Goal, QuestService, questOf } from './quest.service';
import {
  CHAIN_REWARD,
  FESTIVAL_REWARDS,
  FIRST_MINUTES,
  FIRST_QUESTS,
  GIFT_EVERY,
  Gift,
  GoodsForm,
  LONG_LESSON_SECONDS,
  MOST_MINUTES,
  MOST_OF_STORE,
  MOST_WORK_IN_STORE,
  MOST_TIERS_BELOW,
  Need,
  QUEST_REWARDS,
  Quest,
  QuestIdea,
  QuestReward,
  RewardSize,
  SIZE_SHARES,
  SOFTNESS,
  BoonId,
  boonText,
  sizeOf,
} from './quests.data';
import { ShapingService } from './shaping.service';
import { STORES } from './storage.data';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { WayfaringService } from './wayfaring.service';

/** How often the board looks round for changes, in milliseconds. */
const UPDATE_MS = 1_000;
/** Mana never comes slower than this in a quest, so that a new player gets a sum worth having. */
const LEAST_MANA_RATE = 0.5;
/** A need that takes some minutes of the player's time. */
type TimedNeed = Extract<Need, { minutes: number }>;
/** The first chain comes after this many quests, so that the player knows how quests work. */
const QUESTS_BEFORE_CHAINS = 5;
/** Nobody asks for an empowerment that is more than this many upgrades away. */
const NEARLY_ENOUGH = 5;

/** A finished quest, with what the player got for it. */
export interface FinishedQuest {
  quest: Quest;
  gained: string;
  /** The chain that ended with it, and what the player got for the whole of it. */
  ending?: { chain: QuestChain; gained: string };
}

/** Some time's worth of XP for a skill. */
interface LessonIdea {
  skill: SkillId;
  seconds: number;
}

/** Something for the player: what the board says about it, and how to hand it over. */
interface Reward {
  text: string;
  lesson?: LessonIdea;
  /** The resources in it, which may not all fit. */
  goods?: Amounts;
  /** The rewards that it's made of, if there are several. */
  parts?: Reward[];
  take: () => void;
}

const MAKING_SKILLS: Partial<Record<GoodsForm, SkillId>> = {
  essence: 'refining',
  made: 'processing',
  potion: 'alchemy',
  rune: 'runecrafting',
};

/**
 * Knows what the player can do, so it decides which quests can go on the board, how much they ask
 * for, and what they give. QuestService only keeps count.
 */
@Injectable({ providedIn: 'root' })
export class QuestPlanner {
  private readonly delve = inject(DelveService);
  private readonly game = inject(GameService);
  private readonly quests = inject(QuestService);
  private readonly attributes = inject(AttributeService);
  private readonly chains = inject(QuestChainService);
  private readonly errands = inject(ErrandService);
  private readonly perks = inject(PerkService);
  private readonly prestige = inject(PrestigeService);
  private readonly familiars = inject(FamiliarService);
  private readonly wayfaring = inject(WayfaringService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly totals = inject(TotalsService);
  private readonly momentum = inject(MomentumService);
  private readonly feedback = inject(FeedbackService);
  private readonly shaping = inject(ShapingService);
  private readonly view = inject(ViewState);

  /** The quests that were ready the last time, so that each one makes the news once. */
  private toldOf: string[] | null = null;
  /** The same for the quests of studied chains, once they have come. */
  private studied: string[] | null = null;
  /** Which load of the game those are from. Another save has other quests. */
  private studiedIn = -1;

  /** People come with quests once the player has a building or an item, or was seen digging. */
  readonly isOpen = computed(() => {
    const owned = this.game.owned();
    if (this.game.buildingLines.some(({ tiers }) => tiers.some(({ id }) => owned[id] > 0))) {
      return true;
    }
    const { crafted, dug, rewritten } = this.totals.totals();
    return crafted > 0 || dug > 0 || rewritten > 0;
  });

  /** Whether the player hasn't finished a quest yet. */
  readonly isFirst = computed(() => this.quests.finished() === 0);

  /** The quests on the board, with what they ask for and give now. */
  readonly offers = computed(() => this.quests.board().map((id) => this.offerOf(id)));
  /** The next quests of the chains, which have a place of their own beside the board. */
  readonly chainOffers = computed(() => {
    const active = this.quests.active().map(({ id }) => id);
    return this.chains
      .offers()
      .filter((id) => !active.includes(id) && this.isPossible(questOf(id)))
      .map((id) => this.offerOf(id));
  });

  /** The small job beside the board, if there is one now. */
  readonly errand = computed(() => {
    const now = this.errands.now();
    if (!now) return null;
    const quest = ERRAND_BY_ID.get(now.id)!;
    const goals: Goal[] = [{ amount: now.amount, done: 0, resource: now.resource }];
    const isReady = this.isDone(quest.needs, goals);
    const reward = this.errandRewardFor(quest);
    return { quest, goals, isReady, reward: isReady ? this.textNow(reward) : reward.text };
  });

  private offerOf(id: string) {
    const quest = questOf(id);
    return { quest, goals: this.startGoals(quest), reward: this.rewardFor(quest).text };
  }

  /** The ids of the quests that the player can hand in now. */
  readonly ready = computed(() =>
    this.quests
      .active()
      .filter((active) => this.canFinish(active))
      .map(({ id }) => id),
  );

  constructor() {
    this.update();
    const timer = setInterval(() => this.update(), UPDATE_MS);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Keeps the board and the goals in step with the game. */
  update(): void {
    if (this.quests.isStale()) this.regrade();
    const fitted = this.quests.active().map((quest) => {
      const goals = this.fitWork(questOf(quest.id).needs, quest.goals);
      return goals ? { ...quest, goals } : quest;
    });
    if (fitted.some((quest, index) => quest !== this.quests.active()[index])) {
      this.quests.active.set(fitted);
    }
    if (this.isOpen()) this.fillBoard();
    this.bringErrand();
    this.tellOfReady();
    this.tellOfStudied();
  }

  /** Tells the player when their research has brought the next quest of a studied chain. */
  private tellOfStudied(): void {
    if (this.studiedIn !== this.game.loads()) {
      this.studiedIn = this.game.loads();
      this.studied = null;
    }
    if (!this.isOpen()) return;
    const due = this.chainOffers()
      .map(({ quest }) => quest.id)
      .filter((id) => chainOf(id)?.form === 'studied');
    // What was there when the game started is no news.
    const news = this.studied ? due.filter((id) => !this.studied!.includes(id)) : [];
    this.studied = [...new Set([...(this.studied ?? []), ...due])];
    for (const id of news) {
      const isNew = partOf(id) === 1;
      const title = `${isNew ? 'A new story' : 'The story goes on'}: ${chainOf(id)!.title}`;
      const text = 'See Quests on the Explore tab.';
      this.game.addLog(`${title}. ${text}`);
      this.game.celebrate('quest', title, text);
    }
  }

  private fillBoard(): void {
    const isOpening = this.quests.board().length + this.quests.done().length === 0;
    // Something can get in the way while a quest waits, such as a familiar that goes to rest.
    for (const id of this.quests.board()) {
      if (!this.isPossible(questOf(id))) this.quests.turnAway(id, false);
    }
    if (this.isFirst()) {
      this.quests.fill((quest) => FIRST_QUESTS.includes(quest.id) && this.isPossible(quest));
    }
    // If the player has turned those away, everybody else can come.
    this.quests.fill((quest) => this.isPossible(quest));
    const { guest } = this.perks.settings();
    if (guest && this.perks.has('invitation') && !this.isFirst()) {
      this.quests.invite(guest, (quest) => this.isPossible(quest));
    }
    if (!isOpening || this.quests.board().length === 0) return;
    const text = 'See Quests on the Explore tab.';
    this.game.addLog(`People from the valleys have heard about you, and they need help. ${text}`);
    // The tutorial goes to the quests itself.
    if (!this.view.inTutorial())
      this.game.celebrate('quest', 'The valleys need your help', text, true);
  }

  /** Now and then somebody has a small job. It goes again if the player can no longer do it. */
  private bringErrand(): void {
    const now = this.errands.now();
    if (now) {
      const isHere = this.game.amounts()[now.resource] >= now.amount;
      if (!isHere && !this.canGet(now.resource)) this.errands.clear();
      return;
    }
    if (!this.isOpen() || this.quests.finished() < QUESTS_BEFORE_ERRANDS) return;
    if (!this.errands.isDue()) return;
    const busy = [...this.quests.active().map(({ id }) => id), ...this.quests.board()].map(
      (id) => questOf(id).person,
    );
    const possible = ERRANDS.filter(
      (each) =>
        each.id !== this.errands.last &&
        !busy.includes(each.person) &&
        this.tiersBelow(each).length > 0,
    );
    if (possible.length === 0) return;
    const quest = pickOne(possible);
    const [need] = quest.needs;
    const [least, most] = ERRAND_MINUTES;
    const minutes = least + Math.random() * (most - least);
    const { amount, resource } = this.softGoal(
      { ...need, minutes },
      pickOne(this.tiersBelow(quest)),
    );
    this.errands.bring({ id: quest.id, amount, resource: resource! });
    const text = 'See Quests on the Explore tab.';
    this.game.addLog(`An errand for ${inText(quest.person.name)}: ${quest.title}. ${text}`);
  }

  /** How many tiers below the best an errand can go for this player. At first there is nothing older. */
  private tiersBelow({ needs: [{ family, form }] }: ErrandIdea): number[] {
    const best = this.goodsBelow(family, form, 0);
    return ERRAND_TIERS_BELOW.filter((below) => {
      const task = this.goodsBelow(family, form, below);
      return !!task && !!best && this.goodsBelow(family, form, below - 1) !== task;
    });
  }

  private tellOfReady(): void {
    const ready = this.ready();
    const news = this.toldOf ? ready.filter((id) => !this.toldOf!.includes(id)) : [];
    // Goods can go below what somebody asked for and come back. That's no news.
    const active = this.quests.active().map(({ id }) => id);
    const known = (this.toldOf ?? []).filter((id) => active.includes(id));
    this.toldOf = [...new Set([...known, ...ready])];
    for (const id of news) {
      const { title, person } = questOf(id);
      const text = `Hand it in to ${inText(person.name)} on the Explore tab.`;
      this.game.addLog(`Quest ready: ${title}. ${text}`);
      this.game.celebrate('quest', `Quest ready: ${title}`, text);
    }
  }

  // --- What the player can do --------------------------------------------------------------------

  /** Whether the player could do all of a quest now, and get something for it. */
  isPossible({ needs, reward }: QuestIdea): boolean {
    if (reward === 'footnotes' && this.prestige.rewrites() === 0) return false;
    const isForRituals = reward === 'candles' || reward === 'boon.candles';
    if (isForRituals && !this.prestige.hasRituals()) return false;
    if (reward === 'familiar' && this.familiars.found().length === 0) return false;
    return needs.every((need) => this.canDo(need));
  }

  canDo(need: Need): boolean {
    if (this.isBlocked(need)) return false;
    switch (need.kind) {
      case 'give':
        return this.bestGoods(need.family, need.form) !== null;
      case 'work':
        return this.bestGoods(need.family, formOf(need.skill)) !== null;
      case 'train':
        return this.bestTask(need.skill) !== null;
      case 'learn': {
        const research = this.researchOf(need.research);
        return this.game.ranks()[research.id] > 0 || this.ranksInReach(research) > 0;
      }
      case 'research':
        return (
          this.game.openResearch().reduce((sum, each) => sum + this.ranksInReach(each), 0) >=
          need.count
        );
      case 'dig':
        return !need.ruin || this.archaeology.ruins().some(({ id }) => id === need.ruin);
      case 'trips':
        return this.familiars.found().length > 0;
      case 'trip': {
        const place = PLACES.find(({ id }) => id === need.place)!;
        return this.familiars.found().length > 0 && this.game.canVisit(place);
      }
      case 'ritual':
        return this.prestige.hasRituals();
      case 'craft':
        // Each kind of item counts once, because making a good one can skip those below it.
        return (
          this.game.nextItems().filter((item) => this.canPay(this.game.craftCost(item))).length >=
          need.count
        );
      case 'improve':
        return this.improvementsInReach() >= need.count;
      case 'enchant':
        // An item can always get another enchantment, from the first level again.
        return (
          this.game.crafted().length > 0 &&
          this.game.enchantments.some(({ costs }) => this.canPay(costs[0]))
        );
      case 'write':
        return this.game.items.some(
          (item) =>
            item.slot !== 'finger' &&
            this.game.isCrafted(item) &&
            // Two, so that the player can always change one word for another.
            this.game.words.filter((word) => this.canPay(wordCost(word, this.game.wordTier(item))))
              .length >= 2,
        );
      case 'empower':
        return this.empowermentsInReach() >= need.count;
      case 'store':
        return STORES.some((store) => this.canPay(this.game.storeCost(store)));
      case 'floors':
        return this.attributes.isOpen();
      case 'drink':
        return FAMILIES.some(({ id }) => this.bestGoods(id, 'potion') !== null);
      // The player can do these at any time.
      case 'mana':
      case 'buy':
      case 'sweep':
      case 'wisps':
      case 'events':
        return true;
    }
  }

  /** Whether a rule of this telling, or a setting, makes something impossible. */
  private isBlocked({ kind }: Need): boolean {
    if (kind === 'trip' || kind === 'trips') return this.familiars.resting();
    return kind === 'events' && this.view.moments() === 'off';
  }

  private researchOf(id: string) {
    return this.game.research.find((each) => each.id === id)!;
  }

  /** How many more ranks of a research the player could pay for, with materials that they can get. */
  private ranksInReach({ id, costs }: { id: string; costs: Amounts[] }): number {
    const next = costs.slice(
      this.game.ranks()[id as keyof ReturnType<GameService['ranks']>],
      this.game.maxTier(),
    );
    const first = next.findIndex((cost) => !this.canPay(cost));
    return first === -1 ? next.length : first;
  }

  /** How many improvements the items that the player wears have left. */
  private improvementsInReach(): number {
    return this.game.items
      .filter((item) => this.game.isEquipped(item))
      .reduce((sum, item) => {
        const plan = this.game.planImprovement(item);
        const left = this.game.maxImprovements() - this.game.improvements()[item.id];
        return plan && this.canPay(plan.cost) ? sum + left : sum;
      }, 0);
  }

  /** How many upgrades and buildings the player could empower now, or after buying a few more. */
  private empowermentsInReach(): number {
    return UPGRADES.filter((upgrade) => {
      const next = this.game.nextEmpowerment(upgrade);
      if (!next || upgrade.tier > this.game.maxTier()) return false;
      const isNear = this.game.owned()[upgrade.id] >= next.owned - NEARLY_ENOUGH;
      return isNear && this.canPay(next.cost) && this.canPay(this.game.cost(upgrade));
    }).length;
  }

  /** Whether everything in a price fits in the stores, and is something that the player can get. */
  private canPay(cost: Amounts): boolean {
    return listAmounts(cost).every(
      ({ id, amount }) => amount <= this.game.caps()[id] && this.canGet(id),
    );
  }

  private canGet(id: ResourceId): boolean {
    if (id === 'mana') return true;
    return this.game.tasks.some(
      (task) => (task.produces === id || task.rare?.id === id) && this.canWork(task),
    );
  }

  /** The tasks that the player has the level for, with the materials that they need. */
  private readonly workable = computed(() => {
    const open = this.game.tasks.filter((task) => this.game.isUnlocked(task));
    const makers = new Map(open.map((task) => [task.produces, task]));
    const isOpen = (task: Task | undefined): boolean =>
      !!task &&
      listAmounts(task.cost ?? {}).every(({ id }) => id === 'mana' || isOpen(makers.get(id)));
    return new Set(open.filter(isOpen));
  });

  private canWork(task: Task): boolean {
    return this.workable().has(task);
  }

  /** The best tier of some goods that the player can make, or null if they can't make any yet. */
  private bestGoods(familyId: string, form: GoodsForm): Task | null {
    return (
      this.game.tasks
        .filter((task) => task.family === familyId && isForm(task, form) && this.canWork(task))
        .sort((a, b) => a.level - b.level)
        .at(-1) ?? null
    );
  }

  /** The highest task of a skill that the player can work on. */
  private bestTask(skill: SkillId): Task | null {
    return (
      this.game.tasks
        .filter((task) => task.skill === skill && this.canWork(task))
        .sort((a, b) => a.level - b.level)
        .at(-1) ?? null
    );
  }

  /** The goods of a kind that the player can make, with the best at the end or some tiers below it. */
  private goodsBelow(familyId: string, form: GoodsForm, below: number): Task | null {
    const tasks = this.game.tasks
      .filter((task) => task.family === familyId && isForm(task, form) && this.canWork(task))
      .sort((a, b) => a.level - b.level);
    return tasks[Math.max(0, tasks.length - 1 - below)] ?? null;
  }

  /** How long a loop takes on average, with the time to make what it uses up. */
  private secondsWithMaterials(task: Task): number {
    const materials = listAmounts(task.cost ?? {}).filter(({ id }) => id !== 'mana');
    return materials.reduce((sum, { id, amount }) => {
      const maker = this.game.tasks.find(({ produces }) => produces === id)!;
      return sum + (amount * this.secondsWithMaterials(maker)) / this.yieldOf(maker);
    }, this.game.loopSeconds(task));
  }

  /** What a loop makes on average. */
  private yieldOf(task: Task): number {
    return this.game.successChance(task) * this.game.taskYield(task);
  }

  /** How long a loop takes somebody without any bonuses, with the time to make what it uses up. */
  private plainSeconds(task: Task): number {
    const materials = listAmounts(task.cost ?? {}).filter(({ id }) => id !== 'mana');
    return materials.reduce((sum, { id, amount }) => {
      const maker = this.game.tasks.find(({ produces }) => produces === id)!;
      return sum + (amount * this.plainSeconds(maker)) / (maker.successChance ?? 1);
    }, task.seconds);
  }

  // --- What a quest asks for ---------------------------------------------------------------------

  /** What a quest from the board asks for. The first one is small, so that it doesn't take long. */
  private startGoals({ needs }: Quest): Goal[] {
    if (!this.isFirst()) return this.questGoals(needs);
    const minutes = needs.reduce((sum, need) => sum + ('minutes' in need ? need.minutes : 0), 0);
    const share = Math.min(1, FIRST_MINUTES / minutes);
    return this.goalsOf({
      needs: needs.map((need) =>
        'minutes' in need ? { ...need, minutes: need.minutes * share } : need,
      ),
    });
  }

  /**
   * What a quest from the valleys asks for. The player's bonuses make it bigger, but not by as much
   * as they help. The first goods are the best that the player can make, and the others are older.
   */
  questGoals(needs: Need[]): Goal[] {
    const timed = needs.reduce(
      (sum, need) => sum + ('minutes' in need && need.kind !== 'mana' ? need.minutes : 0),
      0,
    );
    const share = Math.min(SIZE_SHARES[sizeOf({ needs })], MOST_MINUTES / Math.max(1, timed));
    let kinds = 0;
    return needs.map((need) => {
      if (!('minutes' in need)) return this.goalFor(need);
      const isGoods = need.kind === 'work' || (need.kind === 'give' && need.form !== 'rare');
      const below = isGoods ? Math.min(MOST_TIERS_BELOW, kinds++) : 0;
      return this.softGoal({ ...need, minutes: need.minutes * share }, below);
    });
  }

  /** The goal for some work, made smaller for a player with many bonuses. */
  private softGoal(need: TimedNeed, below: number): Goal {
    if (need.kind === 'mana') return this.goalFor(need);
    const seconds = need.minutes * 60;
    if (need.kind === 'train') {
      const task = this.bestTask(need.skill);
      if (!task) return this.goalFor(need);
      const plain = (seconds / this.plainSeconds(task)) * (task.successChance ?? 1) * task.xp;
      return { amount: roundUp(soften(this.xpFor(need.skill, seconds), plain)), done: 0 };
    }
    const form = need.kind === 'give' ? need.form : formOf(need.skill);
    const task = this.goodsBelow(need.family, form, below);
    if (!task) return this.goalFor(need);
    const isRare = form === 'rare';
    const now = isRare
      ? this.game.successChance(task) * this.game.rareChance(task) * this.game.rareAmount()
      : this.yieldOf(task);
    const plainEach = (task.successChance ?? 1) * (isRare ? task.rare!.chance : 1);
    const wanted = soften(
      (seconds / this.secondsWithMaterials(task)) * now,
      (seconds / this.plainSeconds(task)) * plainEach,
    );
    const resource = isRare ? task.rare!.id : task.produces;
    const share = need.kind === 'give' ? MOST_OF_STORE : MOST_WORK_IN_STORE;
    const most = this.game.caps()[resource] * share;
    return { amount: roundUp(Math.min(wanted, most)), done: 0, resource };
  }

  /** What a part of a guild's or a festival's quests asks of the player now. */
  goalsOf({ needs }: Pick<Quest, 'needs'>): Goal[] {
    return needs.map((need) => this.goalFor(need));
  }

  private goalFor(need: Need): Goal {
    const goal = (amount: number, resource?: ResourceId): Goal =>
      resource ? { amount, done: 0, resource } : { amount, done: 0 };
    switch (need.kind) {
      case 'give': {
        const task = this.bestGoods(need.family, need.form) ?? this.firstGoods(need);
        const isRare = need.form === 'rare';
        const loops = (need.minutes * 60) / this.secondsWithMaterials(task);
        const each = isRare
          ? this.game.successChance(task) * this.game.rareChance(task) * this.game.rareAmount()
          : this.yieldOf(task);
        const id = isRare ? task.rare!.id : task.produces;
        const most = this.game.caps()[id] * MOST_OF_STORE;
        return goal(roundUp(Math.min(loops * each, most)), id);
      }
      case 'work': {
        const wanted = { family: need.family, form: formOf(need.skill) };
        const task = this.bestGoods(wanted.family, wanted.form) ?? this.firstGoods(wanted);
        const loops = (need.minutes * 60) / this.secondsWithMaterials(task);
        const most = this.game.caps()[task.produces] * MOST_WORK_IN_STORE;
        return goal(roundUp(Math.min(loops * this.yieldOf(task), most)), task.produces);
      }
      case 'train':
        return goal(roundUp(this.xpFor(need.skill, need.minutes * 60)));
      case 'mana':
        return goal(roundUp(this.manaRate() * need.minutes * 60));
      case 'learn': {
        const research = this.researchOf(need.research);
        const rank = this.game.ranks()[research.id];
        // Whoever knows all that they can has done this part already.
        return goal(rank > 0 && this.ranksInReach(research) === 0 ? rank : rank + 1);
      }
      case 'trip':
      case 'ritual':
        return goal(1);
      default:
        return goal(need.count);
    }
  }

  /**
   * Makes work smaller that no longer fits in its store. A save can be from before there was a limit, and
   * work in a full store doesn't count. Returns null if all of it fits.
   */
  fitWork(needs: (Need | null)[], goals: Goal[]): Goal[] | null {
    let hasChanged = false;
    const next = goals.map((goal, index) => {
      if (needs[index]?.kind !== 'work' || !goal.resource || goal.done >= goal.amount) return goal;
      const space = this.game.caps()[goal.resource];
      if (goal.amount <= space) return goal;
      hasChanged = true;
      const amount = roundUp(space * MOST_WORK_IN_STORE);
      return { ...goal, amount, done: Math.min(goal.done, amount) };
    });
    return hasChanged ? next : null;
  }

  /** The first goods of a kind, for a player who can't make them yet. */
  private firstGoods({ family, form }: { family: string; form: GoodsForm }): Task {
    return this.game.tasks.find((task) => task.family === family && isForm(task, form))!;
  }

  /** The XP that the player's best work in a skill gives in some time. */
  private xpFor(skill: SkillId, seconds: number): number {
    const task = this.bestTask(skill) ?? this.game.tasks.find((each) => each.skill === skill)!;
    return (
      (seconds / this.secondsWithMaterials(task)) *
      this.game.successChance(task) *
      this.game.taskXp(task)
    );
  }

  private manaRate(): number {
    return Math.max(LEAST_MANA_RATE, this.game.rate('mana'));
  }

  /**
   * Works the goals out again after a rewrite, because the player starts from the first materials.
   * What they have done stays done. A need that this telling makes impossible asks for nothing, so it
   * counts as done. It keeps the share that they had, from 0 to 1, for when it's possible again.
   */
  private regrade(): void {
    this.quests.isStale.set(false);
    this.quests.active.update((active) =>
      active.map(({ id, goals }) => {
        const { needs } = questOf(id);
        return {
          id,
          goals: this.questGoals(needs).map((goal, index) => {
            const { amount, done } = goals[index];
            const share = amount > 0 ? Math.min(1, done / amount) : done;
            if (this.isBlocked(needs[index])) return { amount: 0, done: share };
            return { ...goal, done: Math.floor(goal.amount * share) };
          }),
        };
      }),
    );
  }

  // --- How far the player is ---------------------------------------------------------------------

  /** How much of a goal the player has. */
  have(need: Need, goal: Goal): number {
    if (need.kind === 'give') return Math.floor(this.game.amounts()[goal.resource!]);
    if (need.kind === 'learn') return this.game.ranks()[need.research];
    return goal.done;
  }

  /** Whether the player has done everything on a list. */
  isDone(needs: Need[], goals: Goal[]): boolean {
    return goals.every((goal, index) => this.have(needs[index], goal) >= goal.amount);
  }

  canFinish({ id, goals }: ActiveQuest): boolean {
    return !this.quests.isStale() && this.isDone(questOf(id).needs, goals);
  }

  /** How far the player is with everything on a list, from 0 to 1. Every goal weighs the same. */
  progress(needs: Need[], goals: Goal[]): number {
    const shares = goals.map((goal, index) =>
      goal.amount > 0 ? Math.min(1, this.have(needs[index], goal) / goal.amount) : 1,
    );
    return shares.reduce((sum, share) => sum + share, 0) / shares.length;
  }

  /** What the player hands over at the end. */
  goodsOf(needs: Need[], goals: Goal[]): Amounts {
    return Object.fromEntries(
      goals
        .filter((_, index) => needs[index].kind === 'give')
        .map(({ resource, amount }) => [resource!, amount]),
    );
  }

  // --- What the player taps ----------------------------------------------------------------------

  accept(id: string): void {
    const quest = questOf(id);
    if (this.quests.isFull() || !this.isPossible(quest)) return;
    this.quests.accept(id, this.startGoals(quest));
    this.game.addLog(`Quest taken on: ${quest.title}, for ${inText(quest.person.name)}.`);
    this.update();
    this.game.save();
  }

  /** Lets a chain wait, or sends away one that hasn't begun yet. */
  postpone(chain: QuestChain): void {
    this.chains.postpone(chain);
    this.update();
    this.game.save();
  }

  turnAway(id: string): void {
    this.quests.turnAway(id);
    this.update();
  }

  giveUp(id: string): void {
    this.quests.giveUp(id);
    this.game.addLog(`Quest given up: ${questOf(id).title}.`);
    this.update();
    this.game.save();
  }

  /** Hands in a quest. Returns it with what the player got, or null if it isn't done yet. */
  finish(id: string): FinishedQuest | null {
    const active = this.quests.active().find((each) => each.id === id);
    const quest = questOf(id);
    if (!active || !this.canFinish(active)) return null;
    if (!this.game.pay(this.goodsOf(quest.needs, active.goals))) return null;
    const reward = this.rewardFor(quest, true);
    const gained = this.textNow(reward);
    const chain = this.chains.endingWith(id);
    const isNew = !!chain && !this.chains.told().includes(chain.id);
    this.quests.finish(id);
    reward.take();
    const ending = chain && { chain, gained: this.endChain(chain, isNew) };
    const gift = this.quests.nextGift();
    this.totals.count('helped');
    this.momentum.add('request');
    this.game.thankWithWisp();
    this.feedback.gained(gained);
    this.game.addLog(`Quest done: ${quest.title}. ${gained}.`);
    if (this.quests.finished() % GIFT_EVERY === 0) this.tellOfGift(gift);
    this.bringChains(id);
    this.update();
    this.game.save();
    return ending ? { quest, gained, ending } : { quest, gained };
  }

  /**
   * Hands in the errand. It's too small to count as a quest: it brings no gift, chain, wisp or momentum,
   * or the quickest way to all of those would be errands.
   */
  finishErrand(): FinishedQuest | null {
    const errand = this.errand();
    if (!errand?.isReady || !this.game.pay(this.goodsOf(errand.quest.needs, errand.goals))) {
      return null;
    }
    const { quest } = errand;
    const reward = this.errandRewardFor(quest);
    const gained = this.textNow(reward);
    this.errands.clear();
    reward.take();
    this.totals.count('errands');
    this.feedback.gained(gained);
    this.game.addLog(`Errand done: ${quest.title}. ${gained}.`);
    this.game.save();
    return { quest, gained };
  }

  /** Sends the errand away. The next one comes after the usual wait. */
  refuseErrand(): void {
    this.errands.clear();
    this.game.save();
  }

  /** Gives the player what they get for a whole chain. */
  private endChain(chain: QuestChain, isNew: boolean): string {
    const reward = this.chainRewardFor(chain, isNew, true);
    const gained = this.textNow(reward);
    reward.take();
    this.feedback.gained(gained);
    this.game.addLog(`Story finished: ${chain.title}. ${gained}.`);
    this.game.celebrate('quest', `Story finished: ${chain.title}`, `${gained}.`, true);
    return gained;
  }

  /** After each quest, a new chain may begin, or an old one may go on. */
  private bringChains(finished: string): void {
    const isReady = this.quests.finished() >= QUESTS_BEFORE_CHAINS;
    for (const { chain, isNew } of this.chains.roll(finished, isReady, (quest) =>
      this.isPossible(quest),
    )) {
      const title = isNew ? `A new story: ${chain.title}` : `The story goes on: ${chain.title}`;
      const text = `See Quests on the Explore tab.`;
      this.game.addLog(`${title}. ${text}`);
      this.game.celebrate('quest', title, text);
    }
  }

  private tellOfGift({ id, amount }: Gift): void {
    const title = `${this.quests.finished()} quests done`;
    const text = `The valleys thank you with ${boonText(id, amount)}, permanently.`;
    this.game.addLog(`${title}. ${text}`);
    this.game.celebrate('quest', title, text, true);
  }

  // --- What the player gets ----------------------------------------------------------------------

  /**
   * What a quest gives now. A long one gives more than a short one. With `isTaken` the player gets it
   * now, so it says exactly how many leads there are, and not what the chance of another one is.
   */
  rewardFor(quest: QuestIdea, isTaken = false): Reward {
    const size = sizeOf(quest);
    const reward = this.rewardOf(quest.reward, QUEST_REWARDS[size], isTaken);
    if (size < 2) return reward;
    const seconds = LONG_LESSON_SECONDS * this.more();
    return this.both([reward, this.lesson(seconds, skillIn(quest.needs))]);
  }

  /** An errand gives a share of what a quick quest does. */
  private errandRewardFor({ reward }: ErrandIdea): Reward {
    return this.rewardOf(reward, larger(QUEST_REWARDS[0], ERRAND_SHARE), true);
  }

  festivalRewardFor(quest: QuestIdea, isTaken = false): Reward {
    return this.rewardOf(quest.reward, FESTIVAL_REWARDS[sizeOf(quest)], isTaken);
  }

  /** What the end of a chain gives, apart from what its last quest gives. */
  chainRewardFor(
    { id, rewards, memento }: QuestChain,
    isNew = !this.chains.told().includes(id),
    isTaken = false,
  ): Reward {
    const given = rewards.map((reward) => this.rewardOf(reward, CHAIN_REWARD, isTaken));
    if (!isNew) return this.both(given);
    const text = `${memento.name}: ${mementoText(memento)}, permanently`;
    // Finishing the chain is what brings the memento, so there is nothing to take here.
    return this.both([...given, { text, take: () => undefined }]);
  }

  /** What makes every reward larger. */
  private readonly more = computed(
    () => this.shaping.extra('quests') * (1 + this.delve.note('ledger')),
  );

  private rewardOf(reward: QuestReward, usual: RewardSize, isTaken: boolean): Reward {
    const [kind, detail] = reward.split('.');
    const more = this.more();
    const size = larger(usual, more);
    switch (kind) {
      case 'leads': {
        const { count: leads, text } = pieces(size.leads, 'lead', isTaken);
        return {
          text,
          take: () => {
            for (let count = 0; count < leads; count++) this.archaeology.bringLead();
          },
        };
      }
      case 'candles': {
        const { count, text } = pieces(size.candles, 'candle', isTaken);
        return {
          text,
          take: () => this.prestige.bringCandles(count),
        };
      }
      case 'footnotes': {
        const { count, text } = pieces(size.footnotes, 'footnote', isTaken);
        return {
          text,
          take: () => this.prestige.bringFootnotes(count),
        };
      }
      case 'shards': {
        const newest = RUINS.indexOf(this.archaeology.ruins().at(-1)!);
        return this.goods({ shards: Math.round(size.pots * potShards(newest)) });
      }
      case 'mana':
        return this.goods({ mana: roundUp(this.manaRate() * size.mana) });
      case 'goods': {
        const task = this.bestGoods(detail, 'raw')!;
        const loops = size.goods / this.game.loopSeconds(task);
        return this.goods({ [task.produces]: roundUp(loops * this.yieldOf(task)) });
      }
      case 'boon': {
        const id = detail as BoonId;
        const step = this.quests.boonStep(id, size.boon);
        const gain = this.quests.boonGain(id, step);
        return {
          text: `${boonText(id, gain)}, until you rewrite the myth`,
          take: () => this.quests.addBoon(id, step),
        };
      }
      case 'familiar': {
        const learner = this.familiars
          .party()
          .find(({ familiar }) => this.familiars.level(familiar.id) < MAX_FAMILIAR_LEVEL)?.familiar;
        if (!learner) break;
        return {
          text: `${size.learningText} worth of experience for ${inText(learner.name)}${
            more > 1 ? `, and ${Math.round((more - 1) * 100)}% more` : ''
          }`,
          take: () => this.familiars.learn(learner.id, size.learning),
        };
      }
    }
    // Also for whoever has no familiar left to teach.
    return this.lesson(size.xp);
  }

  /** What a reward gives if the player takes it now, with a note if it doesn't all fit. */
  textNow({ text, goods, parts }: Reward): string {
    if (parts) return parts.map((part) => this.textNow(part)).join('; ');
    return goods ? text + this.game.roomNote(goods) : text;
  }

  private goods(amounts: Amounts): Reward {
    const [{ id, amount }] = listAmounts(amounts);
    const name = id === 'mana' ? 'mana' : RESOURCE_NAMES[id];
    return {
      text: `+${formatAmount(amount, 'round')} ${name}`,
      goods: amounts,
      take: () => this.game.receive(amounts),
    };
  }

  /** One lesson, with no more in it than a reward can teach. */
  private lessonOf({ skill, seconds }: LessonIdea): Reward {
    const lesson = this.game.lessonFor(skill, roundUp(this.xpFor(skill, seconds)), seconds);
    return {
      text: this.game.lessonText(lesson),
      lesson: { skill, seconds },
      take: () => this.game.teach(lesson),
    };
  }

  /**
   * Several rewards together. Lessons for the same skill become one, or each of them could bring as
   * many levels as a reward can.
   */
  private both(parts: Reward[]): Reward {
    const lessons = new Map<SkillId, number>();
    for (const { lesson } of parts) {
      if (lesson) lessons.set(lesson.skill, (lessons.get(lesson.skill) ?? 0) + lesson.seconds);
    }
    const all = [
      ...parts.filter(({ lesson }) => !lesson),
      ...[...lessons].map(([skill, seconds]) => this.lessonOf({ skill, seconds })),
    ];
    return {
      text: all.map(({ text }) => text).join('; '),
      parts: all,
      take: () => all.forEach(({ take }) => take()),
    };
  }

  /** Some XP for a skill, or for the one that the player is worst at. */
  private lesson(seconds: number, skill?: SkillId): Reward {
    const levels = this.game.levels();
    const { id } =
      this.game.skills.find((each) => each.id === skill) ??
      this.game.skills.reduce((worst, each) =>
        levels[each.id].level < levels[worst.id].level ? each : worst,
      );
    return this.lessonOf({ skill: id, seconds });
  }
}

/** Between what somebody makes with all their bonuses, and what they would make without any. */
const soften = (now: number, plain: number): number =>
  now > plain ? plain * (now / plain) ** SOFTNESS : now;

const pickOne = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/** The same reward, with this many times as much of everything. */
const larger = (size: RewardSize, times: number): RewardSize =>
  times === 1
    ? size
    : {
        leads: size.leads * times,
        candles: size.candles * times,
        footnotes: size.footnotes * times,
        pots: size.pots * times,
        boon: size.boon * times,
        learning: size.learning * times,
        learningText: size.learningText,
        mana: size.mana * times,
        goods: size.goods * times,
        xp: size.xp * times,
      };

/** Things that only come whole. What is left over is the chance of another one: 2.8 is 2 and 80%. */
function pieces(amount: number, name: string, isTaken: boolean): { count: number; text: string } {
  const sure = Math.floor(amount + 1e-9);
  const chance = Math.round((amount - sure) * 100);
  const count = sure + (isTaken && Math.random() * 100 < chance ? 1 : 0);
  const text = count === 1 ? `+1 ${name}` : `+${count} ${name}s`;
  return {
    count,
    text: isTaken || chance === 0 ? text : `${text} (${chance}% chance of one more)`,
  };
}

/** The skill that a quest needs first, if it needs any. */
function skillIn(needs: Need[]): SkillId | undefined {
  for (const need of needs) {
    if ('skill' in need) return need.skill;
    if (need.kind !== 'give') continue;
    return MAKING_SKILLS[need.form] ?? FAMILIES.find(({ id }) => id === need.family)!.skill;
  }
  return undefined;
}

/** The goods that a skill makes. */
const formOf = (skill: SkillId): GoodsForm =>
  (Object.keys(MAKING_SKILLS) as GoodsForm[]).find((form) => MAKING_SKILLS[form] === skill) ??
  'raw';

const SECONDS = FAMILIES.flatMap((family) => TIERS.map((tier) => secondId(family, tier)));

/** Whether a task makes this kind of goods. Whoever gathers can also find something rare. */
function isForm({ skill, cost, produces }: Task, form: GoodsForm): boolean {
  if (form in MAKING_SKILLS) return skill === MAKING_SKILLS[form];
  const isSecond = (SECONDS as ResourceId[]).includes(produces);
  return !cost && isSecond === (form === 'second');
}

import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import {
  ACTIONS,
  Action,
  Amounts,
  BUILDINGS,
  Bonus,
  BonusId,
  ENCHANTMENTS,
  ENCHANTMENT_COST_GROWTH,
  Enchanted,
  Enchantment,
  IMPROVEMENT_COST,
  IMPROVEMENT_COST_GROWTH,
  IMPROVEMENT_STEP,
  ITEMS,
  Item,
  ItemId,
  MAGIC_UPGRADES,
  MAX_ENCHANTMENT_LEVEL,
  MAX_IMPROVEMENTS,
  RESEARCH,
  RESOURCES,
  Research,
  ResearchId,
  Resource,
  ResourceId,
  SKILLS,
  SLOTS,
  SkillId,
  SlotId,
  TASKS,
  Task,
  TaskId,
  Upgrade,
  UpgradeId,
  levelProgress,
  listAmounts,
  scaleAmounts,
} from './game.data';
import { SaveService } from './save.service';

/** What is written to local storage. */
interface SaveData {
  /**
   * Goes up if old saves ever need converting. Adding a field doesn't need that: load() uses the
   * start value for anything that an older save doesn't have.
   */
  version: 1;
  /** The moment the game had reached, in milliseconds since 1970. */
  savedAt: number;
  amounts: Record<ResourceId, number>;
  owned: Record<UpgradeId, number>;
  activeTaskId: TaskId | null;
  taskElapsed: number;
  xp: Record<SkillId, number>;
  researched: ResearchId[];
  crafted: ItemId[];
  equipped: Equipped;
  improvements: Record<ItemId, number>;
  enchanted: EnchantedItems;
}

/** The item in each slot, or null if the slot is empty. */
type Equipped = Record<SlotId, ItemId | null>;

/** The enchantment on each item that has one. */
type EnchantedItems = Partial<Record<ItemId, Enchanted>>;

const TICK_MS = 100;
const AUTOSAVE_MS = 10_000;
const MAX_LOG_LINES = 50;

const START_AMOUNTS = zeroForEach(RESOURCES);
const START_OWNED = zeroForEach([...MAGIC_UPGRADES, ...BUILDINGS]);
const START_XP = zeroForEach(SKILLS);
const START_EQUIPPED: Equipped = { hand: null, body: null, charm: null };
const START_IMPROVEMENTS = zeroForEach(ITEMS);
const START_LOG = 'A wisp drifts in from the dark...';

/** Holds all the game's state. Components read the signals and call methods such as buy(). */
@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly saves = inject(SaveService);

  readonly resources = RESOURCES;
  readonly skills = SKILLS;
  readonly upgrades = MAGIC_UPGRADES;
  readonly buildings = BUILDINGS;
  readonly actions = ACTIONS;
  readonly tasks = TASKS;
  readonly research = RESEARCH;
  readonly slots = SLOTS;
  readonly items = ITEMS;
  readonly enchantments = ENCHANTMENTS;

  // The player starts with nothing, so foraging for herbs is the only way to begin.
  readonly amounts = signal(START_AMOUNTS);
  readonly owned = signal(START_OWNED);
  readonly activeTaskId = signal<TaskId | null>(null);
  /** The active task's details. Angular works this out again whenever activeTaskId changes. */
  readonly activeTask = computed(
    () => this.tasks.find((task) => task.id === this.activeTaskId()) ?? null,
  );
  /** How much of the active task's current loop is done, from 0 up to the task's `seconds`. */
  readonly taskElapsed = signal(0);
  /** Total experience in each skill. */
  readonly xp = signal(START_XP);
  readonly researched = signal<ResearchId[]>([]);
  readonly crafted = signal<ItemId[]>([]);
  readonly equipped = signal(START_EQUIPPED);
  /** How many times each item has been improved. */
  readonly improvements = signal(START_IMPROVEMENTS);
  readonly enchanted = signal<EnchantedItems>({});
  readonly log = signal<string[]>([START_LOG]);

  /** Each skill's level, and how far it is towards the next one. */
  readonly levels = computed(() => ({
    foraging: levelProgress(this.xp().foraging),
    woodcutting: levelProgress(this.xp().woodcutting),
    mining: levelProgress(this.xp().mining),
  }));

  /**
   * What each kind of output is multiplied by: 1 plus the bonuses from finished research,
   * equipped items and their enchantments. Angular works this out again only when one of those changes.
   */
  readonly multipliers = computed(() => {
    const totals: Record<BonusId, number> = {
      magic: 1,
      herbalism: 1,
      gatherSpeed: 1,
      xp: 1,
      buildings: 1,
      rareFinds: 1,
    };
    const add = ({ id, amount }: Bonus) => (totals[id] += amount);
    for (const research of this.research) {
      if (this.isResearched(research)) add(research.bonus);
    }
    for (const item of this.items) {
      if (!this.isEquipped(item)) continue;
      add(this.itemBonus(item));
      const extra = this.enchantmentBonus(item);
      if (extra) add(extra);
    }
    return totals;
  });

  /** When the game last saved, in milliseconds since 1970. */
  readonly lastSaved = signal<number | null>(null);
  readonly saveFailed = signal(false);

  /** The moment the game has been played up to. */
  private lastTick = Date.now();

  constructor() {
    this.load();

    const ticker = setInterval(() => this.tick(), TICK_MS);
    const autosave = setInterval(() => this.save(), AUTOSAVE_MS);
    // Runs when the player closes the page or switches away from it. Phones often close a page in
    // the background without warning, so this is the last safe moment to save.
    const saveWhenHidden = () => {
      if (document.visibilityState === 'hidden') this.save();
    };
    document.addEventListener('visibilitychange', saveWhenHidden);

    inject(DestroyRef).onDestroy(() => {
      clearInterval(ticker);
      clearInterval(autosave);
      document.removeEventListener('visibilitychange', saveWhenHidden);
    });
  }

  save(): void {
    const data: SaveData = {
      version: 1,
      savedAt: this.lastTick,
      amounts: this.amounts(),
      owned: this.owned(),
      activeTaskId: this.activeTaskId(),
      taskElapsed: this.taskElapsed(),
      xp: this.xp(),
      researched: this.researched(),
      crafted: this.crafted(),
      equipped: this.equipped(),
      improvements: this.improvements(),
      enchanted: this.enchanted(),
    };
    const saved = this.saves.save(data);
    this.saveFailed.set(!saved);
    if (saved) this.lastSaved.set(Date.now());
  }

  /** Deletes all progress and starts a new game. */
  reset(): void {
    this.amounts.set(START_AMOUNTS);
    this.owned.set(START_OWNED);
    this.activeTaskId.set(null);
    this.taskElapsed.set(0);
    this.xp.set(START_XP);
    this.researched.set([]);
    this.crafted.set([]);
    this.equipped.set(START_EQUIPPED);
    this.improvements.set(START_IMPROVEMENTS);
    this.enchanted.set({});
    this.log.set([START_LOG]);
    this.save();
  }

  /** How much of a resource the player gains each second on average, for display. */
  rate(id: ResourceId): number {
    const task = this.activeTask();
    const fromTask = task?.produces === id ? task.producesAmount / this.loopSeconds(task) : 0;
    return this.upgradeRate(id) + fromTask;
  }

  /** How much of a resource the player's upgrades and buildings produce each second. */
  private upgradeRate(id: ResourceId): number {
    return [...this.upgrades, ...this.buildings]
      .filter((upgrade) => upgrade.produces === id)
      .reduce((total, upgrade) => total + this.output(upgrade) * this.owned()[upgrade.id], 0);
  }

  /** How much one of these produces each second, with bonuses. */
  output(upgrade: Upgrade): number {
    return upgrade.perSecond * this.multipliers()[upgrade.boostedBy];
  }

  /** The cost of the next one. */
  cost(upgrade: Upgrade): Amounts {
    return scaleAmounts(upgrade.baseCost, upgrade.costGrowth ** this.owned()[upgrade.id]);
  }

  canAfford(cost: Amounts): boolean {
    return listAmounts(cost).every(({ id, amount }) => this.amounts()[id] >= amount);
  }

  buy(upgrade: Upgrade): void {
    const cost = this.cost(upgrade);
    if (!this.pay(cost)) return;

    this.owned.update((owned) => ({ ...owned, [upgrade.id]: owned[upgrade.id] + 1 }));
    this.addLog(`Bought: ${upgrade.name} for ${describeAmounts(cost)}.`);
  }

  /** How much one click of an action produces, with bonuses. */
  actionOutput(action: Action): number {
    return action.producesAmount * (action.boostedBy ? this.multipliers()[action.boostedBy] : 1);
  }

  do(action: Action): void {
    if (!this.pay(action.cost)) return;

    const produced = this.actionOutput(action);
    this.add(action.produces, produced);
    this.addLog(
      `${action.name}: used ${describeAmounts(action.cost)}, made ${describeAmounts({ [action.produces]: produced })}.`,
    );
  }

  /** Whether the player's skills are high enough to have met this resource. */
  isRevealed({ unlock }: Resource): boolean {
    return !unlock || this.levels()[unlock.skill].level >= unlock.level;
  }

  isUnlocked(task: Task): boolean {
    return this.levels()[task.skill].level >= task.level;
  }

  /** How long one loop of a task takes, with bonuses. */
  loopSeconds(task: Task): number {
    return task.seconds / this.multipliers().gatherSpeed;
  }

  /** The chance of a rare find in each loop of a task, with bonuses. */
  rareChance(task: Task): number {
    return task.rareChance * this.multipliers().rareFinds;
  }

  isResearched(research: Research): boolean {
    return this.researched().includes(research.id);
  }

  learn(research: Research): void {
    if (this.isResearched(research) || !this.pay(research.cost)) return;

    this.researched.update((ids) => [...ids, research.id]);
    this.addLog(`Researched: ${research.name}.`);
  }

  isCrafted(item: Item): boolean {
    return this.crafted().includes(item.id);
  }

  isEquipped(item: Item): boolean {
    return this.equipped()[item.slot] === item.id;
  }

  /** Makes an item, and equips it if its slot is empty. */
  craft(item: Item): void {
    if (this.isCrafted(item) || !this.pay(item.cost)) return;

    this.crafted.update((ids) => [...ids, item.id]);
    this.addLog(`Crafted: ${item.name}.`);
    if (this.equipped()[item.slot] === null) this.toggleEquipped(item);
  }

  /** The item's base trait, with its improvements. */
  itemBonus({ id, bonus }: Item): Bonus {
    return { ...bonus, amount: bonus.amount * (1 + IMPROVEMENT_STEP * this.improvements()[id]) };
  }

  /** The item's name with its improvements, such as "Oak staff +3". */
  itemName({ id, name }: Item): string {
    const level = this.improvements()[id];
    return level > 0 ? `${name} +${level}` : name;
  }

  /** The cost of improving an item once more, or null if it can't get any better. */
  improveCost(item: Item): Amounts | null {
    const level = this.improvements()[item.id];
    if (level >= MAX_IMPROVEMENTS) return null;
    return scaleAmounts(item.cost, IMPROVEMENT_COST * IMPROVEMENT_COST_GROWTH ** level);
  }

  improve(item: Item): void {
    const cost = this.improveCost(item);
    if (!this.isCrafted(item) || !cost || !this.pay(cost)) return;

    this.improvements.update((levels) => ({ ...levels, [item.id]: levels[item.id] + 1 }));
    this.addLog(`Improved: ${this.itemName(item)}.`);
  }

  /** The extra bonus from the item's enchantment, or null if it has none. */
  enchantmentBonus(item: Item): Bonus | null {
    const current = this.enchanted()[item.id];
    const enchantment = this.enchantments.find(({ id }) => id === current?.id);
    if (!current || !enchantment) return null;
    return { ...enchantment.bonus, amount: enchantment.bonus.amount * current.level };
  }

  /** The name and level of the item's enchantment, such as "Power 2", or null if it has none. */
  enchantmentName(item: Item): string | null {
    const current = this.enchanted()[item.id];
    const enchantment = this.enchantments.find(({ id }) => id === current?.id);
    return current && enchantment ? `${enchantment.name} ${current.level}` : null;
  }

  /**
   * The level that an item would get from this enchantment. Using the same one again raises its
   * level, and a different one starts again from level 1.
   */
  nextEnchantmentLevel(item: Item, enchantment: Enchantment): number {
    const current = this.enchanted()[item.id];
    return current?.id === enchantment.id ? current.level + 1 : 1;
  }

  /** The cost of the next level, or null if the item already has the highest one. */
  enchantCost(item: Item, enchantment: Enchantment): Amounts | null {
    const level = this.nextEnchantmentLevel(item, enchantment);
    if (level > MAX_ENCHANTMENT_LEVEL) return null;
    return scaleAmounts(enchantment.baseCost, ENCHANTMENT_COST_GROWTH ** (level - 1));
  }

  /** Puts an enchantment on an item. An item holds one, so a different one replaces the old one. */
  enchant(item: Item, enchantment: Enchantment): void {
    const cost = this.enchantCost(item, enchantment);
    if (!this.isCrafted(item) || !cost || !this.pay(cost)) return;

    const level = this.nextEnchantmentLevel(item, enchantment);
    this.enchanted.update((all) => ({ ...all, [item.id]: { id: enchantment.id, level } }));
    this.addLog(`Enchanted: ${item.name} with ${enchantment.name} ${level}.`);
  }

  /** Equips a crafted item in place of whatever is in its slot, or takes it off if it is equipped. */
  toggleEquipped(item: Item): void {
    if (!this.isCrafted(item)) return;

    const removing = this.isEquipped(item);
    this.equipped.update((equipped) => ({ ...equipped, [item.slot]: removing ? null : item.id }));
    this.addLog(`${removing ? 'Took off' : 'Equipped'}: ${item.name}.`);
  }

  /** Starts a task, or stops it if it is active. Stopping loses the current loop's progress. */
  toggleTask(task: Task): void {
    if (!this.isUnlocked(task)) return;

    const stopping = this.activeTaskId() === task.id;
    this.activeTaskId.set(stopping ? null : task.id);
    this.taskElapsed.set(0);
    this.addLog(`${stopping ? 'Stopped' : 'Started'}: ${task.name}.`);
  }

  /** Loads the saved game, if there is one, then plays through the time the player was away. */
  private load(): void {
    // A save can be damaged or from an older version, so check each value before using it.
    const data = this.saves.load() as Partial<SaveData> | null;
    if (typeof data !== 'object' || data === null) return;

    this.amounts.set(readNumbers(START_AMOUNTS, data.amounts));
    this.owned.set(readNumbers(START_OWNED, data.owned));
    this.xp.set(readNumbers(START_XP, data.xp));
    this.researched.set(readIds(this.research, data.researched));
    this.crafted.set(readIds(this.items, data.crafted));
    const equipped = { ...START_EQUIPPED };
    for (const item of this.items) {
      if (this.isCrafted(item) && data.equipped?.[item.slot] === item.id) {
        equipped[item.slot] = item.id;
      }
    }
    this.equipped.set(equipped);
    const improvements = readNumbers(START_IMPROVEMENTS, data.improvements);
    const enchanted: EnchantedItems = {};
    for (const { id } of this.items) {
      improvements[id] = Math.min(Math.floor(improvements[id]), MAX_IMPROVEMENTS);
      const saved = data.enchanted?.[id];
      const enchantment = this.enchantments.find((each) => each.id === saved?.id);
      const level = Math.min(Math.floor(readNumber(saved?.level, 0)), MAX_ENCHANTMENT_LEVEL);
      if (enchantment && level > 0) enchanted[id] = { id: enchantment.id, level };
    }
    this.improvements.set(improvements);
    this.enchanted.set(enchanted);
    const task = this.tasks.find(({ id }) => id === data.activeTaskId);
    if (task && this.isUnlocked(task)) {
      this.activeTaskId.set(task.id);
      this.taskElapsed.set(readNumber(data.taskElapsed, 0) % task.seconds);
    }

    const before = this.amounts();
    const levelsBefore = this.levels();
    this.lastTick = readNumber(data.savedAt, Date.now());
    this.lastSaved.set(this.lastTick);
    const secondsAway = this.tick();
    if (secondsAway < 60) {
      this.log.set(['Welcome back.']);
      return;
    }
    const gains = this.resources
      .map(({ id, name }) => ({
        name,
        gained: Math.floor(this.amounts()[id]) - Math.floor(before[id]),
      }))
      .filter(({ gained }) => gained > 0)
      .map(({ name, gained }) => `+${gained.toLocaleString('en')} ${name}`);
    for (const { id, name } of this.skills) {
      const { level } = this.levels()[id];
      if (level > levelsBefore[id].level) gains.push(`${name} level ${level}`);
    }
    this.log.set([
      `Welcome back. You were away for ${describeTime(secondsAway)}: ${gains.join(', ') || 'nothing gained'}.`,
    ]);
  }

  /** Moves the game on to the present and returns how many seconds that took. */
  private tick(): number {
    // Use the real time passed, because browsers slow or pause timers in background tabs.
    // The clock can also be set back, and time must never run backwards.
    const now = Date.now();
    const seconds = Math.max(0, now - this.lastTick) / 1000;
    this.produce(seconds);
    this.work(seconds);
    this.lastTick = now;
    return seconds;
  }

  /** Moves the active task on. */
  private work(seconds: number): void {
    const task = this.activeTask();
    if (!task) return;

    // One tick can finish several loops, for example after the player was away.
    // Faster gathering makes this count up quicker, so changing equipment keeps the progress.
    const elapsed = this.taskElapsed() + seconds * this.multipliers().gatherSpeed;
    const loops = Math.floor(elapsed / task.seconds);
    if (loops > 0) {
      this.add(task.produces, loops * task.producesAmount);
      this.addXp(task.skill, loops * task.xp * this.multipliers().xp);
      this.findRares(task, loops);
    }
    this.taskElapsed.set(elapsed % task.seconds);
  }

  /** Gives the player any rare materials that turned up in some loops of a task. */
  private findRares(task: Task, loops: number): void {
    const rare = this.skills.find(({ id }) => id === task.skill)?.rare;
    // Math.random() is from 0 up to 1. For one loop with a 4% chance, 0.04 + random reaches 1 in 4
    // loops out of 100. For the many loops after a long time away, it gives the average number.
    const found = Math.floor(loops * this.rareChance(task) + Math.random());
    if (!rare || found === 0) return;
    this.add(rare, found);
    this.addLog(`A rare find: ${describeAmounts({ [rare]: found })}!`);
  }

  private addXp(skill: SkillId, amount: number): void {
    const levelBefore = this.levels()[skill].level;
    this.xp.update((xp) => ({ ...xp, [skill]: xp[skill] + amount }));
    const { level } = this.levels()[skill];
    if (level > levelBefore) {
      const name = this.skills.find(({ id }) => id === skill)?.name;
      this.addLog(`${name} is now level ${level}.`);
    }
  }

  private produce(seconds: number): void {
    for (const { id } of this.resources) this.add(id, this.upgradeRate(id) * seconds);
  }

  /** Takes a cost from the player's resources, or returns false if they can't afford it. */
  private pay(cost: Amounts): boolean {
    if (!this.canAfford(cost)) return false;
    for (const { id, amount } of listAmounts(cost)) this.add(id, -amount);
    return true;
  }

  private add(id: ResourceId, amount: number): void {
    this.amounts.update((amounts) => ({ ...amounts, [id]: amounts[id] + amount }));
  }

  private addLog(message: string): void {
    this.log.update((lines) => [message, ...lines].slice(0, MAX_LOG_LINES));
  }
}

/** Makes the starting values: { mana: 0, herbs: 0, ... }. */
function zeroForEach<K extends string>(list: { id: K }[]): Record<K, number> {
  return Object.fromEntries(list.map(({ id }) => [id, 0])) as Record<K, number>;
}

/** Describes amounts in words, such as "50 Mana, 15 Pine logs". */
function describeAmounts(amounts: Amounts): string {
  return listAmounts(amounts)
    .map(({ name, amount }) => `${amount.toLocaleString('en')} ${name}`)
    .join(', ');
}

/** Returns the ids of the things in the list that the save also has. */
function readIds<K extends string>(list: { id: K }[], saved: unknown): K[] {
  if (!Array.isArray(saved)) return [];
  return list.map(({ id }) => id).filter((id) => saved.includes(id));
}

/** Returns the value if it is a sensible number, or the fallback if it isn't. */
function readNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : fallback;
}

/** Copies the start values, replacing each one that the save has a sensible number for. */
function readNumbers<K extends string>(
  start: Record<K, number>,
  saved: unknown,
): Record<K, number> {
  const values = { ...start };
  const source = (saved ?? {}) as Partial<Record<K, unknown>>;
  for (const key of Object.keys(start) as K[]) values[key] = readNumber(source[key], start[key]);
  return values;
}

/** Describes a time in words, such as "5m" or "2h 10m". */
function describeTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

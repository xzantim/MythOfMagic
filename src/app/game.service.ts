import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { SaveService } from './save.service';

export type ResourceId = 'mana' | 'herbs';
export type UpgradeId = 'wisp';
export type ActionId = 'consume.herbs';
export type TaskId = 'forage.herbs';

export interface Resource {
  id: ResourceId;
  name: string;
}

export interface Upgrade {
  id: UpgradeId;
  name: string;
  /** Mana cost of the first one. Each one owned makes the next 15% dearer. */
  baseCost: number;
  produces: ResourceId;
  /** How much one of these produces each second. */
  perSecond: number;
}

/** Something the player clicks to turn one resource into another, once per click. */
export interface Action {
  id: ActionId;
  name: string;
  uses: ResourceId;
  usesAmount: number;
  produces: ResourceId;
  producesAmount: number;
}

/**
 * Something the player does over time. It repeats until the player stops it, and pays out at the
 * end of each loop. Only one task can be active at a time.
 */
export interface Task {
  id: TaskId;
  name: string;
  /** How long one loop takes. */
  seconds: number;
  produces: ResourceId;
  producesAmount: number;
}

/** What is written to local storage. */
interface SaveData {
  /** Goes up if the shape of the save ever changes, so that old saves can be converted. */
  version: 1;
  /** The moment the game had reached, in milliseconds since 1970. */
  savedAt: number;
  amounts: Record<ResourceId, number>;
  owned: Record<UpgradeId, number>;
  activeTaskId: TaskId | null;
  taskElapsed: number;
}

const COST_GROWTH = 1.15;
const TICK_MS = 100;
const AUTOSAVE_MS = 10_000;
const MAX_LOG_LINES = 50;

const START_AMOUNTS: Record<ResourceId, number> = { mana: 0, herbs: 0 };
const START_OWNED: Record<UpgradeId, number> = { wisp: 0 };
const START_LOG = 'A wisp drifts in from the dark...';

/** Holds all the game's state. Components read the signals and call methods such as buy(). */
@Injectable({ providedIn: 'root' })
export class GameService {
  private readonly saves = inject(SaveService);

  readonly resources: Resource[] = [
    { id: 'mana', name: 'Mana' },
    { id: 'herbs', name: 'Herbs' },
  ];

  readonly upgrades: Upgrade[] = [
    { id: 'wisp', name: 'Wisp', baseCost: 15, produces: 'mana', perSecond: 0.5 },
  ];

  readonly actions: Action[] = [
    {
      id: 'consume.herbs',
      name: 'Consume herbs',
      uses: 'herbs',
      usesAmount: 1,
      produces: 'mana',
      producesAmount: 5,
    },
  ];

  readonly tasks: Task[] = [
    {
      id: 'forage.herbs',
      name: 'Forage for herbs',
      seconds: 10,
      produces: 'herbs',
      producesAmount: 1,
    },
  ];

  // The player starts with nothing, so foraging for herbs is the only way to begin.
  readonly amounts = signal(START_AMOUNTS);
  readonly owned = signal(START_OWNED);
  readonly activeTaskId = signal<TaskId | null>(null);
  /** The active task's details. Angular works this out again whenever activeTaskId changes. */
  readonly activeTask = computed(
    () => this.tasks.find((task) => task.id === this.activeTaskId()) ?? null,
  );
  /** Seconds spent on the active task's current loop. */
  readonly taskElapsed = signal(0);
  readonly log = signal<string[]>([START_LOG]);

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
    this.log.set([START_LOG]);
    this.save();
  }

  /** How much of a resource the player gains each second on average, for display. */
  rate(id: ResourceId): number {
    const task = this.activeTask();
    const fromTask = task?.produces === id ? task.producesAmount / task.seconds : 0;
    return this.upgradeRate(id) + fromTask;
  }

  /** How much of a resource the player's upgrades produce each second. */
  private upgradeRate(id: ResourceId): number {
    return this.upgrades
      .filter((upgrade) => upgrade.produces === id)
      .reduce((total, upgrade) => total + upgrade.perSecond * this.owned()[upgrade.id], 0);
  }

  /** The mana cost of the next one. */
  cost(upgrade: Upgrade): number {
    return Math.ceil(upgrade.baseCost * COST_GROWTH ** this.owned()[upgrade.id]);
  }

  canAfford(upgrade: Upgrade): boolean {
    return this.amounts().mana >= this.cost(upgrade);
  }

  buy(upgrade: Upgrade): void {
    if (!this.canAfford(upgrade)) return;

    const cost = this.cost(upgrade);
    this.amounts.update((amounts) => ({ ...amounts, mana: amounts.mana - cost }));
    this.owned.update((owned) => ({ ...owned, [upgrade.id]: owned[upgrade.id] + 1 }));
    this.addLog(`You bought a ${upgrade.name} for ${cost} mana.`);
  }

  canDo(action: Action): boolean {
    return this.amounts()[action.uses] >= action.usesAmount;
  }

  do(action: Action): void {
    if (!this.canDo(action)) return;

    this.add(action.uses, -action.usesAmount);
    this.add(action.produces, action.producesAmount);
    this.addLog(
      `${action.name}: -${action.usesAmount} ${action.uses}, +${action.producesAmount} ${action.produces}.`,
    );
  }

  /** Starts a task, or stops it if it is active. Stopping loses the current loop's progress. */
  toggleTask(task: Task): void {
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
    const task = this.tasks.find(({ id }) => id === data.activeTaskId);
    if (task) {
      this.activeTaskId.set(task.id);
      this.taskElapsed.set(readNumber(data.taskElapsed, 0) % task.seconds);
    }

    const before = this.amounts();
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
    const elapsed = this.taskElapsed() + seconds;
    const loops = Math.floor(elapsed / task.seconds);
    if (loops > 0) this.add(task.produces, loops * task.producesAmount);
    this.taskElapsed.set(elapsed % task.seconds);
  }

  private produce(seconds: number): void {
    for (const { id } of this.resources) this.add(id, this.upgradeRate(id) * seconds);
  }

  private add(id: ResourceId, amount: number): void {
    this.amounts.update((amounts) => ({ ...amounts, [id]: amounts[id] + amount }));
  }

  private addLog(message: string): void {
    this.log.update((lines) => [message, ...lines].slice(0, MAX_LOG_LINES));
  }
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

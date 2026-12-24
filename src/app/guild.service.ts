import { Injectable, computed, signal } from '@angular/core';
import {
  GUILDS,
  GuildId,
  GuildNeed,
  GuildPart,
  MOST_PART_RANKS,
  PARTS,
  guildOf,
} from './guilds.data';
import { Effects, combineEffects } from './paths.data';
import { Doing, Goal, countGoals, readGoals } from './quest.service';
import { Gift, Need, boonFactor } from './quests.data';

/** The part of the quest line that the player is on, with its goals in numbers. */
export interface ActivePart {
  /** For each thing that it asks for, whether the player does something else instead. */
  instead: boolean[];
  goals: Goal[];
}

export interface GuildData {
  guild: GuildId | null;
  part: number;
  active: ActivePart | null;
  ranks: Record<GuildId, number[]>;
  lines: Record<GuildId, number>;
}

/** Makes something for each guild. */
const forEachGuild = <T>(make: (id: GuildId) => T): Record<GuildId, T> =>
  Object.fromEntries(GUILDS.map(({ id }) => [id, make(id)])) as Record<GuildId, T>;

/** What a part asks for in this telling. */
export const needsOf = ({ needs }: { needs: GuildNeed[] }, instead: boolean[]): Need[] =>
  needs.map((each, index) => (instead[index] && each.instead ? each.instead : each.need));

/**
 * The guild that the player has joined in this telling, and what the guilds have ever given them.
 * Like QuestService, this only keeps count. GuildPlanner knows the rest of the game.
 */
@Injectable({ providedIn: 'root' })
export class GuildService {
  /** The guild of this telling. The player can't change it until they rewrite the myth. */
  readonly guild = signal<GuildId | null>(null);
  /** How many parts of its quest line the player has finished in this telling. */
  readonly part = signal(0);
  /** The part that they are on, or null while it hasn't opened yet. */
  readonly active = signal<ActivePart | null>(null);
  /** How often the player has earned the bonus of each part, in all tellings together. */
  readonly ranks = signal(forEachGuild(() => Array<number>(PARTS).fill(0)));
  /** How often they have finished each whole quest line. */
  readonly lines = signal(forEachGuild(() => 0));

  readonly current = computed(() => {
    const id = this.guild();
    return id && guildOf(id);
  });
  /** The part to do now or next, or null without a guild, or with nothing left to do. */
  readonly currentPart = computed<GuildPart | null>(
    () => this.current()?.parts.at(this.part()) ?? null,
  );
  readonly isLineDone = computed(() => this.part() === PARTS);
  readonly needs = computed<Need[]>(() => {
    const part = this.currentPart();
    const active = this.active();
    return part && active ? needsOf(part, active.instead) : [];
  });

  /** The bonuses from every part that the player has ever finished. */
  readonly effects = computed<Partial<Effects>>(() =>
    combineEffects(
      GUILDS.flatMap(({ id, parts }) =>
        parts.map(({ bonus }, index) => {
          const { amount } = this.earned(bonus, this.ranks()[id][index]);
          return { [bonus.id]: boonFactor(bonus.id, amount) };
        }),
      ),
    ),
  );

  /** What a bonus has grown to after so many times. */
  earned({ id, amount }: Gift, times: number): Gift {
    return { id, amount: amount * times };
  }

  /** Whether a part can still give its bonus. */
  canEarn(guild: GuildId, part: number): boolean {
    return this.ranks()[guild][part] < MOST_PART_RANKS;
  }

  join(id: GuildId): void {
    if (!this.guild()) this.guild.set(id);
  }

  /** Opens the next part, with what it asks for. */
  open(active: ActivePart): void {
    if (this.currentPart()) this.active.set(active);
  }

  /** Counts something that the player has done, if the part asks for it. */
  count(done: Doing, amount = 1): void {
    const active = this.active();
    if (!active) return;
    const goals = countGoals(this.needs(), active.goals, done, amount);
    if (goals) this.active.set({ ...active, goals });
  }

  /** Finishes the part that the player is on, which gives its bonus. */
  finish(): void {
    const id = this.guild();
    if (!id || !this.active()) return;
    const part = this.part();
    if (this.canEarn(id, part)) {
      this.ranks.update((ranks) => ({
        ...ranks,
        [id]: ranks[id].map((rank, index) => (index === part ? rank + 1 : rank)),
      }));
    }
    this.active.set(null);
    this.part.set(part + 1);
    if (this.isLineDone()) this.lines.update((lines) => ({ ...lines, [id]: lines[id] + 1 }));
  }

  /** Starts a new telling: the player leaves their guild, and keeps what it gave them. */
  startTelling(): void {
    this.guild.set(null);
    this.part.set(0);
    this.active.set(null);
  }

  save(): GuildData {
    return {
      guild: this.guild(),
      part: this.part(),
      active: this.active(),
      ranks: this.ranks(),
      lines: this.lines(),
    };
  }

  load(saved: Partial<GuildData> | null | undefined): void {
    this.guild.set(GUILDS.find(({ id }) => id === saved?.guild)?.id ?? null);
    this.part.set(this.guild() ? readCount(saved?.part, PARTS) : 0);
    const part = this.currentPart();
    const active = saved?.active;
    if (part && active && Array.isArray(active.goals)) {
      const instead = part.needs.map((_, index) => active.instead?.[index] === true);
      this.active.set({ instead, goals: readGoals(needsOf(part, instead), active.goals) });
    } else {
      this.active.set(null);
    }
    this.ranks.set(
      forEachGuild((id) =>
        Array.from({ length: PARTS }, (_, index) =>
          readCount(saved?.ranks?.[id]?.[index], MOST_PART_RANKS),
        ),
      ),
    );
    this.lines.set(forEachGuild((id) => readCount(saved?.lines?.[id])));
  }
}

/** Reads a whole number from a save, or 0 if there is no sensible one. */
function readCount(value: unknown, max = Number.MAX_SAFE_INTEGER): number {
  return typeof value === 'number' && value >= 0 ? Math.min(Math.floor(value), max) : 0;
}

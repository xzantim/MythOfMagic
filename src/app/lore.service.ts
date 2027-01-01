import { Injectable, computed, inject, signal } from '@angular/core';
import type { Ruin, RuinId } from './archaeology.data';
import { GuildService } from './guild.service';
import { ALL_GUILDS_CHAPTER, ALL_GUILDS_STORY_ID, GUILDS, storyId, topicId } from './guilds.data';
import {
  DIGS_PER_TEXT,
  LostTitle,
  RUIN_TEXTS,
  RUNE_TEXTS,
  STRAY_TEXTS,
  StrayText,
  TOOL_TEXTS,
} from './lore.data';
import { MAKERS } from './makers.data';
import { StoryService } from './story.service';
import { TotalsService } from './totals.service';

/** What a save holds about the lost texts. The strays follow from the totals. */
export interface LoreData {
  dug: Partial<Record<RuinId, number>>;
  read: string[];
}

const COUNTED_STRAYS = [...RUNE_TEXTS, ...STRAY_TEXTS];
const ALL_STRAYS = [...COUNTED_STRAYS, ...TOOL_TEXTS];
const DUG_TEXTS = RUIN_TEXTS.flatMap(({ texts }) => texts);
/** One story for each part of a guild's quest line, and one for the player who has finished them all. */
const GUILD_STORY_IDS = [
  ...GUILDS.flatMap(({ id, parts }) => parts.map((_, index) => storyId(id, index))),
  ALL_GUILDS_STORY_ID,
];
export const GUILD_STORY_COUNT = GUILD_STORY_IDS.length;
/** How many texts the collection book wants, from the ruins and everywhere else. */
export const TEXT_COUNT = DUG_TEXTS.length + COUNTED_STRAYS.length + GUILD_STORY_COUNT;
/** Everything that a save can say the player has read. */
const READABLE_IDS = [
  ...[...DUG_TEXTS, ...ALL_STRAYS, ...MAKERS.map(({ page }) => page)].map(({ id }) => id),
  ...GUILD_STORY_IDS,
  ...GUILDS.flatMap(({ id, topics }) => topics.map((topic) => topicId(id, topic.id))),
];

/** The texts that the earlier makers left behind. They stay when the player rewrites the myth. */
@Injectable({ providedIn: 'root' })
export class LoreService {
  private readonly totals = inject(TotalsService).totals;
  private readonly guilds = inject(GuildService);
  private readonly story = inject(StoryService);

  /** How many texts the player has dug up in each ruin. They come in order. */
  private readonly dug = signal<Partial<Record<RuinId, number>>>({});
  private readonly read = signal<string[]>([]);

  readonly total = TEXT_COUNT;
  /** The texts that turned up outside the ruins. Nothing it goes by goes down, so neither does this. */
  readonly strays = computed(
    () =>
      ALL_STRAYS.filter(
        ({ id, goal, ruin }) =>
          this.totals()[goal.total] >= goal.amount &&
          // Whoever has read one before it had to wait for its maker keeps it.
          (!ruin || (this.dug()[ruin] ?? 0) > 0 || !this.isNew({ id })),
      ),
    // The totals change ten times a second, but this only counts as a change when a text is added.
    { equal: (before, after) => before.length === after.length },
  );
  /** Every text that one of the makers left, from the ruins and elsewhere. */
  readonly found = computed<LostTitle[]>(() => [
    ...RUIN_TEXTS.flatMap(({ ruin }) => this.from(ruin)),
    ...this.strays(),
  ]);
  /**
   * The ids of the stories that the guilds have told. They follow from the parts that the player has
   * finished. The words are a big file of their own, so this doesn't have them.
   */
  readonly guildStories = computed(() => {
    const ranks = this.guilds.ranks();
    const isAllDone = Object.values(this.guilds.lines()).every((lines) => lines > 0);
    // Whoever has read it before it had to wait keeps it.
    const isTold =
      this.story.finished() >= ALL_GUILDS_CHAPTER || !this.isNew({ id: ALL_GUILDS_STORY_ID });
    return [
      ...GUILDS.flatMap(({ id }) =>
        ranks[id].flatMap((times, index) => (times > 0 ? [storyId(id, index)] : [])),
      ),
      ...(isAllDone && isTold ? [ALL_GUILDS_STORY_ID] : []),
    ];
  });
  /** How many of those that the collection book wants the player has. */
  readonly count = computed(
    () =>
      this.found().filter((text) => !TOOL_TEXTS.some(({ id }) => id === text.id)).length +
      this.guildStories().length,
  );
  readonly hasNew = computed(
    () =>
      this.found().some((text) => this.isNew(text)) ||
      this.guildStories().some((id) => this.isNew({ id })),
  );

  /** The texts that the player has from one ruin. */
  from(ruin: RuinId): LostTitle[] {
    const { texts } = RUIN_TEXTS.find((each) => each.ruin === ruin)!;
    return texts.slice(0, this.dug()[ruin] ?? 0);
  }

  isNew({ id }: { id: string }): boolean {
    return !this.read().includes(id);
  }

  markRead(text: { id: string }): void {
    if (this.isNew(text)) this.read.update((ids) => [...ids, text.id]);
  }

  /**
   * Looks for a text in a dig. A new ruin always has one. After that the crew first goes back over what
   * came out of the older ones, so that each maker's story ends before too many others have begun, and
   * nobody has to return to a ruin that they have finished with.
   */
  dig(ruin: RuinId, ruins: Ruin[]): LostTitle | null {
    const isFirstHere = !this.dug()[ruin];
    const places = isFirstHere ? [ruin] : [...ruins.map(({ id }) => id), ruin];
    const place = places.find((id) => this.missing(id) > 0);
    if (!place) return null;
    const have = this.dug()[place] ?? 0;
    if (!isFirstHere && Math.random() >= 1 / DIGS_PER_TEXT) return null;
    this.dug.update((dug) => ({ ...dug, [place]: have + 1 }));
    return this.from(place).at(-1)!;
  }

  /** How many texts are still in the ground in one ruin. */
  missing(ruin: RuinId): number {
    const { texts } = RUIN_TEXTS.find((each) => each.ruin === ruin)!;
    return texts.length - this.from(ruin).length;
  }

  save(): LoreData {
    return { dug: this.dug(), read: this.read() };
  }

  /** Reads a save. Older ones have nothing here, so their next digs find the texts. */
  load(saved: Partial<LoreData> | null | undefined): void {
    this.dug.set(
      Object.fromEntries(
        RUIN_TEXTS.map(({ ruin, texts }) => {
          const count = Number(saved?.dug?.[ruin]);
          return [ruin, count > 0 ? Math.min(Math.floor(count), texts.length) : 0];
        }),
      ),
    );
    const read: unknown = saved?.read;
    this.read.set(READABLE_IDS.filter((id) => Array.isArray(read) && read.includes(id)));
  }
}

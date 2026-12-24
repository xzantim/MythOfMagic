import { Injectable, computed, inject, signal } from '@angular/core';
import type { Ruin, RuinId } from './archaeology.data';
import {
  DIGS_PER_TEXT,
  LostText,
  RUIN_TEXTS,
  RUNE_TEXTS,
  STRAY_TEXTS,
  StrayText,
} from './lore.data';
import { MAKERS } from './makers.data';
import { TotalsService } from './totals.service';

/** What a save holds about the lost texts. The strays follow from the totals. */
export interface LoreData {
  dug: Partial<Record<RuinId, number>>;
  read: string[];
}

const ALL_STRAYS = [...RUNE_TEXTS, ...STRAY_TEXTS];
const DUG_TEXTS = RUIN_TEXTS.flatMap(({ texts }) => texts);

/** The texts that the earlier makers left behind. They stay when the player rewrites the myth. */
@Injectable({ providedIn: 'root' })
export class LoreService {
  private readonly totals = inject(TotalsService).totals;

  /** How many texts the player has dug up in each ruin. They come in order. */
  private readonly dug = signal<Partial<Record<RuinId, number>>>({});
  private readonly read = signal<string[]>([]);

  readonly total = DUG_TEXTS.length + ALL_STRAYS.length;
  /** The texts that turned up outside the ruins. The totals never go down, so neither does this. */
  readonly strays = computed(
    () => ALL_STRAYS.filter(({ goal }) => this.totals()[goal.total] >= goal.amount),
    // The totals change ten times a second, but this only counts as a change when a text is added.
    { equal: (before, after) => before.length === after.length },
  );
  readonly found = computed<LostText[]>(() => [
    ...RUIN_TEXTS.flatMap(({ ruin }) => this.from(ruin)),
    ...this.strays(),
  ]);
  readonly hasNew = computed(() => this.found().some((text) => this.isNew(text)));

  /** The texts that the player has from one ruin. */
  from(ruin: RuinId): LostText[] {
    const { texts } = RUIN_TEXTS.find((each) => each.ruin === ruin)!;
    return texts.slice(0, this.dug()[ruin] ?? 0);
  }

  isNew({ id }: LostText): boolean {
    return !this.read().includes(id);
  }

  markRead(text: LostText): void {
    if (this.isNew(text)) this.read.update((ids) => [...ids, text.id]);
  }

  /**
   * Looks for a text in a dig. Once a ruin has no more, the crew goes back over what came out of the
   * older ones, so nobody has to return to a ruin that they have finished with.
   */
  dig(ruin: RuinId, ruins: Ruin[]): LostText | null {
    const places = [ruin, ...ruins.map(({ id }) => id)];
    const place = places.find((id) => this.missing(id) > 0);
    if (!place) return null;
    const have = this.dug()[place] ?? 0;
    const isFirstHere = place === ruin && have === 0;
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
    const known = [...DUG_TEXTS, ...ALL_STRAYS, ...MAKERS.map(({ page }) => page)].map(
      ({ id }) => id,
    );
    this.read.set(known.filter((id) => Array.isArray(read) && read.includes(id)));
  }
}

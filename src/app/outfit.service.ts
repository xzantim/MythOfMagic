import { Injectable, computed, signal } from '@angular/core';
import { ITEMS, Item, ItemId, SKILLS, SkillId } from './game.data';

/** A set of clothes and rings that the player has saved. */
export interface Outfit {
  id: number;
  name: string;
  /** What the player wore when they saved it, rings included. */
  items: ItemId[];
  /** The kinds of task that it goes on for by itself. No other outfit has the same ones. */
  skills: SkillId[];
  /**
   * Whether it comes from this telling. After a rewrite the items themselves are gone, so then only
   * their kinds count.
   */
  isFresh: boolean;
}

/** What a save holds about the outfits. */
export interface OutfitData {
  outfits: Outfit[];
  /** The id of the outfit for bad dreams. */
  forDreams: number | null;
  /** The id of the outfit for the Long Stair. */
  forStair: number | null;
}

export const MOST_OUTFITS = 6;
export const LONGEST_OUTFIT_NAME = 20;

/** Two items of the same kind do the same thing, only one does it better. */
export const kindOf = ({ line, slot, bonus, drawback }: Item): string =>
  slot === 'finger' ? `${line}/${bonus.id}/${drawback?.id ?? ''}` : line;

/**
 * The outfits that the player has saved. All of them stay when they rewrite the myth. GameService
 * works out which items an outfit means, and puts them on.
 */
@Injectable({ providedIn: 'root' })
export class OutfitService {
  readonly outfits = signal<Outfit[]>([]);
  readonly isFull = computed(() => this.outfits().length >= MOST_OUTFITS);
  private readonly forDreamsId = signal<number | null>(null);
  /** The outfit that the player wears in bad dreams, or null for what they have on anyway. */
  readonly forDreams = computed(
    () => this.outfits().find(({ id }) => id === this.forDreamsId()) ?? null,
  );

  private readonly forStairId = signal<number | null>(null);
  /** The same for the Long Stair. */
  readonly forStair = computed(
    () => this.outfits().find(({ id }) => id === this.forStairId()) ?? null,
  );

  add(items: ItemId[]): void {
    if (this.isFull() || items.length === 0) return;
    const ids = this.outfits().map(({ id }) => id);
    const id = Math.max(0, ...ids) + 1;
    const names = this.outfits().map(({ name }) => name);
    let number = 1;
    while (names.includes(`Outfit ${number}`)) number++;
    const outfit = { id, name: `Outfit ${number}`, items, skills: [], isFresh: true };
    this.outfits.update((all) => [...all, outfit]);
  }

  private change(id: number, change: Partial<Outfit>): void {
    this.outfits.update((all) =>
      all.map((each) => (each.id === id ? { ...each, ...change } : each)),
    );
  }

  /** Saves other items under the same name. */
  replace({ id }: Outfit, items: ItemId[]): void {
    if (items.length > 0) this.change(id, { items, isFresh: true });
  }

  /** Without a name, the outfit keeps the old one. */
  rename({ id, name }: Outfit, wanted: string): void {
    this.change(id, { name: wanted.trim().slice(0, LONGEST_OUTFIT_NAME) || name });
  }

  remove(outfit: Outfit): void {
    this.outfits.update((all) => all.filter(({ id }) => id !== outfit.id));
    // The next outfit can get the same id, and nobody chose that one for a fight.
    if (this.forDreamsId() === outfit.id) this.forDreamsId.set(null);
    if (this.forStairId() === outfit.id) this.forStairId.set(null);
  }

  /** Links an outfit to a kind of task, or stops that. It takes the task from any other outfit. */
  toggleSkill(outfit: Outfit, skill: SkillId): void {
    this.outfits.update((all) =>
      all.map((each) => {
        const others = each.skills.filter((id) => id !== skill);
        const isChosen = each.id === outfit.id && !each.skills.includes(skill);
        const skills = SKILLS.map(({ id }) => id).filter(
          (id) => others.includes(id) || (isChosen && id === skill),
        );
        return { ...each, skills };
      }),
    );
  }

  forSkill(skill: SkillId): Outfit | null {
    return this.outfits().find(({ skills }) => skills.includes(skill)) ?? null;
  }

  wearInDreams(id: number | null): void {
    this.forDreamsId.set(id);
  }

  wearOnStair(id: number | null): void {
    this.forStairId.set(id);
  }

  /** After a rewrite, only the kinds of the items count. */
  startTelling(): void {
    this.outfits.update((all) => all.map((outfit) => ({ ...outfit, isFresh: false })));
  }

  save(): OutfitData {
    return {
      outfits: this.outfits(),
      forDreams: this.forDreams()?.id ?? null,
      forStair: this.forStair()?.id ?? null,
    };
  }

  /** Reads a save, without anything that isn't right in it. Older ones have nothing here. */
  load(saved: Partial<OutfitData> | null | undefined): void {
    this.outfits.set([]);
    const known = new Set<unknown>(ITEMS.map(({ id }) => id));
    const taken = new Set<SkillId>();
    const list: Partial<Outfit>[] = Array.isArray(saved?.outfits) ? saved.outfits : [];
    for (const each of list) {
      const { id, name } = each ?? {};
      const items = Array.isArray(each?.items) ? each.items.filter((item) => known.has(item)) : [];
      const isNew = !this.outfits().some((outfit) => outfit.id === id);
      if (!Number.isInteger(id) || !isNew || typeof name !== 'string') continue;
      if (items.length === 0 || this.isFull()) continue;
      const wanted: unknown[] = Array.isArray(each.skills) ? each.skills : [];
      const skills = SKILLS.map((skill) => skill.id).filter(
        (skill) => wanted.includes(skill) && !taken.has(skill),
      );
      for (const skill of skills) taken.add(skill);
      const outfit: Outfit = {
        id: id!,
        name: name.slice(0, LONGEST_OUTFIT_NAME),
        items: [...new Set(items)],
        skills,
        isFresh: each.isFresh === true,
      };
      this.outfits.update((all) => [...all, outfit]);
    }
    this.forDreamsId.set(typeof saved?.forDreams === 'number' ? saved.forDreams : null);
    this.forStairId.set(typeof saved?.forStair === 'number' ? saved.forStair : null);
  }
}

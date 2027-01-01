import { Injectable, computed, signal } from '@angular/core';
import {
  BookStart,
  FIRST_START,
  FULL_SCORE,
  GIFTS_PER_SEAL,
  GOD_OF,
  GOOD_WEATHER,
  SEAT_EFFECTS,
  SEAT_IDS,
  STRENGTH_NEEDED,
  SeatId,
  WEATHER_SKILLS,
  WeatherSkill,
  pantheonEffects,
  xpNeededWith,
  strengthFrom,
} from './divinity.data';
import { SkillId } from './game.data';
import { Effects } from './paths.data';
import { GIFTS_TO_CHOOSE, SEAL_GIFT_IDS, SealGiftId, WIDER_TABLE } from './seal-gifts.data';

/** A book that the player has passed on, and the god that they became in it. */
export interface PastBook {
  /** The name of the god, or nothing if the player didn't give them one. */
  name: string;
  /** How strong the god is. */
  score: number;
  /** Where they sit, or null for a book from before there were seats, until the player chooses one. */
  seat: SeatId | null;
}

/** Someone who has a seat in the lodge. */
export interface God {
  seat: SeatId;
  name: string;
  strength: number;
}

/** What a save holds about divinity. */
export interface DivinityData {
  past: PastBook[];
  start: BookStart;
  feats: number;
  seen: number;
  pagesRead: number;
  gifts: SealGiftId[];
  offer: SealGiftId[];
  lampsLit: boolean;
  weather: WeatherSkill;
}

/** What older saves have here too. */
interface OlderData {
  lodge?: { lamps?: number };
}
/** How many lamps the tenth circle had while the lodge sold them. */
const OLD_LAMPS = 5;
/** Longer names than this can't come from the game. */
export const LONGEST_GOD = 24;

/**
 * The books that the player has passed on, the gods that they became, and what they have finished in
 * the book they are in now. It knows nothing about the rest of the game, because several other
 * services need it.
 */
@Injectable({ providedIn: 'root' })
export class DivinityService {
  /** The books that the player has passed on, the oldest first. */
  readonly past = signal<PastBook[]>([]);
  /** How things stood when this book began. */
  readonly start = signal(FIRST_START);
  /** How many challenges and tellings of earlier makers the player has finished in this book. */
  readonly feats = signal(0);
  /** How many Wakings there had been when the player last looked at the lodge. */
  readonly seen = signal(0);
  /** How many of the pages by new gods the player has seen on the Story tab. */
  readonly pagesRead = signal(0);
  /** The gifts that the player has chosen at the seals of this book, the oldest first. */
  readonly gifts = signal<SealGiftId[]>([]);
  /** The gifts that they can choose from now. Empty while there is no seal without one. */
  readonly offer = signal<SealGiftId[]>([]);
  /** Whether the player had lit all the lamps in this book, when that still opened the tenth circle. */
  readonly lampsLit = signal(false);
  /** The skill that the weather suits, which only counts with the god of Weather. */
  readonly weather = signal<WeatherSkill>('foraging');

  /** Whether the player is in their second book, or a later one. */
  readonly isLater = computed(() => this.past().length > 0);
  /**
   * Everybody who has a seat, in the order of the seats. Once all nine are taken, a new self can join a
   * god who is there already. The god then keeps their name, and is as strong as the stronger of them.
   */
  readonly gods = computed<God[]>(() =>
    SEAT_IDS.flatMap((seat) => {
      const books = this.past().filter((book) => book.seat === seat);
      if (books.length === 0) return [];
      const strength = Math.max(...books.map(({ score }) => score));
      return [{ seat, name: books[0].name, strength }];
    }),
  );
  /** The seats in the order in which they were taken. Each god has written one page of the story. */
  readonly joined = computed<SeatId[]>(() => [
    ...new Set(this.past().flatMap(({ seat }) => seat ?? [])),
  ]);
  readonly hasNewPage = computed(() => this.joined().length > this.pagesRead());
  readonly isFull = computed(() => this.gods().length === SEAT_IDS.length);
  /** The first book that hasn't got a seat yet, from before there were any. */
  readonly standing = computed(() => this.past().find(({ seat }) => seat === null) ?? null);
  /** How strong the gods in the lodge are together. */
  readonly strength = computed(() => this.gods().reduce((sum, god) => sum + god.strength, 0));

  /** What all of it changes, with names for the Character screen. Nothing at all in a first book. */
  readonly effectSources = computed<{ name: string; effects: Partial<Effects> }[]>(() => {
    const gods = this.gods();
    if (gods.length === 0) return [];
    return [
      { name: 'Your pantheon', effects: pantheonEffects(gods.length) },
      ...(xpNeededWith(gods.length) > 1
        ? [
            {
              name: 'Levels need more in this book',
              effects: { xp: 1 / xpNeededWith(gods.length) },
            },
          ]
        : []),
      ...gods.flatMap(({ seat, name }) => {
        const effects = SEAT_EFFECTS[seat];
        return effects ? [{ name: name || 'One of your gods', effects }] : [];
      }),
    ];
  });

  /** Whether there is a god on this seat, so that the change that they bring works. */
  has(seat: SeatId): boolean {
    return this.past().some((book) => book.seat === seat);
  }

  /** What a god is called in the middle of a sentence. */
  nameOf(seat: SeatId): string {
    return this.gods().find((god) => god.seat === seat)?.name || `the god of ${GOD_OF[seat]}`;
  }

  /** Fills in who the gods in a text are: {hearth}, or {Hearth} at the start of a sentence. */
  tell(text: string): string {
    return text.replace(/\{(\w)(\w+)\}/g, (_, first: string, rest: string) => {
      const name = this.nameOf((first.toLowerCase() + rest) as SeatId);
      return first > 'Z' ? name : name[0].toUpperCase() + name.slice(1);
    });
  }

  /** What the weather multiplies the materials and the XP of a skill by. */
  weatherFor(skill: SkillId): number {
    return this.has('weather') && this.weather() === skill ? GOOD_WEATHER : 1;
  }

  canTake(seat: SeatId): boolean {
    return this.isFull() || !this.has(seat);
  }

  /**
   * How strong the pantheon is with the player themselves, who is a god too once they have performed the
   * Waking in this book. `own` is what this book is worth so far.
   */
  strengthWith(own: number): number {
    return this.strength() + (this.isFull() ? 0 : own);
  }

  /** Whether that is enough for the tenth circle. */
  isStrongEnough(own: number): boolean {
    return this.lampsLit() || this.strengthWith(own) >= STRENGTH_NEEDED;
  }

  /** Gives a seat to the first book that hasn't got one. */
  takeSeat(seat: SeatId, name: string): boolean {
    const book = this.standing();
    if (!book || !this.canTake(seat)) return false;
    this.past.update((past) =>
      past.map((each) => (each === book ? { ...each, seat, name } : each)),
    );
    return true;
  }

  hasGift(id: SealGiftId): boolean {
    return this.gifts().includes(id);
  }

  /** How many gifts so many seals have for the player. */
  giftsFor(seals: number): number {
    return seals * (this.has('name') ? GIFTS_PER_SEAL : 1);
  }

  /**
   * Puts gifts on the table if there is an open seal that the player hasn't chosen one for. What is
   * there already stays, and the save holds it, so loading the game again doesn't bring other ones.
   */
  drawGifts(seals: number): void {
    if (!this.isLater() || this.gifts().length >= this.giftsFor(seals)) {
      this.offer.set([]);
      return;
    }
    const offer = [...this.offer()];
    const rest = SEAL_GIFT_IDS.filter((id) => !offer.includes(id) && !this.hasGift(id));
    const wanted = this.has('name') ? WIDER_TABLE : GIFTS_TO_CHOOSE;
    while (offer.length < wanted && rest.length > 0) {
      offer.push(...rest.splice(Math.floor(Math.random() * rest.length), 1));
    }
    this.offer.set(offer);
  }

  /** Takes one of the gifts on the table. The others may come back at another seal. */
  chooseGift(id: SealGiftId): boolean {
    if (!this.offer().includes(id)) return false;
    this.gifts.update((gifts) => [...gifts, id]);
    this.offer.set([]);
    return true;
  }

  /** Remembers what the player has just finished by rewriting the myth. */
  finishTelling(feats: number): void {
    this.feats.update((count) => count + feats);
  }

  /** Puts a book with the others, and starts the next one. */
  passOn(book: PastBook, start: BookStart): void {
    this.past.update((past) => [...past, book]);
    this.start.set(start);
    this.feats.set(0);
    this.gifts.set([]);
    this.offer.set([]);
    this.lampsLit.set(false);
  }

  save(): DivinityData {
    return {
      past: this.past(),
      start: this.start(),
      feats: this.feats(),
      seen: this.seen(),
      pagesRead: this.pagesRead(),
      gifts: this.gifts(),
      offer: this.offer(),
      lampsLit: this.lampsLit(),
      weather: this.weather(),
    };
  }

  /** Reads a save. One from before there was divinity is still in its first book, and `feats` says what is done there. */
  load(saved: (Partial<DivinityData> & OlderData) | null | undefined, feats = 0): void {
    const past: Partial<PastBook>[] = Array.isArray(saved?.past) ? saved.past : [];
    this.past.set(
      past.map((book) => {
        const score = readCount(book?.score, FULL_SCORE);
        return {
          name: typeof book?.name === 'string' ? book.name.slice(0, LONGEST_GOD) : '',
          // Before there were seats, the score was the divinity that the book was worth.
          score: book?.seat === undefined ? strengthFrom(score) : score,
          seat: SEAT_IDS.find((id) => id === book?.seat) ?? null,
        };
      }),
    );
    this.lampsLit.set(
      saved?.lampsLit === true || readCount(saved?.lodge?.lamps, OLD_LAMPS) === OLD_LAMPS,
    );
    this.weather.set(WEATHER_SKILLS.find((id) => id === saved?.weather) ?? 'foraging');
    const start = saved?.start;
    this.start.set({
      mana: readAmount(start?.mana),
      valley: readCount(start?.valley),
      dreams: readCounts(start?.dreams),
      ruins: readCounts(start?.ruins),
      guilds: readCounts(start?.guilds),
    });
    this.feats.set(saved ? readCount(saved.feats) : feats);
    this.seen.set(readCount(saved?.seen));
    this.pagesRead.set(readCount(saved?.pagesRead));
    this.gifts.set(readGifts(saved?.gifts));
    this.offer.set(readGifts(saved?.offer).filter((id) => !this.hasGift(id)));
  }
}

function readAmount(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : 0;
}

/** Reads a whole number from a save, or 0 if there is no sensible one. */
function readCount(value: unknown, max = Number.MAX_SAFE_INTEGER): number {
  return Math.min(Math.floor(readAmount(value)), max);
}

function readGifts(saved: unknown): SealGiftId[] {
  const ids: unknown[] = Array.isArray(saved) ? saved : [];
  return [...new Set(ids)].filter((id): id is SealGiftId =>
    (SEAL_GIFT_IDS as readonly unknown[]).includes(id),
  );
}

function readCounts<K extends string>(saved: unknown): Partial<Record<K, number>> {
  const entries = Object.entries(saved ?? {}).map(([id, count]) => [id, readCount(count)]);
  return Object.fromEntries(entries);
}

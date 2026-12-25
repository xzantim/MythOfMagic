import { Injectable, computed, inject, signal } from '@angular/core';
import { ArchaeologyService } from './archaeology.service';
import { FAMILIARS, Familiar, FamiliarId } from './familiars.data';
import { FamiliarService } from './familiar.service';
import {
  FINDS_PER_LEVEL,
  FIRST_LEVEL_SECONDS,
  LIKED_BONUS,
  MAX_WAYFARING,
  OLD_FIRST_LEVEL_SECONDS,
  PLACES,
  Place,
  PlaceId,
  TRIP_HOURS,
  TRIP_LEARNING,
  TRIP_LEVELS,
  tripsForLevel,
  wayfaringLevel,
} from './wayfaring.data';

/** A familiar on its way. At 0 seconds left it waits at the door with what it found. */
export interface Trip {
  familiar: FamiliarId;
  place: PlaceId;
  hours: number;
  /** How long it takes altogether, in seconds. A tonic makes that less than the hours. */
  length: number;
  secondsLeft: number;
}

/** The lengths that a trip in a save can have: the ones to pick from, and older trips in new hours. */
const SAVED_HOURS = [
  ...TRIP_HOURS,
  ...TRIP_HOURS.map((hours) => hours * (FIRST_LEVEL_SECONDS / OLD_FIRST_LEVEL_SECONDS)),
];

/** What a save holds about Wayfaring. */
export interface WayfaringData {
  seconds: number;
  /** How long level 2 took when the game saved this. Older saves don't have it. */
  firstLevelSeconds: number;
  trips: Trip[];
  /** How many notes the player has from each place. */
  notes: Partial<Record<PlaceId, number>>;
}

/** The trips of the familiars that stay at home. They go on through rewrites and while the game is closed. */
@Injectable({ providedIn: 'root' })
export class WayfaringService {
  private readonly familiars = inject(FamiliarService);
  private readonly archaeology = inject(ArchaeologyService);

  readonly trips = signal<Trip[]>([]);
  /** The time of all the finished trips together. */
  private readonly seconds = signal(0);
  readonly notes = signal<Partial<Record<PlaceId, number>>>({});

  readonly level = computed(() => wayfaringLevel(this.seconds()));
  /** How far the player is towards the next level, from 0 to 1. */
  readonly progress = computed(() => {
    const level = this.level();
    if (level === MAX_WAYFARING) return 1;
    const start = tripsForLevel(level);
    return (this.seconds() - start) / (tripsForLevel(level + 1) - start);
  });
  /** How many can be on their way at once. */
  readonly most = computed(() => TRIP_LEVELS.filter((level) => this.level() >= level).length);
  /** The level that allows one more, or null after the last. */
  readonly nextTripLevel = computed(() => TRIP_LEVELS.at(this.most()) ?? null);
  readonly waiting = computed(() => this.trips().filter(({ secondsLeft }) => secondsLeft === 0));
  /** How long until the next familiar is home, or Infinity if nobody is on the road. */
  readonly secondsToChange = computed(() =>
    Math.min(
      Infinity,
      ...this.trips()
        .map(({ secondsLeft }) => secondsLeft)
        .filter((left) => left > 0),
    ),
  );
  readonly noteCount = computed(() =>
    Object.values(this.notes()).reduce((sum, count) => sum + count, 0),
  );
  /** The familiars that could go: found, not travelling with the player, not digging, and not away. */
  readonly atHome = computed(() =>
    this.familiars.resting() ? [] : FAMILIARS.filter(({ id }) => this.isFree(id)),
  );

  private isFree(id: FamiliarId): boolean {
    return (
      this.familiars.found().includes(id) &&
      id !== this.familiars.companionId() &&
      id !== this.familiars.secondId() &&
      !this.archaeology.helperIds().includes(id) &&
      !this.isAway(id)
    );
  }

  isAway(id: FamiliarId): boolean {
    return this.trips().some(({ familiar }) => familiar === id);
  }

  /** What the finds of a trip are multiplied by. */
  bonus({ id }: Familiar, { likedBy }: Place): number {
    const fromLevel = 1 + FINDS_PER_LEVEL * (this.level() - 1);
    return fromLevel * (likedBy.includes(id) ? 1 + LIKED_BONUS : 1);
  }

  canSend(familiar: Familiar, place: Place): boolean {
    return (
      this.trips().length < this.most() &&
      this.level() >= place.level &&
      this.atHome().includes(familiar)
    );
  }

  /** Sends a familiar on its way. `saved` is the share of the time that a tonic saves. Returns false if it can't go. */
  send(familiar: Familiar, place: Place, hours: number, saved = 0): boolean {
    if (!this.canSend(familiar, place)) return false;
    this.familiars.leaveParty(familiar.id);
    const length = hours * 3_600 * (1 - saved);
    const trip = { familiar: familiar.id, place: place.id, hours, length, secondsLeft: length };
    this.trips.update((trips) => [...trips, trip]);
    return true;
  }

  /** Ends a trip early, without finds. Returns false if the familiar is home already. */
  callBack({ familiar }: Trip): boolean {
    const trip = this.trips().find((each) => each.familiar === familiar);
    if (!trip || trip.secondsLeft === 0) return false;
    this.trips.update((trips) => trips.filter((each) => each !== trip));
    return true;
  }

  /** Lets some time go by. Returns the familiars that have just come home. */
  pass(seconds: number): Familiar[] {
    // Leave the signal alone when nobody is on the road, so nothing else has to be worked out.
    const away = this.trips().filter(({ secondsLeft }) => secondsLeft > 0);
    if (away.length === 0) return [];
    this.trips.update((trips) =>
      trips.map((trip) => ({ ...trip, secondsLeft: Math.max(0, trip.secondsLeft - seconds) })),
    );
    const back = away.filter(({ secondsLeft }) => secondsLeft <= seconds);
    return FAMILIARS.filter(({ id }) => back.some(({ familiar }) => familiar === id));
  }

  /** Lets a familiar in that waits at the door. Returns the note that it brought, if it is a new one. */
  welcomeHome(trip: Trip): string | null {
    this.trips.update((trips) => trips.filter((each) => each !== trip));
    const seconds = trip.hours * 3_600;
    this.seconds.update((total) => total + seconds);
    this.familiars.learn(trip.familiar, seconds * TRIP_LEARNING);
    const have = this.notes()[trip.place] ?? 0;
    const note = PLACES.find(({ id }) => id === trip.place)!.notes.at(have);
    if (!note) return null;
    this.notes.update((notes) => ({ ...notes, [trip.place]: have + 1 }));
    return note;
  }

  save(): WayfaringData {
    return {
      seconds: this.seconds(),
      firstLevelSeconds: FIRST_LEVEL_SECONDS,
      trips: this.trips(),
      notes: this.notes(),
    };
  }

  /** Reads a save, after the familiars and the dig. Older ones have nothing here. */
  load(saved: Partial<WayfaringData> | null | undefined): void {
    // An hour used to be worth more. Counting old hours as longer ones keeps the player's level, and
    // whoever was on the road brings home as much as they would have.
    const worth =
      saved?.firstLevelSeconds === FIRST_LEVEL_SECONDS
        ? 1
        : FIRST_LEVEL_SECONDS / OLD_FIRST_LEVEL_SECONDS;
    const seconds: unknown = saved?.seconds;
    this.seconds.set(isAmount(seconds) ? seconds * worth : 0);
    const notes: Partial<Record<PlaceId, number>> = {};
    for (const place of PLACES) {
      const count: unknown = saved?.notes?.[place.id];
      if (isAmount(count)) notes[place.id] = Math.min(Math.floor(count), place.notes.length);
    }
    this.notes.set(notes);
    this.trips.set([]);
    for (const trip of Array.isArray(saved?.trips) ? saved.trips : []) {
      // Not from atHome(), which is empty in Nan Aldery's telling. Whoever left before that is still
      // on the road.
      const familiar = FAMILIARS.find(({ id }) => id === trip?.familiar && this.isFree(id));
      const place = PLACES.find(({ id }) => id === trip?.place);
      const hours = SAVED_HOURS.find((each) => each === trip?.hours * worth);
      if (!familiar || !place || !hours) continue;
      if (this.trips().length >= this.most() || this.level() < place.level) continue;
      this.familiars.leaveParty(familiar.id);
      const left = isAmount(trip.secondsLeft) ? trip.secondsLeft : 0;
      // Trips from before the tonics take exactly as long as their hours.
      const length = isAmount(trip.length) ? Math.min(trip.length, hours * 3_600) : hours * 3_600;
      const secondsLeft = Math.min(left, length);
      this.trips.update((trips) => [
        ...trips,
        { familiar: familiar.id, place: place.id, hours, length, secondsLeft },
      ]);
    }
  }
}

function isAmount(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

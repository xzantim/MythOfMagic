import { Injectable, computed, signal } from '@angular/core';
import { Amounts, RESOURCES } from './game.data';
import {
  MOST_REQUESTS,
  Need,
  REQUESTS,
  REQUESTS_BETWEEN,
  REQUEST_SECONDS,
  ValleyRequest,
} from './requests.data';

/** A request on the board, with how far the player is. */
export interface OpenRequest {
  id: string;
  /** How much of each need is done, in the order of the needs. */
  done: number[];
  /** What to hand over at the end. It's worked out when the request comes in. */
  goods: Amounts;
}

export interface RequestData {
  open: OpenRequest[];
  secondsToNext: number;
  recent: string[];
}

/** Something that the player has just done and that a request can ask for. */
export type Doing =
  | { kind: 'dig'; ruin: string }
  | { kind: 'trip'; place: string }
  | { kind: 'ritual'; ritual: string }
  | { kind: 'sweep' | 'wisp' | 'improve' };

export const requestOf = (id: string): ValleyRequest => REQUESTS.find((each) => each.id === id)!;

/** Whether something that the player did counts towards a need. */
function counts(need: Need, done: Doing): boolean {
  if (need.kind === 'dig') {
    return done.kind === 'dig' && (!need.ruin || need.ruin === done.ruin);
  }
  if (need.kind === 'trip') return done.kind === 'trip' && need.place === done.place;
  if (need.kind === 'ritual') return done.kind === 'ritual' && need.ritual === done.ritual;
  return need.kind === done.kind;
}

/**
 * The people from the valleys who are waiting for the player's help. They stay through a rewrite.
 * GameService says who can come, works out the goods, and gives the rewards.
 */
@Injectable({ providedIn: 'root' })
export class RequestService {
  readonly open = signal<OpenRequest[]>([]);
  readonly secondsToNext = signal(0);
  /** Who was here last, so that they don't come straight back. */
  private recent: string[] = [];

  readonly isFull = computed(() => this.open().length >= MOST_REQUESTS);

  /** Lets some time go by. */
  pass(seconds: number): void {
    if (this.isFull() || this.secondsToNext() === 0) return;
    this.secondsToNext.update((left) => Math.max(0, left - seconds));
  }

  /** Puts people on the board while there is room and somebody is due. The first ones come together. */
  fill(able: ValleyRequest[], goodsFor: (request: ValleyRequest) => Amounts): ValleyRequest[] {
    if (this.isFull() || this.secondsToNext() > 0) return [];
    const isFirst = this.open().length === 0 && this.recent.length === 0;
    const added: ValleyRequest[] = [];
    do {
      const free = able.filter(({ id }) => !this.open().some((each) => each.id === id));
      const fresh = free.filter(({ id }) => !this.recent.includes(id));
      const from = fresh.length > 0 ? fresh : free;
      const next = from[Math.floor(Math.random() * from.length)];
      if (!next) break;
      const request = { id: next.id, done: next.needs.map(() => 0), goods: goodsFor(next) };
      this.open.update((open) => [...open, request]);
      added.push(next);
    } while (isFirst && !this.isFull());
    if (added.length > 0) this.secondsToNext.set(REQUEST_SECONDS);
    return added;
  }

  /** Counts something for everyone who asked for it. Returns whose needs are all met by it. */
  count(done: Doing, amount = 1): ValleyRequest[] {
    const met: ValleyRequest[] = [];
    let changed = false;
    const open = this.open().map((each) => {
      const request = requestOf(each.id);
      const next = each.done.map((have, index) => {
        const need = request.needs[index];
        return counts(need, done) ? Math.min(need.count, have + amount) : have;
      });
      if (next.every((have, index) => have === each.done[index])) return each;
      changed = true;
      const after = { ...each, done: next };
      if (this.isMet(after)) met.push(request);
      return after;
    });
    if (changed) this.open.set(open);
    return met;
  }

  /** Whether everything is done but handing over the goods. */
  isMet({ id, done }: OpenRequest): boolean {
    return requestOf(id).needs.every(({ count }, index) => done[index] >= count);
  }

  /** Takes someone off the board, because they were helped or turned away. */
  remove(id: string): void {
    this.open.update((open) => open.filter((each) => each.id !== id));
    this.recent = [...this.recent, id].slice(-REQUESTS_BETWEEN);
  }

  /** Works the goods out again, after a rewrite has changed what the player can make. */
  regrade(goodsFor: (request: ValleyRequest) => Amounts): void {
    this.open.update((open) =>
      open.map((each) => ({ ...each, goods: goodsFor(requestOf(each.id)) })),
    );
  }

  save(): RequestData {
    return { open: this.open(), secondsToNext: this.secondsToNext(), recent: this.recent };
  }

  load(saved: Partial<RequestData> | null | undefined): void {
    const known = (id: unknown) => REQUESTS.some((each) => each.id === id);
    const open = (Array.isArray(saved?.open) ? saved.open : []).filter((each) => known(each?.id));
    this.open.set(open.slice(0, MOST_REQUESTS).map(readRequest));
    this.recent = (Array.isArray(saved?.recent) ? saved.recent : []).filter(known);
    const left = saved?.secondsToNext;
    const isTime = typeof left === 'number' && left >= 0;
    this.secondsToNext.set(isTime ? Math.min(left, REQUEST_SECONDS) : 0);
  }
}

function readRequest({ id, done, goods }: OpenRequest): OpenRequest {
  const amounts = Object.entries(goods ?? {}).filter(
    ([key, amount]) => RESOURCES.some((each) => each.id === key) && amount > 0,
  );
  return {
    id,
    done: requestOf(id).needs.map(({ count }, index) => {
      const have = done?.[index];
      return typeof have === 'number' && have > 0 ? Math.min(count, Math.floor(have)) : 0;
    }),
    goods: Object.fromEntries(amounts),
  };
}

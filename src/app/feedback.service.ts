import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { formatAmount } from './amount.pipe';
import { Amounts, ResourceId, listAmounts, nameFor } from './game.data';
import { SoundId, SoundService } from './sound.service';
import { ViewState } from './view-state';

/** A few words that float up from the button that the player tapped. */
export interface FloatingNote {
  key: number;
  /** The middle of the button's top edge, in pixels from the corner of the screen. */
  x: number;
  y: number;
  gained: string[];
  /** How many more things the player gained than there is room for. */
  more: number;
  used: string[];
}

/** The last time that some of a resource was used or made. */
export interface AmountChange {
  /** Goes up with each change, so that a line can tell a new one from an old one. */
  key: number;
  kind: 'used' | 'made';
}

const NOTE_MS = 1_400;
const MOST_NOTES = 5;
/** This many things and prices say enough. The log has the rest. */
const MOST_LINES = 3;
/** The highest that a note may start, so that it can float up without leaving the screen. */
const HIGHEST = 72;
/** Room for half of a long note at the sides of the screen. */
const SIDE = 92;

/**
 * Shows the player that something was used up, bought or improved. The services that do the work
 * say what happened. This works out which button it belongs to, so the buttons need no extra code.
 */
@Injectable({ providedIn: 'root' })
export class FeedbackService {
  private readonly view = inject(ViewState);
  private readonly sounds = inject(SoundService);

  readonly notes = signal<FloatingNote[]>([]);
  readonly changes = signal<Partial<Record<ResourceId, AmountChange>>>({});

  /** The button whose tap the game is dealing with right now. */
  private tapped: {
    button: Element;
    box: DOMRect;
    /** The key of its note, once it has one. */
    key: number | null;
    /** Whether the button has lit up for this tap. */
    isLit: boolean;
  } | null = null;
  private lastKey = 0;
  /** What was used so far, while one tap does many things. */
  private sum: Amounts | null = null;
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  constructor() {
    // A click goes down from the document to the button, and back up to the window. With `true`,
    // the first listener runs on the way down, so before Angular buys anything. The other one runs
    // at the very end. What happens in between comes from this tap, and not from a task.
    const start = ({ target }: Event) => {
      const button = target instanceof Element ? target.closest('button') : null;
      this.tapped = button && {
        button,
        box: button.getBoundingClientRect(),
        key: null,
        isLit: false,
      };
    };
    const end = () => (this.tapped = null);
    document.addEventListener('click', start, true);
    window.addEventListener('click', end);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('click', start, true);
      window.removeEventListener('click', end);
      this.timers.forEach(clearTimeout);
    });
  }

  /** Does many things for one tap, and then shows everything that they used as one sum. */
  together(work: () => void): void {
    const sum: Amounts = {};
    this.sum = sum;
    try {
      work();
    } finally {
      this.sum = null;
      this.used(sum);
    }
  }

  /** Some resources were used, by a tap or by a task. */
  used(cost: Amounts): void {
    if (this.sum) {
      for (const { id, amount } of listAmounts(cost)) this.sum[id] = (this.sum[id] ?? 0) + amount;
      return;
    }
    this.change(cost, 'used');
    for (const { name, amount } of listAmounts(cost)) {
      if (amount > 0) this.usedUp(`${formatAmount(amount)} ${nameFor(name, amount)}`);
    }
  }

  /** Some resources were made. Only for what comes all at once, not for what trickles in. */
  made(amounts: Amounts): void {
    this.change(amounts, 'made');
  }

  /** The tap used something, in words, such as "3 folios". */
  usedUp(text: string): void {
    this.note((note) => ({ ...note, used: [...note.used, `−${text}`].slice(0, MOST_LINES) }));
  }

  /** The tap bought or improved something. The button lights up for a moment as well. */
  gained(text: string, sound: SoundId = 'buy'): void {
    this.note((note) =>
      note.gained.length < MOST_LINES
        ? { ...note, gained: [...note.gained, text] }
        : { ...note, more: note.more + 1 },
    );
    // Once for each tap is enough, however much it did.
    if (!this.tapped || this.tapped.isLit) return;
    this.tapped.isLit = true;
    this.sounds.play(sound);
    if (!this.isOn()) return;
    animate(this.tapped.button, [
      { boxShadow: '0 0 0 2px var(--accent), 0 0 18px var(--accent)' },
      { boxShadow: '0 0 0 2px transparent, 0 0 18px transparent' },
    ]);
  }

  isOn(): boolean {
    return this.view.effects() === 'on';
  }

  private change(amounts: Amounts, kind: AmountChange['kind']): void {
    const ids = listAmounts(amounts).filter(({ amount }) => amount > 0);
    if (!this.isOn() || ids.length === 0) return;
    const change = { key: ++this.lastKey, kind };
    this.changes.update((all) => ({
      ...all,
      ...Object.fromEntries(ids.map(({ id }) => [id, change])),
    }));
  }

  /** Adds to the note of this tap, or starts one. Does nothing if there was no tap. */
  private note(add: (note: FloatingNote) => FloatingNote): void {
    const tapped = this.tapped;
    if (!this.isOn() || !tapped) return;
    if (tapped.key === null) {
      const key = ++this.lastKey;
      tapped.key = key;
      const { left, width, top } = tapped.box;
      const x = Math.max(SIDE, Math.min(window.innerWidth - SIDE, left + width / 2));
      const note = { key, x, y: Math.max(HIGHEST, top), gained: [], more: 0, used: [] };
      this.notes.update((notes) => [...notes, note].slice(-MOST_NOTES));
      const timer = setTimeout(() => {
        this.timers.delete(timer);
        this.notes.update((notes) => notes.filter((each) => each.key !== key));
      }, NOTE_MS);
      this.timers.add(timer);
    }
    this.notes.update((notes) => notes.map((each) => (each.key === tapped.key ? add(each) : each)));
  }
}

/** Plays a short animation on something that is on the page already. */
export function animate(element: Element, frames: Keyframe[]): void {
  // The tests run without a real browser, and there elements can't move.
  element.animate?.(frames, { duration: 700, easing: 'ease-out' });
}

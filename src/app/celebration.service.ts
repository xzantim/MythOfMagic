import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { SoundService } from './sound.service';
import { ViewState } from './view-state';

/** Something good that has just happened, to show on the screen for a moment. */
export interface Celebration {
  /** A new one takes the place of an older one with the same key, such as the same skill's level. */
  key: string;
  title: string;
  text: string;
  /** Big moments stay longer and get sparks. */
  big: boolean;
}

const SMALL_MS = 3_500;
const BIG_MS = 7_000;
/** More than this at once would cover too much of a phone. */
const MOST_SHOWN = 3;

/** Keeps what there is to celebrate. The log has all of it too, so nothing is lost when it goes. */
@Injectable({ providedIn: 'root' })
export class CelebrationService {
  private readonly view = inject(ViewState);
  private readonly sounds = inject(SoundService);
  /** The oldest first. */
  readonly shown = signal<Celebration[]>([]);
  private readonly timers = new Map<string, ReturnType<typeof setTimeout>>();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  celebrate(key: string, title: string, text = '', big = false): void {
    // You hear this one even if nothing pops up, because the player drew it themselves.
    if (key === 'circle') this.sounds.play('circle');
    const wanted = this.view.celebrations();
    if (wanted === 'off' || (wanted === 'big' && !big)) return;

    if (key === 'rewrite') this.sounds.play('rewrite');
    else if (key !== 'circle') this.sounds.play(big ? 'best' : 'good');
    this.remove(key);
    this.shown.update((shown) => [...shown, { key, title, text, big }]);
    this.timers.set(
      key,
      setTimeout(() => this.remove(key), big ? BIG_MS : SMALL_MS),
    );
    if (this.shown().length > MOST_SHOWN) {
      // Make room, but let the big moments stay if there is a small one to take away.
      const leaving = this.shown().find((each) => !each.big) ?? this.shown()[0];
      this.remove(leaving.key);
    }
  }

  clear(): void {
    for (const { key } of this.shown()) this.remove(key);
  }

  private remove(key: string): void {
    clearTimeout(this.timers.get(key));
    this.timers.delete(key);
    this.shown.update((shown) => shown.filter((each) => each.key !== key));
  }
}

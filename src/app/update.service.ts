import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { GameService } from './game.service';

/** An installed game can stay open for days, so it looks for a new version this often. */
const LOOK_MS = 3 * 3_600_000;

/**
 * Notices when a new version of the game is ready. The service worker keeps a copy of the game on
 * the device, so that it starts without a connection. It fetches a new version in the background,
 * and the player gets that the next time that the page loads.
 */
@Injectable({ providedIn: 'root' })
export class UpdateService {
  private readonly game = inject(GameService);
  /** Only there in the published game: ng serve and the tests don't have a service worker. */
  private readonly worker = inject(SwUpdate, { optional: true });
  readonly isReady = signal(false);
  private lastLook = Date.now();

  constructor() {
    if (!this.worker?.isEnabled) return;
    this.worker.versionUpdates.subscribe(({ type }) => {
      if (type === 'VERSION_READY') this.isReady.set(true);
    });
    // Parts of this version are gone, and only loading the page again helps.
    this.worker.unrecoverable.subscribe(() => this.isReady.set(true));
    const look = () => this.look();
    document.addEventListener('visibilitychange', look);
    const timer = setInterval(look, LOOK_MS);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('visibilitychange', look);
      clearInterval(timer);
    });
  }

  private look(): void {
    const isEarly = Date.now() - this.lastLook < LOOK_MS;
    if (document.visibilityState !== 'visible' || isEarly || this.isReady()) return;
    this.lastLook = Date.now();
    // Without a connection this fails, and the next look tries again.
    this.worker!.checkForUpdate().catch(() => undefined);
  }

  /** Loads the page again, which starts the new version. */
  reload(): void {
    this.game.save();
    location.reload();
  }
}

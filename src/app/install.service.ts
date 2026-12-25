import { Injectable, signal } from '@angular/core';

/** What Chrome and Edge send when the game can be installed. TypeScript doesn't know it. */
interface InstallEvent extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/** Installs the game as an app, and asks the browser not to delete its data. */
@Injectable({ providedIn: 'root' })
export class InstallService {
  private readonly offer = signal<InstallEvent | null>(null);
  /** Whether the browser lets the game show its own install button. */
  readonly canInstall = this.offer.asReadonly();
  /** Whether the player is in the installed game now, or has just installed it. */
  readonly isInstalled = signal(isApp());
  /** An iPhone or iPad. There the player has to install by hand, and gets an empty game. */
  readonly isApple = isApple();
  /** Whether the browser has promised to keep the data, or null if it can't say. */
  readonly isKept = signal<boolean | null>(null);

  constructor() {
    // The browser sends this once, soon after the start, so listen from the beginning.
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault(); // the button in Settings asks instead
      this.offer.set(event as InstallEvent);
    });
    window.addEventListener('appinstalled', () => {
      this.offer.set(null);
      this.isInstalled.set(true);
      void this.keepData();
    });
    void this.look();
  }

  async install(): Promise<void> {
    const offer = this.offer();
    if (!offer) return;
    this.offer.set(null); // each offer works only once
    await offer.prompt();
  }

  /** Asks the browser to keep the data. Firefox asks the player, and the others decide by themselves. */
  async keepData(): Promise<void> {
    try {
      this.isKept.set((await navigator.storage?.persist?.()) ?? null);
    } catch {
      this.isKept.set(null);
    }
  }

  private async look(): Promise<void> {
    try {
      this.isKept.set((await navigator.storage?.persisted?.()) ?? null);
    } catch {
      return;
    }
    // Whoever has installed the game wants to keep it, so there's no need to wait for a tap.
    if (this.isInstalled() && this.isKept() === false) await this.keepData();
  }
}

function isApp(): boolean {
  const isAppleApp = (navigator as { standalone?: boolean }).standalone === true;
  return isAppleApp || (window.matchMedia?.('(display-mode: standalone)').matches ?? false);
}

function isApple(): boolean {
  // An iPad says that it's a Mac, but no Mac has a touch screen.
  const isPad = navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1;
  return isPad || /iPhone|iPad|iPod/.test(navigator.userAgent);
}

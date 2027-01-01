import { Component, computed, effect, inject, signal } from '@angular/core';
import { BackupService } from './backup.service';
import { GameService } from './game.service';
import { TutorialService } from './tutorial.service';
import { UpdateService } from './update.service';
import { VERSION } from './version';
import { ViewState } from './view-state';

/** What goes before a version in the list of things that the player has seen. */
const SEEN_VERSION = 'version.';

/** A line above the page if the game can't be saved, there's a new version, the player has just got one, or it's time for a backup. */
@Component({
  selector: 'app-notices',
  styles: `
    div {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem 0.75rem;
      align-items: center;
      padding: 0.625rem 1rem;
      border-bottom: 1px solid var(--line);
      background: linear-gradient(100deg, #f4bd5829, transparent 65%), var(--surface);
    }
    p {
      flex: 1 1 16rem;
      margin: 0;
    }
  `,
  template: `
    @if (game.saveFailed() && !knowsRisk()) {
      <div role="alert">
        <p>
          This browser isn’t saving your game, so you’ll lose your progress when you close the page.
          Its storage may be full or blocked. Download a backup before you go.
        </p>
        <button type="button" (click)="backups.download()">Download a backup</button>
        <button type="button" (click)="knowsRisk.set(true)">I know</button>
      </div>
    } @else if (updates.isReady() && !isLater()) {
      <div role="status">
        <p>There’s a new version of the game. Your progress stays as it is.</p>
        <button type="button" (click)="updates.reload()">Start the new version</button>
        <button type="button" (click)="isLater.set(true)">Later</button>
      </div>
    } @else if (asksForSound()) {
      <div role="status">
        <p>
          The game has music and sounds, such as the scrape of your trowel. Would you like to hear
          them?
        </p>
        <button type="button" (click)="view.sound.set('medium')">Turn the sound on</button>
        <button type="button" (click)="view.sound.set('off')">Keep it silent</button>
      </div>
    } @else if (isUpdated()) {
      <div role="status">
        <p>You’re playing a new version of the game, {{ version }}.</p>
        <button type="button" (click)="showNews()">See what’s new</button>
        <button type="button" (click)="view.markSeen(seenId)">Close</button>
      </div>
    } @else if (backups.isDue()) {
      <div role="status">
        <p>
          Your game is only saved on this device. A backup keeps your progress safe if the browser
          loses it.
        </p>
        @if (canSend) {
          <button type="button" (click)="backups.send()">Send a backup</button>
        }
        <button type="button" (click)="backups.download()">Download a backup</button>
        <button type="button" (click)="backups.notNow()">Not now</button>
      </div>
    }
  `,
})
export class Notices {
  protected readonly game = inject(GameService);
  protected readonly updates = inject(UpdateService);
  protected readonly backups = inject(BackupService);
  protected readonly view = inject(ViewState);
  private readonly tutorial = inject(TutorialService);
  /** Asks once, because nobody likes a page that starts to make noise by itself. */
  protected readonly asksForSound = computed(
    () =>
      this.view.sound() === 'new' &&
      this.view.waitingNews() !== 'all' &&
      !this.tutorial.isOn() &&
      !this.tutorial.isOpening() &&
      !this.tutorial.isOffered(),
  );
  protected readonly version = VERSION;
  protected readonly seenId = SEEN_VERSION + VERSION;
  /** Whether the player had an older version the last time, and hasn't been told about this one. */
  protected readonly isUpdated = computed(
    () => !this.view.seen().includes(this.seenId) && !this.tutorial.isOn(),
  );
  protected readonly canSend = this.backups.canSend();
  /** Closing the game and opening it again gives the player the new version too. */
  protected readonly isLater = signal(false);
  /** Whether the player has read that the game isn't being saved. */
  protected readonly knowsRisk = signal(false);

  constructor() {
    // To somebody who has only just come, nothing is new.
    effect(() => {
      const knowsAny = this.view.seen().some((topic) => topic.startsWith(SEEN_VERSION));
      if (!knowsAny) this.view.markSeen(this.seenId);
    });
  }

  protected showNews(): void {
    this.view.markSeen(this.seenId);
    this.view.wantsNews.set(true);
    this.view.activeTab.set('Settings');
  }
}

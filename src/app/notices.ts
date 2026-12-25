import { Component, inject, signal } from '@angular/core';
import { BackupService } from './backup.service';
import { UpdateService } from './update.service';

/** A line above the page that says there's a new version, or that it's time for a backup. */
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
    @if (updates.isReady() && !isLater()) {
      <div role="status">
        <p>There’s a new version of the game. Your progress stays as it is.</p>
        <button type="button" (click)="updates.reload()">Start the new version</button>
        <button type="button" (click)="isLater.set(true)">Later</button>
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
  protected readonly updates = inject(UpdateService);
  protected readonly backups = inject(BackupService);
  protected readonly canSend = this.backups.canSend();
  /** Closing the game and opening it again gives the player the new version too. */
  protected readonly isLater = signal(false);
}

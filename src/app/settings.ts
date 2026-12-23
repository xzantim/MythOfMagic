import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { GameService } from './game.service';

/** The Settings tab. Angular creates it when the tab opens and destroys it when the tab closes. */
@Component({
  imports: [DatePipe],
  selector: 'app-settings',
  styleUrl: './settings.css',
  templateUrl: './settings.html',
})
export class Settings {
  protected readonly game = inject(GameService);
  /** True after the first click on Reset, so that one stray tap can't delete the game. */
  protected readonly confirmingReset = signal(false);

  protected reset(): void {
    this.game.reset();
    this.confirmingReset.set(false);
  }
}

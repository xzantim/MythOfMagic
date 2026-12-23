import { DecimalPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FORAGE_HERBS, FORAGE_SECONDS, GameService } from './game.service';

@Component({
  imports: [DecimalPipe],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly game = inject(GameService);
  protected readonly title = signal('Myth of Magic');

  protected readonly tabs = ['Magic', 'Gather', 'Buildings', 'Research', 'Settings'];
  protected readonly activeTab = signal('Magic');

  protected readonly forageHerbs = FORAGE_HERBS;
  protected readonly forageSeconds = FORAGE_SECONDS;

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}

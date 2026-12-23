import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { Settings } from './settings';

@Component({
  imports: [DecimalPipe, Settings],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly game = inject(GameService);
  protected readonly title = signal('Myth of Magic');

  protected readonly tabs = ['Magic', 'Gather', 'Buildings', 'Research', 'Settings'];
  protected readonly activeTab = signal('Magic');

  /** Whole seconds until the active task pays out. */
  protected readonly secondsLeft = computed(() => {
    const task = this.game.activeTask();
    return task ? Math.ceil(task.seconds - this.game.taskElapsed()) : 0;
  });

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}

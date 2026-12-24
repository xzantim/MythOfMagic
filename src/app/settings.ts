import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { GameService } from './game.service';
import { Switch } from './switch';
import { TutorialService } from './tutorial.service';
import { CelebrationChoice, ViewState } from './view-state';

/** The Settings tab. Angular creates it when the tab opens and destroys it when the tab closes. */
@Component({
  imports: [DatePipe, Switch],
  selector: 'app-settings',
  styleUrl: './settings.css',
  templateUrl: './settings.html',
})
export class Settings {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly celebrationChoices: { id: CelebrationChoice; name: string }[] = [
    { id: 'all', name: 'All' },
    { id: 'big', name: 'Big moments' },
    { id: 'off', name: 'None' },
  ];
  protected readonly tutorial = inject(TutorialService);
  protected readonly effectChoices: { id: 'on' | 'off'; name: string }[] = [
    { id: 'on', name: 'On' },
    { id: 'off', name: 'Off' },
  ];
  /** True after the first click on Reset, so that one stray tap can't delete the game. */
  protected readonly confirmingReset = signal(false);

  /** A backup that the player picked but hasn't agreed to load yet. */
  protected readonly picked = signal<{ name: string; text: string } | null>(null);
  /** What happened to the last backup. */
  protected readonly message = signal('');

  /** Gives the browser a file to download, through a link that is clicked straight away. */
  protected download(): void {
    const url = URL.createObjectURL(new Blob([this.game.backup()], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `myth-of-magic-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    // Some phones start the download a moment later, so keep the file until then.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    this.message.set('Backup made. Look for it in your downloads.');
  }

  /** Reads the file that the player picked. Reading takes a moment, so this waits for it. */
  protected async pick(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    this.message.set('');
    this.picked.set(file ? { name: file.name, text: await file.text() } : null);
    input.value = ''; // so that picking the same file again still counts as a change
  }

  protected restore(text: string): void {
    const restored = this.game.restore(text);
    this.message.set(
      restored ? 'Backup loaded.' : "That file isn't a Myth of Magic backup. Nothing has changed.",
    );
    this.picked.set(null);
  }

  protected reset(): void {
    this.game.reset();
    this.tutorial.offer();
    this.confirmingReset.set(false);
  }
}

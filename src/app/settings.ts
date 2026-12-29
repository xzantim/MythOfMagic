import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { AttributeService } from './attribute.service';
import { AboutGame } from './about-game';
import { BackupService } from './backup.service';
import { GameService } from './game.service';
import { InstallService } from './install.service';
import { unpack } from './pack';
import { ListeningPlanner } from './listening-planner.service';
import { SaveCopy, SaveService } from './save.service';
import { SoundService } from './sound.service';
import { Switch } from './switch';
import { TutorialService } from './tutorial.service';
import {
  CelebrationChoice,
  GUIDE_IDS,
  GUIDE_NAMES,
  GuideId,
  Loudness,
  ViewState,
} from './view-state';
import { WakingService } from './waking.service';

/** The Settings tab. Angular creates it when the tab opens and destroys it when the tab closes. */
@Component({
  imports: [AboutGame, DatePipe, Switch],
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
  private readonly waking = inject(WakingService);
  private readonly attributes = inject(AttributeService);
  private readonly temple = inject(ListeningPlanner);
  /** Nobody should read about the lodge, the Stair or the Temple before they find it. */
  protected readonly guides = GUIDE_IDS.filter(
    (id) =>
      (id !== 'lodge' || this.waking.hasWoken()) &&
      (id !== 'stair' || this.attributes.isOpen()) &&
      (id !== 'temple' || this.temple.isOpen()),
  ).map((id) => ({ id, name: GUIDE_NAMES[id] }));
  protected readonly backups = inject(BackupService);
  protected readonly canSend = this.backups.canSend();
  protected readonly install = inject(InstallService);
  protected readonly copies = inject(SaveService).copies;
  protected readonly sounds = inject(SoundService);
  protected readonly soundChoices: { id: Loudness; name: string }[] = [
    { id: 'off', name: 'Off' },
    { id: 'quiet', name: 'Quiet' },
    { id: 'medium', name: 'Medium' },
    { id: 'loud', name: 'Loud' },
  ];
  protected readonly reminderChoices: { id: 'week' | 'month' | 'off'; name: string }[] = [
    { id: 'week', name: 'Every week' },
    { id: 'month', name: 'Every month' },
    { id: 'off', name: 'Never' },
  ];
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
  /** An earlier copy that the player tapped but hasn't agreed to load yet. */
  protected readonly pickedCopy = signal<SaveCopy | null>(null);
  protected readonly copyMessage = signal('');

  /** What the browser said to keeping the data. */
  protected readonly keepMessage = signal('');

  protected async askToKeep(): Promise<void> {
    await this.install.keepData();
    this.keepMessage.set(
      this.install.isKept()
        ? ''
        : 'It said no. Browsers often change their mind once you’ve played for a while or installed the game.',
    );
  }

  protected download(): void {
    this.backups.download();
    this.message.set('Backup made. Look for it in your downloads.');
  }

  protected async send(): Promise<void> {
    this.message.set((await this.backups.send()) ? 'Backup sent.' : '');
  }

  /** Reads the file that the player picked. Reading takes a moment, so this waits for it. */
  protected async pick(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    this.message.set('');
    this.picked.set(file ? { name: file.name, text: await unpack(await file.text()) } : null);
    input.value = ''; // so that picking the same file again still counts as a change
  }

  protected restore(text: string): void {
    const restored = this.game.restore(text);
    this.message.set(
      restored ? 'Backup loaded.' : 'That file isn’t a Myth of Magic backup. Nothing has changed.',
    );
    this.picked.set(null);
  }

  /** Goes back to an earlier copy. The game as it is now becomes a copy itself. */
  protected goBack({ text }: SaveCopy): void {
    const restored = this.game.restore(text);
    this.copyMessage.set(
      restored
        ? 'You’re back at the earlier copy. The game you had until now is in this list too.'
        : 'That copy can’t be read. Nothing has changed.',
    );
    this.pickedCopy.set(null);
  }

  /** The tips wait while the tutorial is open, so that has to go first. */
  protected showTips(id: GuideId): void {
    if (this.tutorial.isOn()) this.view.tutorialHidden.set(true);
    this.view.showTips(id);
  }

  protected reset(): void {
    this.game.reset();
    this.tutorial.offer();
    this.view.resetTips();
    this.confirmingReset.set(false);
  }
}

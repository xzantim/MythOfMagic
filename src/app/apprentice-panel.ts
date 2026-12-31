import { Component, inject } from '@angular/core';
import { About } from './about';
import { JOBS, SHARES } from './apprentice.data';
import { ApprenticeService } from './apprentice.service';
import { DivinityService } from './divinity.service';
import { PictureComponent } from './picture';
import { Switch } from './switch';

/** The Apprentice area of the Research tab: the jobs to choose from, and how much they may spend. */
@Component({
  imports: [About, PictureComponent, Switch],
  selector: 'app-apprentice-panel',
  template: `
    <h2>Your apprentice: {{ apprentice.jobs().length }} of {{ apprentice.places() }} jobs</h2>
    <app-about topic="apprentice">
      @if (divinity.isLater()) {
        Somebody was at your door with their own broom before you’d even opened the book. They say
        they’ve worked for you before, and they know where everything goes.
      } @else {
        When Hester heard that you have to start the whole Myth again, she asked round the village.
        The next morning somebody was at your door with their own broom. They come back in every
        telling, as soon as they’ve heard the story.
      }
      They’ll do some of the buying for you while the game is open, and catch up when you come back.
      @if (apprentice.places() < jobs.length) {
        They can do one job for every seal you’ve opened. If you choose one too many, they drop the
        oldest.
      } @else {
        They can do all of the jobs at once now.
      }
    </app-about>
    <h3>How much they may spend</h3>
    <app-switch
      label="How much the apprentice may spend"
      [options]="shares"
      [value]="shareId()"
      (valueChange)="setShare($event)"
    />
    <p class="hint">
      @if (apprentice.share() === 1) {
        They buy anything you can pay for.
      } @else {
        They only buy something if it costs {{ shareId() }}% or less of what you have. They leave
        the rest to you.
      }
    </p>
    <div class="cards">
      @for (job of jobs; track job.id) {
        @let isOn = apprentice.jobs().includes(job.id);
        @let count = apprentice.done()[job.id] ?? 0;
        <button
          type="button"
          class="card"
          [class.active]="isOn"
          [attr.aria-pressed]="isOn"
          (click)="apprentice.toggle(job.id)"
        >
          <span class="card-top">
            <app-picture class="well" [of]="job.picture" />
            <span class="card-name">{{ job.name }}</span>
          </span>
          <span>{{ job.description }}</span>
          @if (count > 0) {
            <span class="bonus">{{ job.done(count) }} in this telling</span>
          }
          <span>{{ isOn ? 'Tap to stop' : 'Tap to start' }}</span>
        </button>
      }
    </div>
  `,
})
export class ApprenticePanel {
  protected readonly apprentice = inject(ApprenticeService);
  protected readonly divinity = inject(DivinityService);
  protected readonly jobs = JOBS;
  protected readonly shares = SHARES.map((share) => ({
    id: String(share * 100),
    name: `${share * 100}%`,
  }));

  constructor() {
    this.apprentice.met.set(true);
  }

  protected shareId(): string {
    return String(this.apprentice.share() * 100);
  }

  protected setShare(id: string): void {
    this.apprentice.share.set(SHARES.find((share) => String(share * 100) === id)!);
  }
}

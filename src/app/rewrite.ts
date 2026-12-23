import { Component, inject, signal } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { GameService } from './game.service';
import { BOOSTS, MAX_BOOST_RANK, SEALS } from './prestige.data';
import { PrestigeService } from './prestige.service';
import { StoryService } from './story.service';

/** The Rewrite area: the seals, the button that starts a new run, and the glyph shop. */
@Component({
  imports: [AmountPipe],
  selector: 'app-rewrite',
  styleUrl: './rewrite.css',
  templateUrl: './rewrite.html',
})
export class Rewrite {
  protected readonly game = inject(GameService);
  protected readonly prestige = inject(PrestigeService);
  protected readonly story = inject(StoryService);
  protected readonly seals = SEALS;
  protected readonly boosts = BOOSTS;
  protected readonly maxRank = MAX_BOOST_RANK;
  /** True after the first tap on Rewrite, so that one stray tap can't end the run. */
  protected readonly confirming = signal(false);

  protected rewrite(): void {
    this.game.rewrite();
    this.confirming.set(false);
  }
}

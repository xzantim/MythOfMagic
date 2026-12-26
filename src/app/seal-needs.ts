import { Component, computed, inject, input } from '@angular/core';
import { GameService } from './game.service';
import { Need, Needs } from './needs';
import { Seal } from './prestige.data';
import { StoryService } from './story.service';

/**
 * How far the player is towards a seal: the average level of their skills, each skill that is still
 * below the lowest level allowed, and the story.
 */
@Component({
  imports: [Needs],
  selector: 'app-seal-needs',
  styles: `
    app-needs {
      max-width: 38rem;
      margin-bottom: 1rem;
    }
  `,
  template: `
    <app-needs [needs]="needs()">
      <small>Your Crafting and Archaeology levels don’t count here.</small>
    </app-needs>
  `,
})
export class SealNeeds {
  private readonly game = inject(GameService);
  private readonly story = inject(StoryService);
  /** Set by the parent's template: <app-seal-needs [seal]="..." />. */
  readonly seal = input.required<Seal>();

  protected readonly needs = computed<Need[]>(() => {
    const { level, lowest, chapter } = this.seal();
    const tooLow = this.game.skills
      .map(({ id, name }) => ({ id, name, level: this.game.levels()[id].level }))
      .filter((skill) => skill.level < lowest);
    return [
      {
        name: 'Average skill level',
        picture: 'xp',
        unit: 'Level',
        // Rounded down, so that it never looks as if the player is there already.
        have: Math.floor(this.game.skillLevels().average * 10) / 10,
        need: level,
      },
      {
        name: 'Chapters written',
        picture: 'researchDiscount',
        have: this.story.finished(),
        need: chapter,
      },
      // Those that are high enough share one line. The others have one each, to stand out.
      ...(tooLow.length === 0
        ? [{ name: 'Every skill', picture: 'taskSpeed', unit: 'Level', have: lowest, need: lowest }]
        : tooLow.map(({ id, name, level }) => ({
            name,
            picture: id,
            unit: 'Level',
            have: level,
            need: lowest,
          }))),
    ] as Need[];
  });
}

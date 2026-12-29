import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { RUINS } from './archaeology.data';
import { inText } from './archaeology.service';
import { GainText } from './gain-text';
import { RESOURCES, SKILLS, SkillId, RESEARCH } from './game.data';
import { QuestPlanner } from './quest-planner.service';
import { Goal } from './quest.service';
import { Need, Quest } from './quests.data';
import { RITUALS } from './rituals.data';
import { PLACES } from './wayfaring.data';

const VERBS: Record<SkillId, string> = {
  foraging: 'Pick',
  woodcutting: 'Chop',
  mining: 'Mine',
  refining: 'Refine',
  processing: 'Make',
  alchemy: 'Brew',
  runecrafting: 'Carve',
};

/** What a quest asks for, one line each. For a quest that the player is on, it shows how far they are. */
@Component({
  imports: [AmountPipe, GainText],
  selector: 'app-quest-needs',
  styles: `
    ul {
      display: grid;
      gap: 0.375rem;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      display: grid;
      grid-template-columns: 0.8125rem minmax(0, 1fr) auto;
      gap: 0 0.5rem;
      font-variant-numeric: tabular-nums;
    }
    /* A ring in front of each thing to do. It fills up once that is done. */
    li::before {
      content: '';
      box-sizing: border-box;
      width: 0.8125rem;
      height: 0.8125rem;
      margin-top: 0.3125rem;
      border: 2px solid var(--edge);
      border-radius: 50%;
    }
    li.bonus::before {
      border-color: var(--bonus);
      background: radial-gradient(circle, var(--bonus) 0 2.5px, transparent 3px);
    }
    progress {
      grid-column: 2 / -1;
      width: 100%;
      height: 3px;
      margin-top: 0.1875rem;
    }
  `,
  template: `
    <ul>
      @for (line of lines(); track $index) {
        <li [class.bonus]="line.isDone">
          <app-gain-text [text]="line.text" />
          @if (line.isDone && !active()) {
            <span>Done already</span>
          } @else if (line.goal.amount === 0) {
            <span>Done</span>
          } @else if (active() || line.need.kind === 'learn') {
            <span>{{ line.have | amount }} / {{ line.goal.amount | amount: 'round' }}</span>
          } @else {
            <span>{{ line.goal.amount | amount: 'round' }}</span>
          }
          @if (active() && !line.isDone) {
            <progress aria-hidden="true" [value]="line.have" [max]="line.goal.amount"></progress>
          }
        </li>
      }
    </ul>
  `,
})
export class QuestNeeds {
  private readonly planner = inject(QuestPlanner);
  readonly quest = input.required<Pick<Quest, 'needs'>>();
  readonly goals = input.required<Goal[]>();
  /** Whether the player is on this quest, so that what they do counts. */
  readonly active = input(false, { transform: booleanAttribute });

  protected readonly lines = computed(() =>
    this.quest().needs.map((need, index) => {
      const goal = this.goals()[index];
      const have = Math.min(goal.amount, this.planner.have(need, goal));
      // On the board only research can be done already. The rest counts from when they take it on.
      const canBeDone = this.active() || need.kind === 'learn';
      return {
        need,
        goal,
        have: Math.floor(have),
        isDone: canBeDone && have >= goal.amount,
        text: describe(need, goal),
      };
    }),
  );
}

/** What to do, in words, without the number. */
export function describe(need: Need, { resource }: Goal): string {
  switch (need.kind) {
    case 'give':
      return `Hand over ${RESOURCES.find(({ id }) => id === resource)!.name}`;
    case 'work': {
      const { name, tier } = RESOURCES.find(({ id }) => id === resource)!;
      return `${VERBS[need.skill]} ${name} or better (tier ${tier} and up)`;
    }
    case 'train':
      return `Earn ${SKILLS.find(({ id }) => id === need.skill)!.name} XP`;
    case 'mana':
      return 'Make mana';
    case 'learn':
      return `Research ${RESEARCH.find(({ id }) => id === need.research)!.name}, to this rank`;
    case 'dig': {
      const ruin = RUINS.find(({ id }) => id === need.ruin);
      return ruin ? `Finish digs in ${inText(ruin.name)}` : 'Finish digs in any ruin';
    }
    case 'sweep':
      return 'Find everything in a dig';
    case 'trip':
      return `Send a familiar to ${inText(PLACES.find(({ id }) => id === need.place)!.name)} and back`;
    case 'trips':
      return 'Welcome familiars home from any trip';
    case 'ritual':
      return `Perform the ${RITUALS.find(({ id }) => id === need.ritual)!.name} ritual`;
    case 'wisps':
      return 'Catch wandering wisps';
    case 'events':
      return 'Deal with small events while you work';
    case 'improve':
      return 'Improve items';
    case 'craft':
      return 'Craft items, of any kind';
    case 'enchant':
      return 'Enchant items, or raise an enchantment';
    case 'write':
      return 'Write words on items';
    case 'buy':
      return 'Buy upgrades or buildings';
    case 'store':
      return 'Make a store bigger';
    case 'empower':
      return 'Empower an upgrade or a building';
    case 'research':
      return 'Finish ranks of any research';
    case 'floors':
      return 'Clear floors of the Long Stair, new ones or old ones';
    case 'drink':
      return 'Use bottles of any potion';
  }
}

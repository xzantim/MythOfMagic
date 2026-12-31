import { DecimalPipe, NgTemplateOutlet, PercentPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { AmountPipe, formatRate } from './amount.pipe';
import { KEEP_BACK, KeepBack, TOOL_NAMES } from './animation.data';
import { AnimatedTool, AnimationService } from './animation.service';
import { ArchaeologyService } from './archaeology.service';
import {
  FAMILIES,
  FamilyId,
  RESEARCH,
  RESOURCE_NAMES,
  ResourceId,
  Task,
  nameFor,
} from './game.data';
import { GameService } from './game.service';
import { InterludeService } from './interlude.service';
import { PerkService } from './perk.service';
import { PictureComponent } from './picture';
import { PrestigeService } from './prestige.service';
import { Stock } from './stock';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { TitleService } from './title.service';
import { TOOLS_TITLE } from './titles.data';
import { TOOL_DRAWINGS } from './tool-drawings.data';
import { PROBLEMS } from './tool-line';
import { TotalsService } from './totals.service';

/** Which card is choosing a task: the id of a tool, or a new one. */
type Choosing = number | 'new' | null;

const LIGHT_HANDS = RESEARCH.find(({ id }) => id === 'lightHands')!;

/** The Tools area: which tools are awake, what they do, and what that does to the player's mana. */
@Component({
  imports: [
    AmountPipe,
    DecimalPipe,
    NgTemplateOutlet,
    PercentPipe,
    PictureComponent,
    Stock,
    Switch,
    TimePipe,
  ],
  selector: 'app-animated-tools',
  styles: `
    :host {
      display: block;
    }
    /* The decision comes first: what the tools take, and what is left. */
    .mana {
      display: grid;
      gap: 0.375rem;
      box-sizing: border-box;
      max-width: 44rem;
      margin-bottom: 0.75rem;
      padding: 0.75rem;
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
      font-variant-numeric: tabular-nums;
    }
    .mana p {
      margin: 0;
      color: var(--muted);
      font-size: 0.875rem;
    }
    .sums {
      display: flex;
      flex-wrap: wrap;
      gap: 0.125rem 1.25rem;
    }
    .sums strong {
      color: var(--text);
    }
    .sums .risky strong {
      color: var(--warning);
    }
    /* The player's part of the income on the left, and what the tools take on the right. */
    .bar {
      display: flex;
      height: 0.625rem;
      overflow: hidden;
      border-radius: 5px;
      background: var(--well);
    }
    .bar span {
      background: var(--mana);
      transition: width 0.3s;
    }
    .bar .taken {
      background: repeating-linear-gradient(
        -45deg,
        var(--stone) 0 4px,
        color-mix(in srgb, var(--stone) 55%, var(--well)) 4px 8px
      );
    }
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(18rem, 100%), 1fr));
    }
    .tool {
      border: 1px solid var(--line);
      border-radius: var(--radius);
      background: var(--surface);
    }
    .tool.works {
      border-color: color-mix(in srgb, var(--mana) 55%, var(--line));
    }
    .tool.sleeps {
      border-style: dashed;
      background: none;
    }
    .still .well {
      filter: grayscale(0.8);
      opacity: 0.7;
    }
    .job {
      display: block;
      color: var(--muted);
      font-size: 0.875rem;
    }
    .tool > progress {
      width: 100%;
      color: var(--mana);
    }
    .buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.5rem;
    }
    .buttons button {
      flex: 1;
      padding-inline: 0.5rem;
      white-space: nowrap;
    }
    .keep {
      display: grid;
      gap: 0.25rem;
      margin-top: 0.25rem;
    }
    label {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      min-height: 44px;
      cursor: pointer;
    }
    .choices {
      display: grid;
      gap: 0.375rem;
      /* Without this, the rows shrink to the least height of a button and cut off their text. */
      grid-auto-rows: max-content;
      max-height: 26rem;
      overflow-y: auto;
    }
    .choices button {
      display: grid;
      gap: 0.125rem;
      padding: 0.5rem 0.625rem;
      font-size: 0.875rem;
      font-weight: normal;
      text-align: left;
    }
    .choices button.active {
      border-color: var(--bonus);
    }
    .choices .now {
      margin-left: auto;
      color: var(--bonus);
    }
    .choices .name {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      color: var(--text);
      font-size: 1rem;
    }
    .choices app-picture {
      width: 1.75rem;
      height: 1.75rem;
    }
    .choices .fact > :first-child {
      color: var(--muted);
    }
    /* A full store of material is no problem here, so only a shortage is marked. */
    .needs app-stock {
      color: var(--muted);
    }
    .needs.short > :last-child,
    .needs.short app-stock {
      color: var(--warning);
    }
    .lighter {
      max-width: 44rem;
      margin: 0;
      padding: 0;
      list-style: none;
      color: var(--muted);
      font-size: 0.875rem;
    }
    .lighter li {
      display: flex;
      gap: 0.75rem;
      justify-content: space-between;
      padding: 0.375rem 0;
      border-bottom: 1px solid var(--line);
    }
    .lighter .has {
      color: var(--bonus);
    }
    .lighter span:last-child {
      flex: none;
      text-align: right;
    }
  `,
  template: `
    @if (!animation.isOpen()) {
      <p class="hint">You don’t know how to wake a tool yet.</p>
    } @else {
      <section class="mana" data-tour="tools.mana" aria-label="Your mana">
        <div class="sums">
          <span
            >Mana in <strong>{{ formatRate(game.manaIncome()) }}</strong></span
          >
          <span
            >Tools <strong>{{ drain() > 0 ? formatRate(-drain()) : '0/s' }}</strong></span
          >
          <span [class.risky]="left() < 0"
            >Remaining <strong>{{ formatRate(left()) }}</strong></span
          >
        </div>
        <div class="bar" aria-hidden="true">
          <span [style.width.%]="keptPercent()"></span>
          <span class="taken" [style.width.%]="100 - keptPercent()"></span>
        </div>
        <p>
          While it works, each tool uses up {{ animation.upkeep() | percent: '1.0-1' }} of the mana
          from your Magic upgrades and towers, on top of what its goods cost. You can keep
          {{ animation.places() }} awake.
          @if (animation.nextUpkeep(); as next) {
            To keep one more awake, a tool has to use {{ next | percent: '1.0-1' }} or less.
          }
        </p>
        @if (left() < 0) {
          <p class="risky">
            Your tools use more mana than you make, so your stock of mana is shrinking.
          </p>
        }
        @if (circle(); as goal) {
          <p>
            The next circle takes {{ goal.mana | amount: 'round' }} mana.
            @if (goal.withTools === null) {
              You won’t get there while your tools use this much.
            } @else {
              That’s {{ goal.withTools | time }} from now.
            }
            With your tools at rest, it’s {{ goal.without | time }}.
          </p>
        }
      </section>

      <div class="cards">
        @for (tool of animation.tools(); track tool.id) {
          @let problem = game.toolProblem(tool);
          <section
            class="card tool"
            [class.works]="!problem"
            [class.still]="problem"
            [attr.aria-label]="'The ' + toolNames[tool.task.family]"
          >
            <span class="card-top">
              <app-picture class="well" [of]="drawings[tool.task.family]" />
              <span class="card-name">
                The {{ toolNames[tool.task.family] }}
                <span class="job">{{ tool.task.name }}</span>
              </span>
            </span>
            <progress
              [attr.aria-label]="tool.task.name + ' progress'"
              [value]="animation.elapsed()[tool.id] ?? 0"
              [max]="tool.task.seconds"
            ></progress>
            @if (problem) {
              <span [class.risky]="problem !== 'resting'">{{ problems[problem] }}</span>
            } @else {
              <span class="bonus">Working</span>
            }
            <ng-container
              [ngTemplateOutlet]="needs"
              [ngTemplateOutletContext]="{ $implicit: tool.task, keep: tool.keep }"
            />
            <span class="fact">
              <span>Makes</span>
              <span>
                +{{ game.taskYield(tool.task) | amount }}
                {{ nameFor(names[tool.task.produces], game.taskYield(tool.task)) }}
                <app-stock [of]="tool.task.produces" />
              </span>
            </span>
            <span class="fact">
              <span>Time</span>
              <span> {{ game.toolSeconds(tool.task) | number: '1.0-1' }}s </span>
            </span>
            <span class="fact">
              <span>Mana</span>
              <span>{{ formatRate(-costOf(tool.task)) }}{{ problem ? ' when it works' : '' }}</span>
            </span>
            @if (choosing() === tool.id) {
              <ng-container [ngTemplateOutlet]="chooser" />
            } @else {
              <div class="keep">
                <span>Leave this much of the material</span>
                <app-switch
                  label="How much of the material to leave"
                  [options]="keepBack"
                  [value]="tool.keep"
                  (valueChange)="keep(tool, $event)"
                />
              </div>
              <label>
                <input
                  type="checkbox"
                  [checked]="tool.waitsWhenFull"
                  (change)="animation.change(tool.id, { waitsWhenFull: !tool.waitsWhenFull })"
                />
                Wait while the store is full
              </label>
            }
            <div class="buttons">
              <button
                type="button"
                [attr.aria-expanded]="choosing() === tool.id"
                (click)="choose(tool.id, tool.task.family)"
              >
                {{ choosing() === tool.id ? 'Never mind' : 'Change' }}
              </button>
              <button
                type="button"
                (click)="animation.change(tool.id, { isResting: !tool.isResting })"
              >
                {{ tool.isResting ? 'Wake it' : 'Let it rest' }}
              </button>
              <button type="button" (click)="game.removeTool(tool)">Hang it up</button>
            </div>
          </section>
        }
        @if (animation.tools().length < animation.places()) {
          <section class="card tool sleeps" data-tour="tools.sleeping" aria-label="A sleeping tool">
            <span class="card-top">
              <app-picture class="well" [of]="drawings[family()]" />
              <span class="card-name">A sleeping tool</span>
            </span>
            <span>
              It works at half your speed, on cloth, planks or bars. You learn nothing from it.
            </span>
            @if (choosing() === 'new') {
              <ng-container [ngTemplateOutlet]="chooser" />
            }
            <div class="buttons">
              <button
                type="button"
                [class.special]="choosing() !== 'new'"
                [attr.aria-expanded]="choosing() === 'new'"
                (click)="choose('new', family())"
              >
                {{ choosing() === 'new' ? 'Never mind' : 'Wake a tool' }}
              </button>
            </div>
          </section>
        }
      </div>

      @if (animation.tools().length > 0) {
        <p>
          <button type="button" (click)="restAll()">
            @if (isAllResting()) {
              Wake them all
            } @else {
              {{ interludes.has('hook') ? 'Thank the lamps' : 'Let them all rest' }}
            }
          </button>
        </p>
      }

      <h2>What makes tools cheaper to run</h2>
      <ul class="lighter">
        @for (each of lighter(); track each.name) {
          <li [class.has]="each.has">
            <span>{{ each.name }}</span>
            <span>{{ each.text }}</span>
          </li>
        }
      </ul>
    }

    <ng-template #chooser>
      <app-switch label="Kind of material" [options]="families" [(value)]="family" />
      <div class="choices">
        @for (task of tasks(); track task.id) {
          @let isCurrent = changing()?.task?.id === task.id;
          <button
            type="button"
            [class.active]="isCurrent"
            [attr.aria-pressed]="isCurrent"
            (click)="pick(task)"
          >
            <span class="name"
              ><app-picture [of]="task.produces" />{{ task.name }}
              @if (isCurrent) {
                <span class="caption now">Its task now</span>
              }
            </span>
            <ng-container
              [ngTemplateOutlet]="needs"
              [ngTemplateOutletContext]="{ $implicit: task, keep: changing()?.keep ?? firstKeep }"
            />
            <span class="fact">
              <span>Makes</span>
              <span>
                +{{ game.taskYield(task) | amount }}
                {{ nameFor(names[task.produces], game.taskYield(task)) }}
                <app-stock [of]="task.produces" />
              </span>
            </span>
            <span class="fact">
              <span>Time</span>
              <span>{{ game.toolSeconds(task) | number: '1.0-1' }}s</span>
            </span>
            <span class="fact">
              <span>Mana</span>
              <span>{{ formatRate(-costOf(task)) }}</span>
            </span>
          </button>
        }
      </div>
    </ng-template>

    <!-- The material for one loop, and why a tool can't use it if there is only what it leaves. -->
    <ng-template #needs let-task let-keep="keep">
      @let raw = rawOf(task);
      @let amount = task.cost[raw];
      @let kept = game.keptBack(raw, keep);
      @let have = game.amounts()[raw];
      <span class="fact needs" [class.short]="have < kept + amount">
        <span>Needs</span>
        <span>
          {{ amount | amount: 'round' }} {{ nameFor(names[raw], amount) }}
          <app-stock [of]="raw" />
        </span>
      </span>
      @if (kept > 0 && have < kept + amount) {
        <span class="risky">
          Leaves {{ kept | amount: 'round' }} in the store, so it starts at
          {{ kept + amount | amount: 'round' }}
        </span>
      }
    </ng-template>
  `,
})
export class AnimatedTools {
  protected readonly game = inject(GameService);
  protected readonly animation = inject(AnimationService);
  protected readonly interludes = inject(InterludeService);
  private readonly archaeology = inject(ArchaeologyService);
  private readonly perks = inject(PerkService);
  private readonly prestige = inject(PrestigeService);
  private readonly titles = inject(TitleService);
  private readonly totals = inject(TotalsService).totals;

  protected readonly drawings = TOOL_DRAWINGS;
  protected readonly toolNames = TOOL_NAMES;
  protected readonly problems = PROBLEMS;
  protected readonly keepBack = KEEP_BACK;
  protected readonly families = FAMILIES;
  protected readonly formatRate = formatRate;
  protected readonly names = RESOURCE_NAMES;
  protected readonly nameFor = nameFor;
  /** What a tool leaves in the store when the player has just woken it. */
  protected readonly firstKeep = KEEP_BACK[0].id;

  protected readonly choosing = signal<Choosing>(null);
  protected readonly family = signal<FamilyId>('wood');

  /** The tool that gets another task, or undefined for a new one. */
  protected readonly changing = computed(() =>
    this.animation.tools().find(({ id }) => id === this.choosing()),
  );

  protected readonly drain = this.game.toolDrain;
  /** What the player's own tasks use isn't in here, because that isn't about the tools. */
  protected readonly left = computed(() => this.game.manaIncome() - this.drain());
  protected readonly keptPercent = computed(() => {
    const income = this.game.manaIncome();
    return income > 0 ? Math.max(0, Math.min(100, (this.left() / income) * 100)) : 100;
  });

  /** How long the mana for the next circle takes, while a tool works and the player still needs some. */
  protected readonly circle = computed(() => {
    const mana = this.game.circleMana();
    const missing = mana - this.game.amounts().mana;
    const income = this.game.manaIncome();
    if (missing <= 0 || income <= 0 || this.drain() <= 0) return null;
    const left = this.left();
    return { mana, withTools: left > 0 ? missing / left : null, without: missing / income };
  });

  /** The cloth, planks or bars that the player can make, the newest first. */
  protected readonly tasks = computed(() =>
    this.game.tasks
      .filter(({ skill, family }) => skill === 'processing' && family === this.family())
      .filter((task) => this.game.isUnlocked(task))
      .reverse(),
  );

  protected readonly isAllResting = computed(() =>
    this.animation.tools().every(({ isResting }) => isResting),
  );

  /** What takes something off the upkeep, and how far the player is with it. */
  protected readonly lighter = computed(() => {
    const { animated } = this.totals();
    const ranks = this.game.ranks().lightHands;
    const deed = (id: string, name: string, goal: number, percent: number) => {
      const has = this.prestige.deedsDone().includes(id);
      const count = `${Math.min(animated, goal).toLocaleString('en')} / ${goal.toLocaleString('en')} goods`;
      return { name, has, text: has ? `−${percent}%` : count };
    };
    const isBack = this.prestige.rewrites() > 0;
    const hasBroom = !!this.archaeology.copies()['broom'];
    const hasTitle = this.titles.earned().includes(TOOLS_TITLE.id);
    return [
      {
        name: 'Light hands, on the Research tab',
        has: ranks > 0,
        text: `${ranks} / ${LIGHT_HANDS.costs.length} ranks`,
      },
      deed('tools100', 'The deed “Many hands”', 100, 3),
      deed('tools5000', 'The deed “Nobody asked them”', 5_000, 4),
      ...(isBack || this.perks.has('lightTouch')
        ? [
            {
              name: 'The perk “A light touch”',
              has: this.perks.has('lightTouch'),
              text: this.perks.has('lightTouch') ? '−15%' : 'For wisdom',
            },
          ]
        : []),
      ...(hasBroom ? [{ name: 'A worn broom', has: true, text: '−8%' }] : []),
      ...(isBack || hasTitle
        ? [
            {
              name: `The title “${TOOLS_TITLE.name}”`,
              has: hasTitle,
              text: hasTitle
                ? '−10%'
                : `${animated.toLocaleString('en')} / ${TOOLS_TITLE.goal.toLocaleString('en')} goods`,
            },
          ]
        : []),
    ];
  });

  /** What a tool works with. Whether there's enough of that decides what's worth choosing. */
  protected rawOf({ cost = {} }: Task): ResourceId {
    return (Object.keys(cost) as ResourceId[]).find((id) => id !== 'mana')!;
  }

  /** What a tool takes each second for a task: its upkeep, and the price of the loops. */
  protected costOf(task: Task): number {
    return this.game.toolUpkeep() + this.game.toolLoopMana(task);
  }

  protected choose(which: Choosing, family: FamilyId): void {
    this.family.set(family);
    this.choosing.update((now) => (now === which ? null : which));
  }

  protected pick(task: Task): void {
    const tool = this.changing();
    if (this.choosing() === 'new') this.game.wakeTool(task);
    if (tool) this.game.giveTool(tool, task);
    this.choosing.set(null);
  }

  protected keep(tool: AnimatedTool, keep: KeepBack): void {
    this.animation.change(tool.id, { keep });
  }

  protected restAll(): void {
    this.game.restTools(!this.isAllResting());
  }
}

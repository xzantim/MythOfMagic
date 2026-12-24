import { DecimalPipe, PercentPipe } from '@angular/common';
import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AmountPipe } from './amount.pipe';
import {
  ALL_ARTEFACTS,
  ANCIENT_LINES,
  COPIES_FOR_RANK,
  DEVICES,
  DEVICE_RANKS,
  MAX_ARCHAEOLOGY,
  MOST_SWEEPS,
  RANK_NAMES,
  RARITIES,
  RUINS,
  RuinId,
  WONDER_ODDS,
  artefactRank,
  deviceCost,
} from './archaeology.data';
import { ArchaeologyService, inText } from './archaeology.service';
import { Cost } from './cost';
import { PICK_STROKES, Tool, glimmerAt } from './dig';
import { DigGround } from './dig-ground';
import { DigHaul } from './dig-haul';
import { ExamineService } from './examine.service';
import { FindPicture } from './find-picture';
import { GameService } from './game.service';
import { LoreService } from './lore.service';
import { RuinScene } from './ruin-scene';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { ToolIcon } from './tool-icon';
import { DigArea, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** The Dig area of the Explore tab: the digging game, the blueprints and everything from the ruins. */
@Component({
  imports: [
    AmountPipe,
    Cost,
    DecimalPipe,
    DigGround,
    DigHaul,
    FindPicture,
    PercentPipe,
    PictureComponent,
    RuinScene,
    Switch,
    TimePipe,
    ToolIcon,
  ],
  selector: 'app-dig-site',
  styleUrl: './dig-site.css',
  templateUrl: './dig-site.html',
})
export class DigSite {
  protected readonly game = inject(GameService);
  protected readonly archaeology = inject(ArchaeologyService);
  protected readonly view = inject(ViewState);
  protected readonly lore = inject(LoreService);
  protected readonly examine = inject(ExamineService);
  private readonly injector = inject(Injector);
  private readonly site = viewChild<ElementRef<HTMLElement>>('site');

  protected readonly areas: { id: DigArea; name: string }[] = [
    { id: 'site', name: 'Site' },
    { id: 'blueprints', name: 'Blueprints' },
    { id: 'finds', name: 'Finds' },
  ];
  protected readonly tools: { id: Tool; name: string }[] = [
    { id: 'trowel', name: 'Trowel' },
    { id: 'pick', name: `Pickaxe (${PICK_STROKES})` },
  ];
  protected readonly chosenTool = signal<Tool>('trowel');
  /** The pickaxe goes away when there are too few strokes left for it. */
  protected readonly tool = computed<Tool>(() =>
    (this.game.dig()?.strokesLeft ?? 0) < PICK_STROKES ? 'trowel' : this.chosenTool(),
  );

  protected readonly chosenRuin = signal<RuinId | null>(null);
  /** The ruin to dig in: the one that the player chose, or else the newest. */
  protected readonly ruin = computed(() => {
    const ruins = this.archaeology.ruins();
    return ruins.find(({ id }) => id === this.chosenRuin()) ?? ruins.at(-1)!;
  });
  protected readonly digRuin = computed(() => RUINS.find(({ id }) => id === this.game.dig()?.ruin));
  protected readonly hasWonder = computed(() =>
    this.archaeology.wonders().includes(this.ruin().id),
  );
  /** Whether a wonder shines through the ground. */
  protected readonly glimmer = computed(() => {
    const dig = this.game.dig();
    return !!dig && glimmerAt(dig) !== null;
  });

  /** The blueprints of the ruins that the player has found. */
  protected readonly plans = computed(() =>
    this.archaeology.ruins().map((ruin) => {
      const device = DEVICES.find(({ id }) => id === ruin.blueprint);
      const line = ANCIENT_LINES.find(({ id }) => id === ruin.blueprint);
      return {
        ruin,
        device,
        name: device?.name ?? line!.name,
        description: device?.description ?? line!.description,
        pages: this.archaeology.pages()[ruin.blueprint] ?? 0,
        isDone: this.archaeology.hasBlueprint(ruin),
      };
    }),
  );

  protected readonly maxLevel = MAX_ARCHAEOLOGY;
  protected readonly mostSweeps = MOST_SWEEPS;
  /** With this few strokes left, the bar changes its colour. */
  protected readonly fewStrokes = 3;
  protected readonly pickStrokes = PICK_STROKES;
  protected readonly deviceRanks = DEVICE_RANKS;
  protected readonly deviceCost = deviceCost;
  protected readonly allArtefacts = ALL_ARTEFACTS.length;
  protected readonly allRuins = RUINS.length;
  protected readonly rarities = RARITIES;
  protected readonly rankNames = RANK_NAMES;
  protected readonly copiesForRank = COPIES_FOR_RANK;
  protected readonly artefactRank = artefactRank;
  protected readonly inText = inText;

  /** One dig in this many has a wonder in it. */
  protected odds(rich: boolean): number {
    return Math.ceil(WONDER_ODDS / this.archaeology.luck(rich));
  }

  protected start(withLead: boolean): void {
    this.chosenTool.set('trowel');
    this.game.startDig(this.ruin(), withLead);
    // Brings the whole ground onto a phone's screen, once Angular has drawn it. The tests have no
    // real screen to scroll.
    afterNextRender(
      () => this.site()?.nativeElement.scrollIntoView?.({ block: 'start', behavior: 'smooth' }),
      { injector: this.injector },
    );
  }

  protected openTexts(): void {
    this.view.storyArea.set('lore');
    this.view.activeTab.set('Story');
  }

  protected openCrafting(): void {
    this.view.equipmentArea.set('crafting');
    this.view.craftingArea.set('make');
    this.view.activeTab.set('Equipment');
  }
}

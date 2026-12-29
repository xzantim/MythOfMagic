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
import { DelveService } from './delve.service';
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
  TRAIL_LUCK,
  WONDER_ODDS,
  artefactRank,
  deviceCost,
} from './archaeology.data';
import { AreaService } from './area.service';
import { ArchaeologyService, inText } from './archaeology.service';
import { Cost } from './cost';
import { Helper, PICK_STROKES, Tool, glimmerAt, pickStrokes } from './dig';
import { DigGround } from './dig-ground';
import { DigHaul } from './dig-haul';
import { FAMILIARS, Familiar, FamiliarId } from './familiars.data';
import { FamiliarService } from './familiar.service';
import { ExamineService } from './examine.service';
import { FindPicture } from './find-picture';
import { Amounts, RESOURCE_NAMES } from './game.data';
import { GameService } from './game.service';
import { knackText } from './knacks.data';
import { LoreService } from './lore.service';
import { POTIONS, Potion, oilTiles } from './potions.data';
import { PrestigeService } from './prestige.service';
import { THIRD_EYE_TILES } from './rituals.data';
import { RuinScene } from './ruin-scene';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { ToolIcon } from './tool-icon';
import { DigArea, DigHelper, ViewState } from './view-state';
import { PictureComponent } from './picture';
import { WayfaringService } from './wayfaring.service';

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
  private readonly delve = inject(DelveService);
  protected readonly game = inject(GameService);
  protected readonly archaeology = inject(ArchaeologyService);
  protected readonly view = inject(ViewState);
  protected readonly lore = inject(LoreService);
  protected readonly examine = inject(ExamineService);
  protected readonly familiars = inject(FamiliarService);
  protected readonly prestige = inject(PrestigeService);
  private readonly wayfaring = inject(WayfaringService);
  private readonly injector = inject(Injector);
  private readonly site = viewChild<ElementRef<HTMLElement>>('site');

  private readonly later = inject(AreaService);
  protected readonly areas = computed(() =>
    this.later.shown<DigArea>(
      [
        { id: 'site', name: 'Site' },
        { id: 'blueprints', name: 'Blueprints' },
        { id: 'finds', name: 'Finds' },
      ],
      this.view.digArea(),
    ),
  );
  /** The strokes that the pickaxe takes now. The dragon makes it lighter for a while. */
  protected readonly pickStrokes = computed(() => {
    const dig = this.game.dig();
    return dig ? pickStrokes(dig) : PICK_STROKES;
  });
  protected readonly tools = computed<{ id: Tool; name: string }[]>(() => [
    { id: 'trowel', name: 'Trowel' },
    { id: 'pick', name: `Pickaxe (${this.pickStrokes()})` },
  ]);
  protected readonly chosenTool = signal<Tool>('trowel');
  /** The pickaxe goes away when there are too few strokes left for it. */
  protected readonly tool = computed<Tool>(() =>
    (this.game.dig()?.strokesLeft ?? 0) < this.pickStrokes() ? 'trowel' : this.chosenTool(),
  );

  protected readonly chosenRuin = signal<RuinId | null>(null);
  /** The ruin to dig in: the one that the player chose, or else the newest. */
  protected readonly ruin = computed(() => {
    const ruins = this.archaeology.ruins();
    return ruins.find(({ id }) => id === this.chosenRuin()) ?? ruins.at(-1)!;
  });
  protected readonly digRuin = computed(() => RUINS.find(({ id }) => id === this.game.dig()?.ruin));
  /** What finding the hidden ruin costs now, in words. */
  protected readonly leadsText = computed(() => {
    const leads = this.archaeology.leadsToHidden();
    if (leads === 0) return 'no more leads';
    return leads === 1 ? '1 lead' : `${leads} leads`;
  });
  protected readonly hasWonder = computed(() =>
    this.archaeology.wonders().includes(this.ruin().id),
  );
  /** Whether a wonder shines through the ground. */
  protected readonly glimmer = computed(() => {
    const dig = this.game.dig();
    return !!dig && glimmerAt(dig) !== null;
  });

  /** The familiars that could come along: all but the ones on a trip. */
  protected readonly helpers = computed(() =>
    this.familiars.resting()
      ? []
      : FAMILIARS.filter(
          ({ id }) => this.familiars.found().includes(id) && !this.wayfaring.isAway(id),
        ),
  );
  /** The one that comes to the next dig, or null if nobody does. */
  protected readonly helper = computed<Familiar | null>(() => {
    const choice = this.view.digHelper();
    const id = choice === 'companion' ? this.familiars.companionId() : choice;
    return this.helpers().find((each) => each.id === id) ?? null;
  });
  protected readonly helperKnack = computed(() => {
    const helper = this.helper();
    return helper && knackText(helper.id, this.familiars.level(helper.id));
  });
  /** Everyone who could be the second one. */
  protected readonly seconds = computed(() =>
    this.prestige.hasRule('secondHelper') && this.helper()
      ? this.helpers().filter((each) => each !== this.helper())
      : [],
  );
  protected readonly second = computed<Familiar | null>(
    () => this.seconds().find(({ id }) => id === this.view.digSecond()) ?? null,
  );
  protected readonly secondKnack = computed(() => {
    const second = this.second();
    return second && knackText(second.id, this.familiars.level(second.id));
  });
  /** The ones that are digging along now. */
  protected readonly digging = computed(() => {
    const dig = this.game.dig();
    return FAMILIARS.filter(({ id }) => id === dig?.helper?.id || id === dig?.second?.id);
  });
  protected readonly oils = computed(() =>
    POTIONS.filter(({ id, family }) => family.id === 'wood' && this.game.amounts()[id] >= 1),
  );
  /** The oil for the next dig. The player keeps their choice, but it needs a bottle. */
  protected readonly oil = computed<Potion | null>(
    () => this.oils().find(({ id }) => id === this.view.digOil()) ?? null,
  );
  /** Whether a covered tile shows what is in it. */
  protected readonly hasMarks = computed(() => {
    const dig = this.game.dig();
    return !!dig && dig.known.some((tile) => !dig.open.includes(tile));
  });
  protected readonly names = RESOURCE_NAMES;
  protected readonly oilTiles = oilTiles;
  protected readonly eyeTiles = THIRD_EYE_TILES;
  protected readonly floor = Math.floor;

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

  /** Whoever has been down the Long Stair knows what is under the cistern. */
  protected readonly knowsStair = computed(() => this.delve.best() > 0);
  protected readonly maxLevel = MAX_ARCHAEOLOGY;
  protected readonly mostSweeps = MOST_SWEEPS;
  protected readonly trailLuck = TRAIL_LUCK;
  /** With this few strokes left, the bar changes its colour. */
  protected readonly fewStrokes = 3;
  protected readonly deviceRanks = DEVICE_RANKS;
  protected readonly deviceCost = deviceCost;
  protected readonly allArtefacts = ALL_ARTEFACTS.length;
  protected readonly allRuins = RUINS.length;
  protected readonly rarities = RARITIES;
  protected readonly rankNames = RANK_NAMES;
  protected readonly copiesForRank = COPIES_FOR_RANK;
  protected readonly artefactRank = artefactRank;
  protected readonly inText = inText;

  /** A path can make the leads come faster. */
  protected readonly secondsToLead = computed(() => {
    const seconds = this.archaeology.secondsToLead();
    return seconds === null ? null : seconds / this.prestige.effects().leads;
  });

  /** One dig in this many has a wonder in it. */
  protected odds(rich: boolean): number {
    return Math.ceil(WONDER_ODDS / this.luck(rich));
  }

  protected luck(rich: boolean): number {
    const [helper, second] = [this.helper(), this.second()].map((each) => this.asHelper(each));
    return this.archaeology.luck(rich, false, helper, second);
  }

  private asHelper(familiar: Familiar | null): Helper | null {
    return familiar && { id: familiar.id, level: this.familiars.level(familiar.id) };
  }

  protected chooseHelper(id: string): void {
    this.view.digHelper.set(id as DigHelper);
  }

  protected chooseSecond(id: string): void {
    this.view.digSecond.set(id as FamiliarId | 'none');
  }

  protected chooseOil(id: string): void {
    this.view.digOil.set(id as Potion['id'] | 'none');
  }

  /** A template can't build an object with a name that it works out, so this does it. */
  protected bottleCost({ id }: Potion): Amounts {
    return { [id]: 1 };
  }

  protected start(withLead: boolean, onTrail = false): void {
    this.chosenTool.set('trowel');
    this.game.startDig(this.ruin(), withLead, this.helper(), this.oil(), this.second(), onTrail);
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
    this.view.craftingArea.set('equipment');
    this.view.benchArea.set('make');
    this.view.activeTab.set('Crafting');
  }
}

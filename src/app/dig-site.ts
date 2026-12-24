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
import {
  DIG_SIZE,
  FIND_KINDS,
  PICK_STROKES,
  Tool,
  canStrike,
  findAt,
  glimmerAt,
  hintAt,
  isOver,
  isWhole,
} from './dig';
import { GameService } from './game.service';
import { Switch } from './switch';
import { TimePipe } from './time.pipe';
import { DigArea, ViewState } from './view-state';

/** One tile of the ground, with everything that the template needs to draw it. */
interface Tile {
  index: number;
  open: boolean;
  slab: boolean;
  hint: number;
  /** What is in it, or null. The template only shows it once the player may know. */
  picture: string | null;
  whole: boolean;
  missed: boolean;
  canStrike: boolean;
  label: string;
}

/** The Dig area of the Gather tab: the digging game, the blueprints and everything from the ruins. */
@Component({
  imports: [AmountPipe, Cost, DecimalPipe, PercentPipe, Switch, TimePipe],
  selector: 'app-dig-site',
  styleUrl: './dig-site.css',
  templateUrl: './dig-site.html',
})
export class DigSite {
  protected readonly game = inject(GameService);
  protected readonly archaeology = inject(ArchaeologyService);
  protected readonly view = inject(ViewState);
  private readonly injector = inject(Injector);
  private readonly site = viewChild<ElementRef<HTMLElement>>('site');

  protected readonly areas: { id: DigArea; name: string }[] = [
    { id: 'site', name: 'Site' },
    { id: 'blueprints', name: 'Blueprints' },
    { id: 'finds', name: 'Finds' },
  ];
  protected readonly tools: { id: Tool; name: string }[] = [
    { id: 'trowel', name: 'Trowel' },
    { id: 'pick', name: `Pickaxe (${PICK_STROKES} strokes)` },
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
  protected readonly glimmer = computed(() => {
    const dig = this.game.dig();
    return dig && glimmerAt(dig);
  });

  protected readonly tiles = computed<Tile[]>(() => {
    const dig = this.game.dig();
    if (!dig) return [];
    const over = isOver(dig);
    return Array.from({ length: DIG_SIZE * DIG_SIZE }, (_, index) => {
      const open = dig.open.includes(index);
      const slab = !open && dig.slabs.includes(index);
      const find = findAt(dig, index);
      const kind = FIND_KINDS.find(({ id }) => id === find?.kind);
      const hint = hintAt(dig, index);
      const place = `Row ${Math.floor(index / DIG_SIZE) + 1}, column ${(index % DIG_SIZE) + 1}`;
      // A screen reader must not give away more than the screen does.
      const seen = kind && open ? kind.name : open ? `${hint} near` : slab ? 'slab' : 'covered';
      return {
        index,
        open,
        slab,
        hint,
        picture: kind?.picture ?? null,
        whole: !!find && isWhole(dig, find),
        missed: over && !open && !!find,
        canStrike: canStrike(dig, this.tool(), index),
        label: `${place}: ${seen}`,
      };
    });
  });

  /** The artefacts of the last haul, the rarest first. */
  protected readonly haulArtefacts = computed(() => {
    const artefacts = this.game.lastHaul()?.haul.artefacts ?? [];
    const count = (id: string) => artefacts.filter((each) => each.id === id).length;
    return [...new Set(artefacts)]
      .map(({ id, name }) => ({
        name: count(id) > 1 ? `${name} ×${count(id)}` : name,
        rarity: RUINS.map((ruin) => ruin.artefacts.findIndex((each) => each.id === id)).find(
          (index) => index >= 0,
        )!,
        isNew: this.archaeology.copies()[id] === count(id),
      }))
      .sort((a, b) => b.rarity - a.rarity);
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

  protected openCrafting(): void {
    this.view.equipmentArea.set('crafting');
    this.view.craftingArea.set('make');
    this.view.activeTab.set('Equipment');
  }
}

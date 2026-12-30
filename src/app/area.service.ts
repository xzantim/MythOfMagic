import { Injectable, computed, effect, inject, untracked } from '@angular/core';
import { AnimationService } from './animation.service';
import { AttributeService } from './attribute.service';
import { DreamService } from './dream.service';
import { EggService } from './egg.service';
import { FamiliarService } from './familiar.service';
import { FestivalService } from './festival.service';
import { FAMILIES, SECOND_LEVELS } from './game.data';
import { GameService } from './game.service';
import { GuildPlanner } from './guild-planner.service';
import { ListeningPlanner } from './listening-planner.service';
import { PotionService } from './potion.service';
import { POTIONS, stepLevel } from './potions.data';
import { QuestPlanner } from './quest-planner.service';
import type { Tab } from './tab-icon';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';
import { VoidService } from './void.service';

/** The areas of the Crafting tab that have areas of their own. */
const PARENT_NAMES = { processing: 'Processing', alchemy: 'Alchemy', equipment: 'Equipment' };

interface Later {
  tab: Tab;
  name: string;
  /** The area that it's in, if it isn't in the first row of its tab. */
  under?: keyof typeof PARENT_NAMES;
}

/** The areas that only appear once the player can do something there, with the tab that they're on. */
const LATER = {
  potions: { tab: 'Magic', name: 'Potions' },
  spells: { tab: 'Magic', name: 'Spells' },
  shaping: { tab: 'Magic', name: 'Mana shaping' },
  void: { tab: 'Magic', name: 'The void' },
  tools: { tab: 'Crafting', under: 'processing', name: 'Tools' },
  alchemy: { tab: 'Crafting', name: 'Alchemy' },
  concentrate: { tab: 'Crafting', under: 'alchemy', name: 'Concentrate' },
  carve: { tab: 'Crafting', name: 'Runecrafting' },
  trips: { tab: 'Explore', name: 'Trips' },
  quests: { tab: 'Explore', name: 'Quests' },
  guilds: { tab: 'Explore', name: 'Guilds' },
  dreams: { tab: 'Explore', name: 'Dreams' },
  stair: { tab: 'Explore', name: 'The Stair' },
  festival: { tab: 'Explore', name: 'Festival' },
  blueprints: { tab: 'Explore', name: 'Blueprints' },
  finds: { tab: 'Explore', name: 'Finds' },
  familiars: { tab: 'Equipment', name: 'Familiars' },
  improve: { tab: 'Crafting', under: 'equipment', name: 'Improve' },
  enchant: { tab: 'Crafting', under: 'equipment', name: 'Enchant' },
  write: { tab: 'Crafting', under: 'equipment', name: 'Write' },
  listening: { tab: 'Buildings', name: 'The Temple' },
} satisfies Record<string, Later>;
type LaterId = keyof typeof LATER;
const LATER_IDS = Object.keys(LATER) as LaterId[];

const laterOf = (id: LaterId): Later => LATER[id];

/** Where to find an area, for the log: "on the Crafting tab, under Equipment". */
const placeOf = (id: LaterId): string => {
  const { tab, under } = laterOf(id);
  return `on the ${tab} tab${under ? `, under ${PARENT_NAMES[under]}` : ''}`;
};

/** The Alchemy level for the first step of the easiest potion. */
const CONCENTRATE_LEVEL = Math.min(...POTIONS.map((potion) => stepLevel(potion, 1)));

/**
 * Knows which areas of the tabs the player can use. The others stay out of sight, so that a new
 * player has less to take in. An area that opens gets a dot until the player has looked at it.
 */
@Injectable({ providedIn: 'root' })
export class AreaService {
  private readonly game = inject(GameService);
  private readonly animation = inject(AnimationService);
  private readonly view = inject(ViewState);
  private readonly attributes = inject(AttributeService);
  private readonly dreams = inject(DreamService);
  private readonly eggs = inject(EggService);
  private readonly familiars = inject(FamiliarService);
  private readonly festivals = inject(FestivalService);
  private readonly guilds = inject(GuildPlanner);
  private readonly listening = inject(ListeningPlanner);
  private readonly potions = inject(PotionService);
  private readonly quests = inject(QuestPlanner);
  private readonly void = inject(VoidService);
  private readonly totals = inject(TotalsService).totals;

  /** `equal` leaves the page alone while the player's numbers change and the areas don't. */
  private readonly open = computed<LaterId[]>(
    () => {
      const { brewed, carved, crafted, dug, refined, rewritten } = this.totals();
      // After a rewrite the player knows all of these, even if they have to work up to them again.
      const isBack = rewritten > 0;
      const canGatherSecond = FAMILIES.some(
        ({ skill }) => this.game.levels()[skill].level >= SECOND_LEVELS[0],
      );
      const isOpen: Record<LaterId, boolean> = {
        potions: isBack || brewed > 0,
        spells: isBack || carved > 0,
        shaping: isBack || carved > 0,
        void: this.void.isOpen(),
        tools: this.animation.isOpen(),
        alchemy: isBack || brewed > 0 || canGatherSecond,
        concentrate: isBack || this.potions.alchemyLevel() >= CONCENTRATE_LEVEL,
        carve: isBack || carved > 0 || refined > 0,
        trips: this.familiars.found().length > 0,
        quests: this.quests.isOpen(),
        guilds: this.guilds.isOpen(),
        dreams: this.dreams.open().length > 0 || this.dreams.beaten().length > 0,
        stair: this.attributes.isOpen(),
        festival: isBack || (this.quests.isOpen() && !!this.festivals.current()),
        blueprints: isBack || dug > 0,
        finds: isBack || dug > 0,
        familiars: isBack || dug > 0 || this.familiars.found().length > 0 || this.eggs.isKnown(),
        improve: isBack || crafted > 0,
        enchant: isBack || crafted > 0,
        write: isBack || crafted > 0,
        listening: this.listening.isOpen(),
      };
      return LATER_IDS.filter((id) => isOpen[id]);
    },
    { equal: (a, b) => a.join() === b.join() },
  );

  constructor() {
    let last = { loads: -1, open: [] as LaterId[] };
    effect(() => {
      const now = { loads: this.game.loads(), open: this.open() };
      // What's open in a game that has just been loaded is no news.
      const added =
        now.loads === last.loads ? now.open.filter((id) => !last.open.includes(id)) : [];
      last = now;
      if (added.length > 0) untracked(() => this.tellOf(added));
    });
    // Whoever is at an area has seen it.
    effect(() => {
      const here = this.view.newAreas().filter((id) => this.isAt(id as LaterId));
      if (here.length === 0) return;
      untracked(() =>
        this.view.newAreas.update((areas) => areas.filter((id) => !here.includes(id))),
      );
    });
  }

  /**
   * The ones of these areas to show, with a dot if they're new. The one that the player is at always
   * stays, such as when they look at its tips before they can use it.
   */
  shown<T extends string>(areas: { id: T; name: string }[], current: T): typeof areas {
    return areas
      .filter(({ id }) => !(id in LATER) || id === current || this.isOpen(id))
      .map((area) => {
        const isNew = this.isNew(area.id) || this.hasNewUnder(area.id);
        const hasDot = isNew && area.id !== current && !area.name.endsWith(' •');
        return hasDot ? { ...area, name: `${area.name} •` } : area;
      });
  }

  /** Whether a tab has an area that the player hasn't looked at yet. */
  hasNewOn(tab: Tab): boolean {
    return LATER_IDS.some((id) => LATER[id].tab === tab && this.isNew(id));
  }

  /** Whether something new is inside this area of the open tab, so that the dots lead there. */
  private hasNewUnder(area: string): boolean {
    const tab = this.view.activeTab();
    return LATER_IDS.some((id) => {
      const later = laterOf(id);
      return later.tab === tab && later.under === area && this.isNew(id);
    });
  }

  private isOpen(id: string): boolean {
    return this.open().includes(id as LaterId);
  }

  private isNew(id: string): boolean {
    return this.view.newAreas().includes(id) && this.isOpen(id);
  }

  private isAt(id: LaterId): boolean {
    const { view } = this;
    if (LATER[id]?.tab !== view.activeTab()) return false;
    switch (view.activeTab()) {
      case 'Magic':
        return view.magicArea() === id;
      case 'Crafting':
        return (
          view.craftingArea() === id ||
          (view.craftingArea() === 'processing' && view.processingArea() === id) ||
          (view.craftingArea() === 'alchemy' && view.alchemyArea() === id) ||
          (view.craftingArea() === 'equipment' && view.benchArea() === id)
        );
      case 'Explore':
        return view.exploreArea() === id || (view.exploreArea() === 'dig' && view.digArea() === id);
      case 'Buildings':
        return view.buildingLine() === id;
      default:
        return view.equipmentArea() === id;
    }
  }

  private tellOf(added: LaterId[]): void {
    this.view.newAreas.update((areas) => [...new Set([...areas, ...added])]);
    for (const place of new Set(added.map(placeOf))) {
      const names = added.filter((id) => placeOf(id) === place).map((id) => LATER[id].name);
      this.game.addLog(`New ${place}: ${listOf(names)}.`);
    }
  }
}

/** Puts names in a sentence: "Improve, Enchant and Write". */
const listOf = (names: string[]): string =>
  names.length < 2 ? names.join() : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;

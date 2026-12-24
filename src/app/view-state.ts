import { Injectable, Signal, WritableSignal, effect, signal } from '@angular/core';
import { BuildingLineId, FamilyId } from './game.data';
import { Tab } from './tab-icon';

export type MagicArea = 'actions' | 'upgrades';
export type GatherArea = 'gather' | 'refine' | 'process';
/** The lines of buildings, and the stores beside them. */
export type BuildingArea = BuildingLineId | 'stores';
export type EquipmentArea = 'equipment' | 'crafting' | 'familiars';
export type CraftingArea = 'make' | 'improve' | 'enchant';
export type StoryArea = 'chapters' | 'deeds' | 'rewrite' | 'index' | 'studies';
export type Batch = '1' | '10' | 'max';
/** How many upgrades one tap buys. 'double' buys up to the next empowerment. */
export type BuyAmount = '1' | '10' | 'double' | 'max';
export type LevelAmount = '1' | 'max';
export type TapMode = 'start' | 'queue' | 'side';
export type CelebrationChoice = 'all' | 'big' | 'off';
export type QueueLoops = '10' | '100' | '1000' | 'all';

/** Apart from the game's own save, because losing it does no harm. */
export const VIEW_KEY = 'myth-of-magic.view';

/**
 * Remembers what the player last looked at. Angular destroys a tab's component when the player
 * leaves the tab, but a service lives as long as the page. The browser keeps it for the next visit.
 */
@Injectable({ providedIn: 'root' })
export class ViewState {
  /** What the browser keeps, under the name of each signal. remember() fills it. */
  private readonly remembered: Record<string, Signal<unknown>> = {};
  private readonly saved = readSaved();

  readonly activeTab = this.remember<Tab>('activeTab', [
    'Magic',
    'Gather',
    'Buildings',
    'Equipment',
    'Research',
    'Story',
    'Settings',
  ]);
  readonly magicArea = this.remember<MagicArea>('magicArea', ['actions', 'upgrades']);
  readonly gatherArea = this.remember<GatherArea>('gatherArea', ['gather', 'refine', 'process']);
  readonly family = this.remember<FamilyId>('family', ['plants', 'wood', 'metals']);
  readonly buildingLine = this.remember<BuildingArea>('buildingLine', [
    'garden',
    'camp',
    'mine',
    'tower',
    'stores',
  ]);
  readonly equipmentArea = this.remember<EquipmentArea>('equipmentArea', [
    'equipment',
    'crafting',
    'familiars',
  ]);
  readonly craftingArea = this.remember<CraftingArea>('craftingArea', [
    'make',
    'improve',
    'enchant',
  ]);
  readonly storyArea = this.remember<StoryArea>('storyArea', [
    'chapters',
    'deeds',
    'rewrite',
    'index',
    'studies',
  ]);
  /** Whether tapping a task starts it now, adds it to the queue or makes it the side task. */
  readonly tapMode = this.remember<TapMode>('tapMode', ['start', 'queue', 'side']);
  readonly queueLoops = this.remember<QueueLoops>('queueLoops', ['100', '10', '1000', 'all']);
  /** How many times one tap on an action card repeats it. */
  readonly batch = this.remember<Batch>('batch', ['1', '10', 'max']);
  readonly buyAmount = this.remember<BuyAmount>('buyAmount', ['1', '10', 'double', 'max']);
  /** How many improvements or enchantment levels one tap buys. */
  readonly levelAmount = this.remember<LevelAmount>('levelAmount', ['1', 'max']);
  /** Whether the goal, the rituals and the resources are open. Only phones fold them away. */
  readonly panelOpen = this.remember('panelOpen', [false, true]);
  /** Whether Gather explains refining and processing. */
  readonly showHelp = this.remember('showHelp', [true, false]);

  /** Which good news pops up on the screen. */
  readonly celebrations = this.remember<CelebrationChoice>('celebrations', ['all', 'big', 'off']);

  constructor() {
    // An effect runs again whenever a signal that it reads changes, so this saves every change.
    effect(() => {
      const values = Object.entries(this.remembered).map(([name, value]) => [name, value()]);
      try {
        localStorage.setItem(VIEW_KEY, JSON.stringify(Object.fromEntries(values)));
      } catch {
        // The browser blocks saving. Then the next visit starts from the first tab again.
      }
    });
  }

  /** Makes a signal that starts with the saved value, or with the first one that is allowed. */
  private remember<T>(name: string, allowed: readonly T[]): WritableSignal<T> {
    const saved = this.saved[name] as T;
    const value = signal(allowed.includes(saved) ? saved : allowed[0]);
    this.remembered[name] = value;
    return value;
  }
}

function readSaved(): Record<string, unknown> {
  try {
    return JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

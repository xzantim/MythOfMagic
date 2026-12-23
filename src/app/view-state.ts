import { Injectable, signal } from '@angular/core';
import { BuildingLineId, FamilyId } from './game.data';

export type MagicArea = 'actions' | 'upgrades';
export type GatherArea = 'gather' | 'refine' | 'process';
export type EquipmentArea = 'equipment' | 'crafting';
export type CraftingArea = 'make' | 'improve' | 'enchant';
export type StoryArea = 'chapters' | 'rewrite' | 'index' | 'studies';
export type Batch = '1' | '10' | 'max';
/** How many upgrades one tap buys. 'double' buys up to the next empowerment. */
export type BuyAmount = '1' | '10' | 'double' | 'max';
export type LevelAmount = '1' | 'max';
export type TapMode = 'start' | 'queue';
export type QueueLoops = '10' | '100' | '1000' | 'all';

/**
 * Remembers what the player last looked at. Angular destroys a tab's component when the player
 * leaves the tab, but a service lives as long as the page. None of this is saved.
 */
@Injectable({ providedIn: 'root' })
export class ViewState {
  readonly magicArea = signal<MagicArea>('actions');
  readonly gatherArea = signal<GatherArea>('gather');
  readonly family = signal<FamilyId>('plants');
  readonly buildingLine = signal<BuildingLineId>('garden');
  readonly equipmentArea = signal<EquipmentArea>('equipment');
  readonly craftingArea = signal<CraftingArea>('make');
  readonly storyArea = signal<StoryArea>('chapters');
  /** Whether tapping a task starts it now or adds it to the queue. */
  readonly tapMode = signal<TapMode>('start');
  readonly queueLoops = signal<QueueLoops>('100');
  /** How many times one tap on an action card repeats it. */
  readonly batch = signal<Batch>('1');
  readonly buyAmount = signal<BuyAmount>('1');
  /** How many improvements or enchantment levels one tap buys. */
  readonly levelAmount = signal<LevelAmount>('1');
}

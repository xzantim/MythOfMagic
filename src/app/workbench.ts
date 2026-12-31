import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { ATTRIBUTE_OF } from './attributes.data';
import { AttributeService } from './attribute.service';
import { AmountPipe } from './amount.pipe';
import { AreaService } from './area.service';
import { Cost } from './cost';
import { craftingXp, enchantingXp } from './crafting.data';
import { CraftingService } from './crafting.service';
import {
  Enchantment,
  BONUS_NAMES,
  FAMILIES,
  FOURTH_RUNES,
  Item,
  ItemId,
  MOST_PUSHES,
  TIERS,
  Tier,
  fourthCost,
  wordCost,
} from './game.data';
import { DivinityService } from './divinity.service';
import { GameService } from './game.service';
import { ItemQuality } from './item-quality';
import { PrestigeService } from './prestige.service';
import { QUALITIES, Quality } from './qualities.data';
import { RuneTier } from './rune-tier';
import { Switch } from './switch';
import { BenchArea, LevelAmount, ViewState } from './view-state';
import { PictureComponent } from './picture';
import { scrollToCard } from './jump-down';

/** Some items under one heading. */
interface ItemGroup {
  name: string;
  items: Item[];
}

/** Equipment on the Crafting tab: make, improve and enchant items, and write words on them. */
@Component({
  imports: [
    AmountPipe,
    Cost,
    DecimalPipe,
    ItemQuality,
    PercentPipe,
    PictureComponent,
    RuneTier,
    Switch,
  ],
  selector: 'app-workbench',
  templateUrl: './workbench.html',
})
export class Workbench {
  protected readonly game = inject(GameService);
  private readonly attributes = inject(AttributeService);
  protected readonly divinity = inject(DivinityService);
  private readonly prestige = inject(PrestigeService);
  protected readonly view = inject(ViewState);
  protected readonly crafting = inject(CraftingService);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly craftingXp = craftingXp;
  protected readonly enchantingXp = enchantingXp;
  /** What the player's level takes off the price of items, as a share. */
  protected readonly saved = computed(() => 1 - this.crafting.effects().itemCost!);
  /** How often each quality turns up at the player's level: 80 is once in 80 items. */
  protected readonly oneIn = (quality: Quality): number => quality.oneIn / this.crafting.luck();
  protected readonly qualities = QUALITIES;
  private readonly later = inject(AreaService);
  protected readonly areas = computed(() =>
    this.later.shown<BenchArea>(
      [
        { id: 'make', name: 'Make' },
        { id: 'improve', name: 'Improve' },
        { id: 'enchant', name: 'Enchant' },
        { id: 'write', name: 'Write' },
      ],
      this.view.benchArea(),
    ),
  );

  protected readonly levelAmounts: { id: LevelAmount; name: string }[] = [
    { id: '1', name: '×1' },
    { id: 'max', name: 'Max' },
  ];
  /** The service stops at the last level that the player can pay for, so Max can ask for any number. */
  protected readonly wantedLevels = computed(() =>
    this.view.levelAmount() === 'max' ? Infinity : 1,
  );

  /** What the player can make next, under the same headings as on the Equipment tab. */
  protected readonly toMake = computed(() =>
    this.bySlot(this.game.nextItems(), (rings) => [{ name: 'Rings', items: rings }]),
  );
  /** What they can improve. The rings on their fingers come before the rest, and low tiers first. */
  protected readonly toImprove = computed(() =>
    this.bySlot(
      [...this.game.usefulItems()].sort((a, b) => a.tier - b.tier),
      (rings) => [
        { name: 'Rings', items: rings.filter((ring) => this.game.isEquipped(ring)) },
        { name: 'Rings in the box', items: rings.filter((ring) => !this.game.isEquipped(ring)) },
      ],
    ),
  );

  private readonly chosenId = signal<ItemId | null>(null);
  /** The item to enchant: the one the player chose, or else their first item. */
  protected readonly chosen = computed(
    () =>
      this.game.usefulItems().find((item) => item.id === this.chosenId()) ??
      this.game.usefulItems().at(0),
  );

  /** Rings are too small to write on. */
  protected readonly writable = computed(() =>
    this.game.usefulItems().filter(({ slot }) => slot !== 'finger'),
  );
  /** The item to write on. The Enchant area can have a ring chosen, and then this is another one. */
  protected readonly page = computed(
    () => this.writable().find(({ id }) => id === this.chosenId()) ?? this.writable().at(0),
  );
  /** The tier of runes to write with, or null for the best that the player has enough of. */
  protected readonly runes = signal<Tier | null>(null);
  protected readonly wordCost = wordCost;
  protected readonly fourthCost = fourthCost;
  protected readonly fourthRunes = FAMILIES.map(({ id, name }) => ({
    id,
    name,
    bonus: FOURTH_RUNES[id],
  }));
  /** How strong words are at the moment. */
  protected readonly strength = computed(() => this.prestige.effects().words);
  protected readonly tiers = TIERS.length;

  /** Whether the item's word does nothing, because another item has the same one. */
  protected isWasted(item: Item): boolean {
    return (
      this.game.isEquipped(item) &&
      !!this.game.wordOn(item) &&
      !this.game.workingWords().some((each) => each.item === item)
    );
  }

  /** On how many items the same word works, in words. */
  protected readonly wordUses = computed(
    () => ['one item', 'two items', 'three items', 'four items'][this.game.wordUses() - 1],
  );

  protected readonly mostPushes = MOST_PUSHES;
  /** Whether the player knows about ancient shards. */
  protected readonly hasShards = computed(
    () => this.game.amounts().shards >= 1 || this.game.deedState().totals.dug > 0,
  );

  /** Depth is only for the attributes, which not every item has, and not every player. */
  protected enchantmentsFor({ line }: Item): Enchantment[] {
    const hasPoints = this.attributes.isOpen() && !!ATTRIBUTE_OF[line];
    return this.game.enchantments.filter(({ id }) => id !== 'depth' || hasPoints);
  }

  /** What the item's enchantment would give after one more push. */
  protected pushedAmount(item: Item): number {
    const current = this.game.enchanted()[item.id]!;
    const enchantment = this.game.enchantments.find(({ id }) => id === current.id)!;
    const level = current.level + this.game.pushLevels(item) + 1;
    return this.game.enchantmentAmount(item, enchantment, level);
  }

  /** The item that would lose its push if the player pushes this one. */
  protected otherPushed(item: Item): Item | null {
    const id = this.game.pushed()?.item;
    return id && id !== item.id ? this.game.items.find((each) => each.id === id)! : null;
  }

  protected readonly canMakeAny = computed(() =>
    this.game.nextItems().some((item) => this.game.canAfford(this.game.craftCost(item))),
  );

  constructor() {
    // Whoever comes from an empty slot goes straight to what fits there.
    afterNextRender(() => {
      const slot = this.view.makeFor();
      this.view.makeFor.set(null);
      const item = slot && this.game.nextItems().find((each) => each.slot === slot);
      if (item) scrollToCard(item.id);
    });
  }

  /** One group for each slot and then the rings, without the empty ones. */
  private bySlot(items: Item[], groupRings: (rings: Item[]) => ItemGroup[]): ItemGroup[] {
    return [
      ...this.game.slots.map(({ id, name }) => ({
        name,
        items: items.filter(({ slot }) => slot === id),
      })),
      ...groupRings(items.filter(({ slot }) => slot === 'finger')),
    ].filter((group) => group.items.length > 0);
  }

  protected openWearing(): void {
    this.view.equipmentArea.set('wearing');
    this.view.activeTab.set('Equipment');
  }

  protected choose(id: string): void {
    this.chosenId.set(id as ItemId);
  }
}

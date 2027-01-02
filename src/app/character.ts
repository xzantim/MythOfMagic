import { Component, computed, inject } from '@angular/core';
import { About } from './about';
import { AttributeService } from './attribute.service';
import { TrainingPanel } from './training-panel';
import { AmountPipe } from './amount.pipe';
import { ArchaeologyService } from './archaeology.service';
import { CraftingService } from './crafting.service';
import { CharacterService, percentText } from './character.service';
import { BONUS_NAMES, RESOURCE_NAMES, Upgrade } from './game.data';
import { Fold } from './fold';
import { GameService } from './game.service';
import { KeepsakeBench } from './keepsake-bench';
import { KeepsakeService } from './keepsake.service';
import { CollectionBook } from './collection-book';
import { Switch } from './switch';
import { CharacterArea, ViewState } from './view-state';
import { TitleService } from './title.service';
import { VisitWeek } from './visit-week';
import { WakingService } from './waking.service';
import { MasteryList } from './mastery-list';
import { MasteryService } from './mastery.service';
import { Mirror } from './mirror';
import { PictureComponent } from './picture';

/** The Character screen: levels, equipment, every bonus with its sources, and what the player owns. */
@Component({
  imports: [
    About,
    AmountPipe,
    CollectionBook,
    Fold,
    KeepsakeBench,
    MasteryList,
    Mirror,
    PictureComponent,
    Switch,
    TrainingPanel,
    VisitWeek,
  ],
  selector: 'app-character',
  styleUrl: './character.css',
  templateUrl: './character.html',
})
export class Character {
  protected readonly game = inject(GameService);
  protected readonly character = inject(CharacterService);
  protected readonly waking = inject(WakingService);
  protected readonly titles = inject(TitleService);
  protected readonly archaeology = inject(ArchaeologyService);
  protected readonly crafting = inject(CraftingService);
  protected readonly view = inject(ViewState);
  protected readonly keepsake = inject(KeepsakeService);
  private readonly attributes = inject(AttributeService);
  private readonly mastery = inject(MasteryService);
  /** Before the first level there is nothing to show yet. */
  protected readonly hasMastery = computed(() => this.mastery.total() > 0);
  protected readonly canTrain = this.attributes.isOpen;
  /** The keepsake is a surprise until the first rewrite. */
  protected readonly hasKeepsake = computed(
    () => this.keepsake.steps() + this.game.keepsakeSteps() > 0,
  );
  protected readonly areas = computed<{ id: CharacterArea; name: string }[]>(() => [
    { id: 'you', name: 'Character' },
    ...(this.hasMastery() ? [{ id: 'mastery' as const, name: 'Mastery' }] : []),
    ...(this.attributes.isOpen() ? [{ id: 'training' as const, name: 'Training' }] : []),
    ...(this.hasKeepsake() ? [{ id: 'keepsake' as const, name: 'Keepsake' }] : []),
    { id: 'book', name: 'Collection book' },
  ]);
  protected readonly bonusNames = BONUS_NAMES;
  protected readonly names = RESOURCE_NAMES;
  protected readonly percent = percentText;

  protected readonly worn = computed(() =>
    this.game.items.filter((item) => this.game.isEquipped(item)),
  );
  protected readonly studied = computed(() =>
    this.game.research.filter(({ id }) => this.game.ranks()[id] > 0),
  );
  /** The Magic upgrades and buildings that the player has, in lists. Empty lists are left out. */
  protected readonly owned = computed(() =>
    [{ name: 'Magic upgrades', tiers: this.game.upgrades }, ...this.game.buildingLines]
      .map(({ name, tiers }) => ({ name, tiers: tiers.filter((each) => this.count(each) > 0) }))
      .filter(({ tiers }) => tiers.length > 0),
  );

  protected count({ id }: Upgrade): number {
    return this.game.owned()[id];
  }

  /** What the empowerments of an upgrade multiply its output by. */
  protected empowerment({ id }: Upgrade): number {
    return 2 ** this.game.empowered()[id];
  }
}

import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { AmountPipe } from './amount.pipe';
import { ExamineService } from './examine.service';
import { Flash } from './flash';
import { FAMILIES, Resource, ResourceId } from './game.data';
import { GameService } from './game.service';
import { ResourceLine } from './resource-line';
import { InventoryGroup, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** How many tiers each group shows. The older ones fold away. */
const TIERS_SHOWN = 2;

interface Group {
  id: InventoryGroup;
  name: string;
  resources: Resource[];
  older: Resource[];
  /** All of them, for the light that goes on when one changes. */
  ids: ResourceId[];
  total: number;
  /** Whether something that the player still needs has no more room. */
  full: boolean;
}

/**
 * Everything that the player has. Beside the game it is a list with groups that open and close.
 * Above the game there is less room, so then it is a row of buttons that show one group at a time.
 */
@Component({
  imports: [AmountPipe, Flash, PictureComponent, ResourceLine],
  selector: 'app-inventory',
  styleUrl: './inventory.css',
  template: `
    @if (compact()) {
      <button
        type="button"
        class="mana-line"
        title="Examine"
        [appFlash]="['mana']"
        (click)="examine.show(mana)"
      >
        <app-picture of="mana" />
        <span>Mana</span>
        <strong>{{ floor(game.amounts().mana) | amount }}</strong>
        <span class="cap">/ {{ game.caps().mana | amount }}</span>
        @if (game.isFull('mana')) {
          <span class="risky">Full</span>
        } @else {
          <span class="cap">+{{ game.rate('mana') | amount }}/s</span>
        }
        <progress
          aria-label="Storage for Mana"
          [value]="game.amounts().mana"
          [max]="game.caps().mana"
        ></progress>
      </button>
      <div class="groups" role="group" aria-label="Inventory">
        @for (group of groups(); track group.id) {
          <button
            type="button"
            [class.active]="group.id === view.openGroup()"
            [attr.aria-expanded]="group.id === view.openGroup()"
            [appFlash]="group.ids"
            (click)="toggle(group.id)"
          >
            <app-picture [of]="group.id" />
            <span class="name">
              {{ group.name }}
              <span aria-hidden="true">{{ group.id === view.openGroup() ? '▴' : '▾' }}</span>
            </span>
            <span [class.risky]="group.full">
              {{ group.total | amount }}{{ group.full ? ' (full)' : '' }}
            </span>
          </button>
        }
      </div>
      @if (openGroup(); as group) {
        <div class="open">
          <p class="tip">Tap anything here to examine it.</p>
          @for (resource of group.resources; track resource.id) {
            <app-resource-line [resource]="resource" [appFlash]="[resource.id]" />
          }
          @if (group.older.length > 0) {
            <details>
              <summary>Older tiers</summary>
              @for (resource of group.older; track resource.id) {
                <app-resource-line [resource]="resource" [appFlash]="[resource.id]" />
              }
            </details>
          }
        </div>
      }
    } @else {
      <h2>Inventory</h2>
      <p class="tip">Click anything here to examine it.</p>
      <app-resource-line [resource]="mana" [appFlash]="['mana']" />
      @for (group of groups(); track group.id) {
        <details open>
          <summary><app-picture [of]="group.id" />{{ group.name }}</summary>
          @for (resource of group.resources; track resource.id) {
            <app-resource-line [resource]="resource" [appFlash]="[resource.id]" />
          }
          @if (group.older.length > 0) {
            <details class="older">
              <summary>Older tiers</summary>
              @for (resource of group.older; track resource.id) {
                <app-resource-line [resource]="resource" [appFlash]="[resource.id]" />
              }
            </details>
          }
        </details>
      }
    }
  `,
})
export class Inventory {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly examine = inject(ExamineService);
  /** Whether to take as little room as possible, for phones. */
  readonly compact = input(false, { transform: booleanAttribute });

  protected readonly mana = this.game.resources[0];
  /** Groups with nothing to show are left out. */
  protected readonly groups = computed<Group[]>(() =>
    [...FAMILIES, { id: 'rare' as const, name: 'Rare' }]
      .map(({ id, name }) => {
        const shown = this.game.resources.filter(
          (resource) => resource.group === id && this.game.isShown(resource),
        );
        const highest = Math.max(...shown.map(({ tier }) => tier ?? 0));
        const isOld = ({ tier }: Resource) => !!tier && tier <= highest - TIERS_SHOWN;
        const resources = shown.filter((resource) => !isOld(resource));
        const amounts = this.game.amounts();
        return {
          id,
          name,
          resources,
          older: shown.filter(isOld),
          ids: shown.map((resource) => resource.id),
          total: shown.reduce((sum, resource) => sum + Math.floor(amounts[resource.id]), 0),
          // Rare materials are often full without being needed, so they don't count.
          full: id !== 'rare' && resources.some((resource) => this.game.isFull(resource.id)),
        };
      })
      .filter(({ ids }) => ids.length > 0),
  );
  protected readonly openGroup = computed(
    () => this.groups().find(({ id }) => id === this.view.openGroup()) ?? null,
  );

  protected toggle(id: InventoryGroup): void {
    this.view.openGroup.update((open) => (open === id ? 'none' : id));
  }

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}

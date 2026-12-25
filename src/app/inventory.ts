import { Component, booleanAttribute, computed, inject, input } from '@angular/core';
import { AmountPipe, formatRate } from './amount.pipe';
import { ExamineService } from './examine.service';
import { Flash } from './flash';
import { FAMILIES, RESOURCES, Resource, ResourceId } from './game.data';
import { GameService } from './game.service';
import { ResourceLine } from './resource-line';
import { InventoryGroup, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** Only the newest tiers count towards whether a group is full. */
const TIERS_NEEDED = 2;

interface Group {
  id: InventoryGroup;
  name: string;
  resources: Resource[];
  /** All of them, for the light that goes on when one changes. */
  ids: ResourceId[];
  total: number;
  /** Whether something that the player still needs has no more room. */
  full: boolean;
}

/** Every group with all that belongs in it, the newest tier first, because the player needs that one most. */
const GROUPS = [...FAMILIES, { id: 'rare' as const, name: 'Rare' }].map(({ id, name }) => ({
  id,
  name,
  all: RESOURCES.filter(({ group }) => group === id).sort((a, b) => (b.tier ?? 0) - (a.tier ?? 0)),
}));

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
        <span class="have">
          <strong>{{ floor(game.amounts().mana) | amount }}</strong>
          <span class="cap"> / {{ game.caps().mana | amount: 'short' }}</span>
        </span>
        <span class="rate">
          <span class="label">Mana&ngsp;</span>
          @if (game.isFull('mana')) {
            <span class="risky">full</span>
          } @else {
            {{ formatRate(game.balance('mana')) }}
          }
        </span>
        <progress
          aria-label="Storage for Mana"
          [value]="game.amounts().mana"
          [max]="game.caps().mana"
        ></progress>
      </button>
      <!-- With four of them there's only room for the pictures, so the open list says its name. -->
      <div class="groups" role="group" aria-label="Kinds of materials">
        @for (group of groups(); track group.id) {
          <button
            type="button"
            [class.active]="group.id === view.openGroup()"
            [attr.aria-expanded]="group.id === view.openGroup()"
            [title]="group.name"
            [appFlash]="group.ids"
            (click)="toggle(group.id)"
          >
            <app-picture [of]="group.id" />
            <span class="name">
              {{ group.name }}
            </span>
            <span class="total" [class.risky]="group.full">
              {{ group.total | amount: 'short' }}
              @if (group.full) {
                <span class="full"> (full)</span>
              }
            </span>
          </button>
        }
      </div>
      @if (openGroup(); as group) {
        <div class="open">
          <p class="tip">
            <strong>{{ group.name }}.</strong> Tap anything to see what it’s for.
          </p>
          @for (resource of group.resources; track resource.id) {
            <app-resource-line [resource]="resource" [appFlash]="[resource.id]" />
          }
        </div>
      }
    } @else {
      <div class="top">
        <h2>Inventory</h2>
        <p class="tip">Click to see what it’s for.</p>
      </div>
      <app-resource-line [resource]="mana" [appFlash]="['mana']" />
      @for (group of groups(); track group.id) {
        <details open>
          <summary><app-picture [of]="group.id" />{{ group.name }}</summary>
          @for (resource of group.resources; track resource.id) {
            <app-resource-line [resource]="resource" [appFlash]="[resource.id]" />
          }
        </details>
      }
    }
  `,
})
export class Inventory {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly formatRate = formatRate;
  protected readonly examine = inject(ExamineService);
  /** Whether to take as little room as possible, for phones. */
  readonly compact = input(false, { transform: booleanAttribute });

  protected readonly mana = this.game.resources[0];
  /**
   * What is in each group. The amounts change all the time, but this seldom does. `equal` tells
   * Angular when two answers are the same, so that it leaves the lists on the page alone.
   */
  private readonly members = computed(
    () =>
      GROUPS.map(({ id, name, all }) => {
        const resources = all.filter((resource) => this.game.isShown(resource));
        return { id, name, resources, ids: resources.map((resource) => resource.id) };
      }).filter(({ ids }) => ids.length > 0), // groups with nothing to show are left out
    {
      equal: (a, b) =>
        a.length === b.length &&
        a.every(({ id, ids }, index) => id === b[index].id && String(ids) === String(b[index].ids)),
    },
  );
  protected readonly groups = computed<Group[]>(() =>
    this.members().map(({ id, name, resources, ids }) => {
      const highest = Math.max(...resources.map(({ tier }) => tier ?? 0));
      const amounts = this.game.amounts();
      return {
        id,
        name,
        resources,
        ids,
        total: resources.reduce((sum, resource) => sum + Math.floor(amounts[resource.id]), 0),
        // Rare materials and old tiers are often full without being needed, so they don't count.
        full:
          id !== 'rare' &&
          resources.some(
            (resource) =>
              (resource.tier ?? 0) > highest - TIERS_NEEDED && this.game.isFull(resource.id),
          ),
      };
    }),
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

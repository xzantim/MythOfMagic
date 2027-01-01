import {
  Component,
  Injector,
  afterNextRender,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { AmountPipe, formatRate } from './amount.pipe';
import { ExamineService } from './examine.service';
import { Flash } from './flash';
import { FAMILIES, RESOURCES, Resource, ResourceId } from './game.data';
import { GameService } from './game.service';
import { ResourceLine } from './resource-line';
import { InventoryGroup, ViewState } from './view-state';
import { PictureComponent } from './picture';

/** A group with no more lines than this shows all of them, so a new player sees what there is to get. */
const SHORT_GROUP = 12;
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
 * Everything that the player has. Above the game it's a row with the mana and a button for each group,
 * and one group can be open below it. Beside the game it's in two parts: the same row, which stays in
 * view, and further down the lists of all the groups that are open.
 */
@Component({
  imports: [AmountPipe, Flash, NgTemplateOutlet, PictureComponent, ResourceLine],
  selector: 'app-inventory',
  styleUrl: './inventory.css',
  template: `
    @if (compact() || bar()) {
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
            [class.active]="isOpen(group.id)"
            [attr.aria-expanded]="isOpen(group.id)"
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
      @if (compact() && openGroup(); as group) {
        <div class="open">
          <p class="tip">
            <strong>{{ group.name }}.</strong> Tap anything to see what it’s for.
          </p>
          <ng-container [ngTemplateOutlet]="lines" [ngTemplateOutletContext]="{ group }" />
        </div>
      }
    } @else {
      @for (group of openGroups(); track group.id) {
        <section class="list" [attr.data-group]="group.id" [attr.aria-label]="group.name">
          <div class="top">
            <h2>{{ group.name }}</h2>
            @if ($first) {
              <p class="tip">Click to see what it’s for.</p>
            }
          </div>
          <ng-container [ngTemplateOutlet]="lines" [ngTemplateOutletContext]="{ group }" />
        </section>
      }
    }
    <ng-template #lines let-group="group">
      @for (resource of listed(group); track resource.id) {
        <app-resource-line [resource]="resource" [appFlash]="[resource.id]" />
      }
      @if (emptyIn(group); as count) {
        <button
          type="button"
          class="empties"
          [attr.aria-expanded]="view.showEmpty()"
          (click)="view.showEmpty.set(!view.showEmpty())"
        >
          {{ view.showEmpty() ? 'Hide' : 'Show' }} {{ count }} empty
        </button>
      }
    </ng-template>
  `,
})
export class Inventory {
  protected readonly game = inject(GameService);
  protected readonly view = inject(ViewState);
  protected readonly formatRate = formatRate;
  protected readonly examine = inject(ExamineService);
  /** Whether to take as little room as possible, for phones. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** Whether this is the row that stays in view beside the game. */
  readonly bar = input(false, { transform: booleanAttribute });
  private readonly injector = inject(Injector);
  /**
   * What the player has had some of since the page opened. It stays in the list when it runs out, so
   * that the lines don't jump up and down while a task makes something and another one uses it.
   */
  private readonly had = signal<ReadonlySet<ResourceId>>(new Set());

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

  protected readonly openGroups = computed(() =>
    this.groups().filter(({ id }) => this.view.openGroups().includes(id)),
  );

  constructor() {
    effect(() => {
      const amounts = this.game.amounts();
      const more = this.game.resources.filter(({ id }) => amounts[id] >= 1 && !this.had().has(id));
      if (more.length > 0) this.had.update((had) => new Set([...had, ...more.map(({ id }) => id)]));
    });
  }

  protected isOpen(id: InventoryGroup): boolean {
    return this.compact() ? id === this.view.openGroup() : this.view.openGroups().includes(id);
  }

  /** The lines to show of a group: what the player has, or all of it if they asked for that. */
  protected listed(group: Group): Resource[] {
    if (this.view.showEmpty() || this.emptyIn(group) === 0) return group.resources;
    return group.resources.filter(({ id }) => this.had().has(id));
  }

  /** How many lines are empty, or 0 if the group is too short to hide them. */
  protected emptyIn({ resources }: Group): number {
    if (resources.length <= SHORT_GROUP) return 0;
    return resources.filter(({ id }) => !this.had().has(id)).length;
  }

  protected toggle(id: InventoryGroup): void {
    if (this.compact()) {
      this.view.openGroup.update((open) => (open === id ? 'none' : id));
      return;
    }
    const isOpening = !this.isOpen(id);
    this.view.openGroups.update((open) =>
      isOpening ? [...open, id] : open.filter((each) => each !== id),
    );
    // The lists are below the goals, so they may be out of sight.
    if (isOpening) {
      afterNextRender(
        () =>
          document.querySelector(`[data-group="${id}"]`)?.scrollIntoView?.({ block: 'nearest' }),
        { injector: this.injector },
      );
    }
  }

  // Round down, so the player never sees 15 mana while a cost of 15 is out of reach.
  protected readonly floor = Math.floor;
}

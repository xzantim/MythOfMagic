import { Component, computed, inject } from '@angular/core';
import { AreaService } from './area.service';
import { Concentrate } from './concentrate';
import { Switch } from './switch';
import { TaskArea, TaskList } from './task-list';
import { AlchemyArea, CraftingArea, ProcessingArea, ViewState } from './view-state';
import { Workbench } from './workbench';

/**
 * The Crafting tab: make something from what the player has gathered. Every area but
 * Runecrafting has a second row of buttons, because there is more than one thing to do there.
 */
@Component({
  imports: [Concentrate, Switch, TaskList, Workbench],
  selector: 'app-crafting',
  template: `
    <app-switch
      areas
      label="Processing, alchemy, runecrafting or equipment"
      [options]="areas()"
      [(value)]="view.craftingArea"
    />
    @if (view.craftingArea() === 'processing') {
      <app-switch
        label="Process or refine"
        [options]="processingAreas()"
        [(value)]="view.processingArea"
      />
    } @else if (view.craftingArea() === 'alchemy') {
      <app-switch
        label="Brew or concentrate"
        [options]="alchemyAreas()"
        [(value)]="view.alchemyArea"
      />
    }
    @if (taskArea(); as area) {
      <app-task-list [area]="area" />
    } @else {
      @defer (on immediate) {
        @if (view.craftingArea() === 'equipment') {
          <app-workbench />
        } @else {
          <app-concentrate />
        }
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    }
  `,
})
export class Crafting {
  protected readonly view = inject(ViewState);
  /** The area with tasks that is open, or null at the workbench and where potions are concentrated. */
  protected readonly taskArea = computed<TaskArea | null>(() => {
    switch (this.view.craftingArea()) {
      case 'processing':
        return this.view.processingArea();
      case 'alchemy':
        return this.view.alchemyArea() === 'brew' ? 'brew' : null;
      case 'carve':
        return 'carve';
      default:
        return null;
    }
  });
  private readonly later = inject(AreaService);
  protected readonly areas = computed(() =>
    this.later.shown<CraftingArea>(
      [
        { id: 'processing', name: 'Processing' },
        { id: 'alchemy', name: 'Alchemy' },
        { id: 'carve', name: 'Runecrafting' },
        { id: 'equipment', name: 'Equipment' },
      ],
      this.view.craftingArea(),
    ),
  );
  protected readonly processingAreas = computed(() =>
    this.later.shown<ProcessingArea>(
      [
        { id: 'process', name: 'Process' },
        { id: 'refine', name: 'Refine' },
      ],
      this.view.processingArea(),
    ),
  );
  protected readonly alchemyAreas = computed(() =>
    this.later.shown<AlchemyArea>(
      [
        { id: 'brew', name: 'Brew' },
        { id: 'concentrate', name: 'Concentrate' },
      ],
      this.view.alchemyArea(),
    ),
  );
}

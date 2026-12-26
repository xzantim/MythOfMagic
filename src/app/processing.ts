import { Component, computed, inject } from '@angular/core';
import { AreaService } from './area.service';
import { Concentrate } from './concentrate';
import { Switch } from './switch';
import { TaskList } from './task-list';
import { ProcessingArea, ViewState } from './view-state';

/** The Processing tab: make something from materials that the player has gathered. */
@Component({
  imports: [Concentrate, Switch, TaskList],
  selector: 'app-processing',
  template: `
    <app-switch
      areas
      data-tour="processing-areas"
      label="Process, refine, alchemy, concentrate or runecrafting"
      [options]="areas()"
      [(value)]="view.processingArea"
    />
    @if (taskArea(); as area) {
      <app-task-list [area]="area" />
    } @else {
      @defer (on immediate) {
        <app-concentrate />
      } @placeholder {
        <p class="hint">Loading…</p>
      } @error {
        <p class="hint">This part didn’t load. Reload the page and try again.</p>
      }
    }
  `,
})
export class Processing {
  protected readonly view = inject(ViewState);
  /** The area with tasks that is open, or null where the player concentrates potions. */
  protected readonly taskArea = computed(() => {
    const area = this.view.processingArea();
    return area === 'concentrate' ? null : area;
  });
  private readonly later = inject(AreaService);
  protected readonly areas = computed(() =>
    this.later.shown<ProcessingArea>(
      [
        { id: 'process', name: 'Process' },
        { id: 'refine', name: 'Refine' },
        { id: 'brew', name: 'Alchemy' },
        { id: 'concentrate', name: 'Concentrate' },
        { id: 'carve', name: 'Runecrafting' },
      ],
      this.view.processingArea(),
    ),
  );
}

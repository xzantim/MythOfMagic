import { Component, inject } from '@angular/core';
import { Switch } from './switch';
import { TaskList } from './task-list';
import { ProcessingArea, ViewState } from './view-state';

/** The Processing tab: make something from materials that the player has gathered. */
@Component({
  imports: [Switch, TaskList],
  selector: 'app-processing',
  template: `
    <app-switch
      areas
      data-tour="processing-areas"
      label="Process, refine, alchemy or runecrafting"
      [options]="areas"
      [(value)]="view.processingArea"
    />
    <app-task-list [area]="view.processingArea()" />
  `,
})
export class Processing {
  protected readonly view = inject(ViewState);
  protected readonly areas: { id: ProcessingArea; name: string }[] = [
    { id: 'process', name: 'Process' },
    { id: 'refine', name: 'Refine' },
    { id: 'brew', name: 'Alchemy' },
    { id: 'carve', name: 'Runecrafting' },
  ];
}

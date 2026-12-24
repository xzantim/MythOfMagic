import { Component } from '@angular/core';
import { MasteryPanel } from './mastery-panel';
import { TaskList } from './task-list';

/** The Gather tab: collect plants, wood and metals. Mastery is below, because it is about those too. */
@Component({
  imports: [MasteryPanel, TaskList],
  selector: 'app-gather',
  template: `
    <app-task-list area="gather" />
    <app-mastery-panel />
  `,
})
export class Gather {}

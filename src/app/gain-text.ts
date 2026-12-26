import { Component, computed, inject, input } from '@angular/core';
import { Examined, ExamineService } from './examine.service';
import { RESOURCES, nameFor } from './game.data';
import { REWARDS } from './uses.data';

/** Everything that can be examined, by each form of its name: "Oak logs", and "Oak log" for one. */
const BY_NAME = new Map<string, Examined>([
  ...RESOURCES.flatMap(({ id, name }): [string, Examined][] => [
    [name, { id, name }],
    [nameFor(name, 1), { id, name }],
  ]),
  // These two are often in the middle of a sentence.
  ['mana', { id: 'mana', name: 'Mana' }],
  ['ancient shards', { id: 'shards', name: 'Ancient shards' }],
  ...REWARDS.flatMap(({ id, name, names }) =>
    names.map((each): [string, Examined] => [each, { id, name }]),
  ),
]);

/** Finds the names in a text. The longest come first, so that it never stops at half a name. */
const NAMES = new RegExp(
  `\\b(${[...BY_NAME.keys()].sort((a, b) => b.length - a.length).join('|')})\\b`,
);

/**
 * A text about what the player gets, such as "+12 Oak planks". Every name in it can be tapped, to
 * see what that thing is for. It can't be used inside a button.
 */
@Component({
  selector: 'app-gain-text',
  styles: `
    button {
      min-height: 0;
      /* The padding makes a word easier to tap, and the margin keeps the lines where they were. */
      margin: -0.625rem 0;
      padding: 0.625rem 0;
      border: none;
      background: none;
      box-shadow: none;
      font: inherit;
      text-align: inherit;
      text-decoration: underline dotted;
      text-underline-offset: 0.2em;
    }
  `,
  // [textContent] keeps the text's own spaces, and adds none around it.
  template: `
    @for (part of parts(); track $index) {
      @if (part.thing; as thing) {
        <button
          type="button"
          title="What it’s for"
          [textContent]="part.text"
          (click)="examine.show(thing)"
        ></button>
      } @else {
        <span [textContent]="part.text"></span>
      }
    }
  `,
})
export class GainText {
  protected readonly examine = inject(ExamineService);
  readonly text = input.required<string>();
  protected readonly parts = computed(() =>
    // Splitting on a pattern with a group keeps the names that it finds.
    this.text()
      .split(NAMES)
      .filter((text) => text !== '')
      .map((text) => ({ text, thing: BY_NAME.get(text) ?? null })),
  );
}

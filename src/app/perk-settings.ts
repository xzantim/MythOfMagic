import { Component, computed, inject, input } from '@angular/core';
import { FAMILIES } from './game.data';
import { GameService } from './game.service';
import { PerkService, PerkSettings } from './perk.service';
import { PerkId } from './perks.data';
import { PEOPLE } from './quest-list.data';
import { STORES } from './storage.data';

interface Choice {
  key: keyof PerkSettings;
  label: string;
  none: string;
  options: { id: string; name: string }[];
}

/** What the player chooses for the perks that need it: a store, two skills, and somebody to invite. */
@Component({
  selector: 'app-perk-settings',
  styles: `
    .note {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }
    p {
      margin: 0;
    }
    label {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      align-items: center;
    }
    /* Some of the people have a long description. */
    select {
      min-width: 0;
      max-width: 100%;
    }
  `,
  template: `
    @for (perk of shown(); track perk.id) {
      <div class="note">
        <strong>{{ perk.name }}</strong>
        <p>{{ perk.text }}</p>
        @for (choice of perk.choices; track choice.key) {
          <label>
            {{ choice.label }}
            <select #select (change)="choose(choice.key, select.value)">
              <option value="" [selected]="!perks.settings()[choice.key]">{{ choice.none }}</option>
              @for (option of choice.options; track option.id) {
                <option [value]="option.id" [selected]="option.id === perks.settings()[choice.key]">
                  {{ option.name }}
                </option>
              }
            </select>
          </label>
        }
        @if (perk.id === 'teachingHand' && isSame()) {
          <p class="risky">Choose two different skills. This does nothing now.</p>
        }
      </div>
    }
  `,
})
export class PerkSettingsPanel {
  protected readonly perks = inject(PerkService);
  private readonly game = inject(GameService);
  /** Shows only the settings of this perk. */
  readonly only = input<PerkId>();

  private readonly all: { id: PerkId; name: string; text: string; choices: Choice[] }[] = [
    {
      id: 'bookmark',
      name: 'A bookmark',
      text: 'A quarter of everything in this store comes along when you rewrite, until the new store is half full.',
      choices: [
        {
          key: 'store',
          label: 'In your',
          none: 'No store yet',
          options: STORES.filter(({ id }) => FAMILIES.some((family) => family.id === id)),
        },
      ],
    },
    {
      id: 'teachingHand',
      name: 'A teaching hand',
      text: 'A third of the XP from work with one skill goes to another. Rewards aren’t shared.',
      choices: [
        { key: 'teacher', label: 'From', none: 'No skill yet', options: this.game.skills },
        { key: 'pupil', label: 'To', none: 'No skill yet', options: this.game.skills },
      ],
    },
    {
      id: 'invitation',
      name: 'A standing invitation',
      text: 'They always have a quest for you on the board, if there’s one you can do.',
      choices: [
        {
          key: 'guest',
          label: 'For',
          none: 'Nobody yet',
          options: PEOPLE.map(({ id, name, about }) => ({ id, name: `${name}, ${about}` })),
        },
      ],
    },
  ];
  protected readonly shown = computed(() =>
    this.all.filter(({ id }) => this.perks.has(id) && (!this.only() || this.only() === id)),
  );
  protected readonly isSame = computed(() => {
    const { teacher, pupil } = this.perks.settings();
    return teacher !== null && teacher === pupil;
  });

  protected choose(key: keyof PerkSettings, value: string): void {
    this.perks.set({ [key]: value || null });
    this.game.save();
  }
}

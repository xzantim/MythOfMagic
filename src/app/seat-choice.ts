import { Component, computed, inject, model } from '@angular/core';
import { SeatId } from './divinity.data';
import { DivinityService, LONGEST_GOD } from './divinity.service';
import { signOf } from './keepsake-signs.data';
import { SEAT_DRAWINGS } from './lodge-drawings.data';
import { SEATS, godName, seatOf } from './pantheon.data';
import { PictureComponent } from './picture';

/**
 * The seats that somebody can take, and a name for them. Once all nine are taken, they are all here
 * again, because a new self can join any of the gods.
 *
 * `[(seat)]` and `[(name)]` keep the choices in the component that shows this one.
 */
@Component({
  imports: [PictureComponent],
  selector: 'app-seat-choice',
  styles: `
    .cards {
      grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
      margin-bottom: 0.75rem;
    }
    .cards .well {
      width: 3.5rem;
      height: 3.5rem;
    }
    .active .well {
      border-color: var(--tint);
      box-shadow: 0 0 16px color-mix(in srgb, var(--tint) 55%, transparent);
    }
    label {
      display: grid;
      gap: 0.25rem;
      max-width: 24rem;
      margin-bottom: 1rem;
    }
    input {
      box-sizing: border-box;
      width: 100%;
      min-height: 44px;
      padding: 0.5rem 0.75rem;
      border: 1px solid var(--edge);
      border-radius: var(--radius);
      background: var(--raised);
      color: inherit;
      font: inherit;
      font-size: 1.125rem;
    }
  `,
  template: `
    <div class="cards" role="group" aria-label="Seats">
      @for (each of seats(); track each.id) {
        <button
          type="button"
          class="card"
          [class.active]="seat() === each.id"
          [attr.aria-pressed]="seat() === each.id"
          (click)="seat.set(each.id)"
        >
          <span class="card-top">
            <app-picture class="well" [of]="drawings[each.id]" />
            <span class="card-name">The seat of {{ each.name }}</span>
          </span>
          <span>{{ each.text }}</span>
          <span class="gives">
            <span class="caption">Permanently</span>
            <span>{{ each.gives }}</span>
            @if (!divinity.has(each.id)) {
              <span class="caption">With their sign on your keepsake</span>
              <span>{{ signOf(each.id).gives }}</span>
            }
          </span>
        </button>
      }
    </div>
    @if (asksName()) {
      <label>
        What people will call this god
        <input
          #field
          autocomplete="off"
          [maxLength]="longest"
          [placeholder]="unnamed()"
          [value]="name()"
          (input)="name.set(field.value)"
        />
      </label>
    }
  `,
})
export class SeatChoice {
  protected readonly divinity = inject(DivinityService);
  readonly seat = model.required<SeatId | null>();
  readonly name = model.required<string>();
  protected readonly longest = LONGEST_GOD;
  protected readonly drawings = SEAT_DRAWINGS;
  protected readonly signOf = signOf;
  protected readonly seats = computed(() => SEATS.filter(({ id }) => this.divinity.canTake(id)));
  /** A god who is there already keeps their name. */
  protected readonly asksName = computed(() => {
    const seat = this.seat();
    return seat !== null && !this.divinity.has(seat);
  });
  protected readonly unnamed = computed(() => {
    const seat = this.seat();
    return seat ? godName('', seatOf(seat).id) : '';
  });
}

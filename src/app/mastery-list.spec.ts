import { TestBed } from '@angular/core/testing';
import { MasteryList } from './mastery-list';
import { workForMastery } from './mastery.data';
import { MasteryService } from './mastery.service';

describe('MasteryList', () => {
  beforeEach(() => localStorage.clear());

  function show() {
    const fixture = TestBed.createComponent(MasteryList);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const names = () => [...page.querySelectorAll('li strong')].map((each) => each.textContent);
    return { fixture, page, names };
  }

  it('should show what the player can gather, and what they knew before a rewrite', () => {
    TestBed.inject(MasteryService).load({ plant3: workForMastery(12), plant1: workForMastery(50) });
    const { page, names } = show();
    expect(names()).toContain('Emberroots'); // the level for it is gone, but the mastery isn't
    expect(names()).not.toContain('Moonpetals');
    const rows = [...page.querySelectorAll('li')].map((each) => each.textContent);
    expect(rows[0]).toContain('Level 12');
    expect(rows[0]).toContain('Level 15: its tasks fail half as often');
    expect(rows[1]).toContain('Level 50, the highest');
  });

  it('should put the materials that are closest to a level first', () => {
    const halfway = (workForMastery(3) + workForMastery(4)) / 2;
    TestBed.inject(MasteryService).load({
      plant3: workForMastery(12),
      plant2: halfway,
      plant1: workForMastery(50),
    });
    const { fixture, page, names } = show();
    expect(names().slice(0, 3)).toEqual(['Emberroots', 'Moonpetals', 'Herbs']);
    page.querySelectorAll<HTMLButtonElement>('app-switch button')[1].click();
    fixture.detectChanges();
    expect(names().slice(0, 3)).toEqual(['Moonpetals', 'Emberroots', 'Herbs']);
  });
});

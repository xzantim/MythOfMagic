import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { About } from './about';
import { VIEW_KEY, ViewState } from './view-state';

@Component({
  imports: [About],
  template: `
    <h2>Titles</h2>
    <app-about topic="titles">Harder to get than a deed.</app-about>
  `,
})
class Example {}

describe('About', () => {
  /** Opens the screen, and gives back its button and its explanation. */
  function open() {
    const fixture = TestBed.createComponent(Example);
    fixture.detectChanges();
    TestBed.tick();
    const page: HTMLElement = fixture.nativeElement;
    const button = page.querySelector('button')!;
    const text = page.querySelector<HTMLElement>('.hint')!;
    return { button, text, refresh: () => fixture.detectChanges() };
  }

  beforeEach(() => localStorage.removeItem(VIEW_KEY));

  it('should be open the first time, and folded after that', () => {
    const first = open();
    expect(first.text.hidden).toBe(false);
    expect(first.text.textContent).toContain('Harder to get');
    expect(first.button.getAttribute('aria-expanded')).toBe('true');

    const second = open();
    expect(second.text.hidden).toBe(true);
    second.button.click();
    second.refresh();
    expect(second.text.hidden).toBe(false);
  });

  it('should remember on the next visit what the player has seen', () => {
    open();
    TestBed.resetTestingModule();
    expect(TestBed.inject(ViewState).seen()).toEqual(['titles']);
    expect(open().text.hidden).toBe(true);
  });

  it('should ignore a list that it can’t read', () => {
    localStorage.setItem(VIEW_KEY, JSON.stringify({ seen: 'titles' }));
    expect(TestBed.inject(ViewState).seen()).toEqual([]);
    expect(open().text.hidden).toBe(false);
  });
});

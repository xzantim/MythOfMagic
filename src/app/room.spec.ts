import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { App } from './app';
import { RESOURCES, TASKS } from './game.data';
import { GameService } from './game.service';
import { foldOlder } from './older-button';
import { Settings } from './settings';
import { TaskList } from './task-list';
import { ViewState } from './view-state';
import { WaitingList } from './waiting-list';
import { Waiting, WaitingService } from './waiting.service';

/** How the page makes the most of its room, and keeps what matters in view. */
describe('The room on the page', () => {
  const height = window.innerHeight;
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    window.innerHeight = height;
    document.documentElement.style.removeProperty('--text-scale');
  });

  async function start(tab: 'Gather' | 'Settings' = 'Gather') {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    const view = TestBed.inject(ViewState);
    view.tutorial.set('off');
    view.activeTab.set(tab);
    await fixture.whenStable();
    return { fixture, game, view, page: fixture.nativeElement as HTMLElement };
  }
  const task = (id: string) => TASKS.find((each) => each.id === id)!;

  describe('foldOlder', () => {
    const list = Array.from({ length: 20 }, (_, index) => index);

    it('should keep the newest, and whatever else has to stay, in their order', () => {
      expect(foldOlder(list, false).shown).toEqual(list.slice(8));
      expect(foldOlder(list, false, (each) => each === 2).shown).toEqual([2, ...list.slice(8)]);
      expect(foldOlder(list, false).older).toEqual(list.slice(0, 8));
      expect(foldOlder(list, true)).toEqual({ shown: list, older: list.slice(0, 8) });
    });

    it('should leave a list alone that is hardly too long', () => {
      expect(foldOlder(list.slice(0, 15), false)).toEqual({ shown: list.slice(0, 15), older: [] });
    });
  });

  it('should fold old tasks away, but not one that runs, not even after it stops', async () => {
    const { fixture, game, view, page } = await start();
    game.xp.update((xp) => ({ ...xp, foraging: 1e9 }));
    await fixture.whenStable();
    const herbs = () => page.querySelector('[data-tour="gather.plant1"]');
    expect(herbs()).toBeNull();
    expect(page.querySelector('app-older-button')?.textContent).toContain('Older materials');

    game.toggleTask(task('gather.plant1'));
    await fixture.whenStable();
    expect(herbs()).not.toBeNull();
    game.toggleTask(task('gather.plant1'));
    await fixture.whenStable();
    expect(herbs()).not.toBeNull();
    expect(page.querySelector('[data-tour="gather.berry1"]')).toBeNull();

    view.tutorial.set('on'); // it points at the first tasks
    await fixture.whenStable();
    expect(page.querySelector('[data-tour="gather.berry1"]')).not.toBeNull();
    expect(page.querySelector('app-older-button button')).toBeNull();
  });

  it('should say how many of the older tasks the player has the materials for', async () => {
    const fixture = TestBed.createComponent(TaskList);
    fixture.componentRef.setInput('area', 'brew');
    const game = TestBed.inject(GameService);
    TestBed.inject(ViewState).tutorial.set('off');
    const page = fixture.nativeElement as HTMLElement;
    game.xp.update((xp) => ({ ...xp, alchemy: 1e9 }));
    await fixture.whenStable();
    const button = () => page.querySelector('app-older-button button')!.textContent;
    expect(button()).not.toContain('ready');
    game.amounts.update((all) => ({ ...all, ...task('brew.plant1').cost }));
    await fixture.whenStable();
    expect(button()).toContain('1 ready');
  });

  it('should close the goals above the game when the player opens another tab', async () => {
    const width = window.innerWidth;
    window.innerWidth = 390;
    try {
      const { fixture, view } = await start();
      view.panelOpen.set(true);
      await fixture.whenStable();
      expect(view.panelOpen()).toBe(true);
      view.activeTab.set('Settings');
      await fixture.whenStable();
      expect(view.panelOpen()).toBe(false);
    } finally {
      window.innerWidth = width;
    }
  });

  it('should keep the mana at the top of the sidebar, and open groups further down', async () => {
    const { fixture, page } = await start();
    expect(page.querySelector('aside')!.firstElementChild!.matches('app-inventory[bar]')).toBe(
      true,
    );
    const wood = page.querySelector<HTMLButtonElement>('app-inventory[bar] [title="Wood"]')!;
    expect(wood.getAttribute('aria-expanded')).toBe('false');
    wood.click();
    await fixture.whenStable();
    expect(page.querySelector('[data-group="wood"]')?.textContent).toContain('Pine logs');
    wood.click();
    await fixture.whenStable();
    expect(page.querySelector('[data-group="wood"]')).toBeNull();
  });

  it('should hide what the player has none of, but not what has just run out', async () => {
    const { fixture, game, page } = await start();
    game.xp.update((xp) => ({ ...xp, foraging: 1e6 }));
    game.amounts.update((all) => ({ ...all, plant2: 3 }));
    await fixture.whenStable();
    const list = () => page.querySelector('[data-group="plants"]')!;
    const nameOf = (id: string) => RESOURCES.find((each) => each.id === id)!.name;
    expect(list().textContent).toContain(nameOf('plant2'));
    expect(list().textContent).not.toContain(nameOf('plant3'));

    game.amounts.update((all) => ({ ...all, plant2: 0 }));
    await fixture.whenStable();
    expect(list().textContent).toContain(nameOf('plant2'));

    list().querySelector<HTMLButtonElement>('.empties')!.click();
    await fixture.whenStable();
    expect(list().textContent).toContain(nameOf('plant3'));
  });

  it('should fold the queue in a low window, such as on a phone held sideways', async () => {
    window.innerHeight = 390;
    const { fixture, game, page } = await start();
    game.toggleTask(task('gather.plant1'));
    game.addToQueue(task('gather.log1'), 10);
    await fixture.whenStable();
    expect(page.querySelector('app-task-queue')).toBeNull();
    expect(page.querySelector('.others')?.textContent).toContain('+1');
  });

  it('should let the keyboard skip to the game', async () => {
    const { page } = await start();
    document.body.append(page);
    const first = page.querySelector('button')!;
    expect(first.textContent).toBe('Skip to the game');
    first.click();
    expect(document.activeElement).toBe(page.querySelector('main'));
    page.remove();
  });

  it('should make the text bigger, and remember it', async () => {
    const { fixture, view } = await start();
    const scale = () => document.documentElement.style.getPropertyValue('--text-scale');
    expect(scale()).toBe('1');
    view.textSize.set('larger');
    await fixture.whenStable();
    expect(scale()).toBe('1.3');
    expect(localStorage.getItem('myth-of-magic.view')).toContain('"textSize":"larger"');
  });

  it('should keep the older tasks behind a small button beside the skill on a phone', async () => {
    const width = window.innerWidth;
    window.innerWidth = 390;
    try {
      const { fixture, game, page } = await start();
      game.xp.update((xp) => ({ ...xp, foraging: 1e9 }));
      await fixture.whenStable();
      const button = page.querySelector<HTMLButtonElement>('.skill app-older-button button')!;
      expect(page.querySelectorAll('app-older-button')).toHaveLength(1);
      expect(button.textContent).toMatch(/^\s*\d+ older materials/);
      expect(button.textContent).not.toContain('ready'); // gathering needs nothing
      button.click();
      await fixture.whenStable();
      expect(page.querySelector('[data-tour="gather.plant1"]')).not.toBeNull();
    } finally {
      window.innerWidth = width;
    }
  });

  it('should fold the parts of Settings, say what is chosen, and remember what is open', async () => {
    const fixture = TestBed.createComponent(Settings);
    const view = TestBed.inject(ViewState);
    view.textSize.set('large');
    await fixture.whenStable();
    const part = (fixture.nativeElement as HTMLElement).querySelector<HTMLDetailsElement>(
      '[appFold="settings.text"]',
    )!;
    expect(part.open).toBe(false);
    expect(part.querySelector('summary')!.textContent).toContain('Large');
    part.open = true;
    part.dispatchEvent(new Event('toggle'));
    await fixture.whenStable();
    expect(view.openFolds()).toContain('settings.text');
    part.open = false;
    part.dispatchEvent(new Event('toggle'));
    expect(view.openFolds()).not.toContain('settings.text');
  });

  it('should open what’s new for a player who comes for it', async () => {
    TestBed.inject(ViewState).wantsNews.set(true);
    const fixture = TestBed.createComponent(Settings);
    await fixture.whenStable();
    const about = (fixture.nativeElement as HTMLElement).querySelector(
      '[appFold="settings.about"]',
    );
    expect((about as HTMLDetailsElement).open).toBe(true);
  });

  it('should show three waiting things, and the others after a tap', async () => {
    const things = signal<Waiting[]>([]);
    const make = (count: number) =>
      things.set(
        Array.from({ length: count }, (_, index) => ({
          id: `${index}`,
          text: `Thing ${index}`,
          tab: 'Gather' as const,
          open: () => {},
        })),
      );
    TestBed.overrideProvider(WaitingService, { useValue: { things, goTo: () => {} } });
    const fixture = TestBed.createComponent(WaitingList);
    const page = fixture.nativeElement as HTMLElement;
    const count = () => page.querySelectorAll('button:not(.more)').length;
    make(4);
    await fixture.whenStable();
    expect(count()).toBe(4);
    expect(page.querySelector('.more')).toBeNull();
    make(6);
    await fixture.whenStable();
    expect(count()).toBe(3);
    expect(page.querySelector('.more')!.textContent).toContain('3 more');
    page.querySelector<HTMLButtonElement>('.more')!.click();
    await fixture.whenStable();
    expect(count()).toBe(6);
  });
});

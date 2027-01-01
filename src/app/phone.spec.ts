import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { TASKS } from './game.data';
import { GameService } from './game.service';
import { ViewState } from './view-state';

describe('The game on a phone', () => {
  const width = window.innerWidth;
  beforeEach(() => {
    localStorage.clear();
    window.innerWidth = 390;
  });
  afterEach(() => {
    window.innerWidth = width;
  });

  async function start() {
    const fixture = TestBed.createComponent(App);
    const view = TestBed.inject(ViewState);
    view.tutorial.set('off');
    view.activeTab.set('Gather');
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const textOf = (selector: string) =>
      page.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
    return { fixture, page, view, textOf, game: TestBed.inject(GameService) };
  }
  const task = (id: string) => TASKS.find((each) => each.id === id)!;

  it('should have the progress in the place of the title, but not on Story', async () => {
    const { fixture, page, view } = await start();
    const button = page.querySelector<HTMLButtonElement>('header [data-tour="progress"]')!;
    button.click();
    await fixture.whenStable();
    expect(view.panelOpen()).toBe(true);
    expect(page.querySelectorAll('button[data-tour="progress"]')).toHaveLength(1);

    view.activeTab.set('Story');
    await fixture.whenStable();
    expect(page.querySelector('header [data-tour="progress"]')).toBeNull();
    expect(page.querySelector('aside button[data-tour="progress"]')).not.toBeNull();
  });

  it('should fold the queue behind a button with a number, unless it is paused', async () => {
    const { fixture, page, game, textOf } = await start();
    game.toggleTask(task('gather.plant1'));
    await fixture.whenStable();
    expect(page.querySelector('.others')).toBeNull();

    game.addToQueue(task('gather.log1'), 10);
    await fixture.whenStable();
    expect(textOf('.others')).toBe('+1 ▾');
    expect(page.querySelector('app-task-queue')).toBeNull();

    page.querySelector<HTMLButtonElement>('.others')!.click();
    await fixture.whenStable();
    await vi.waitUntil(() => page.querySelector('app-queue-list'), 10_000);
    page.querySelector<HTMLButtonElement>('.others')!.click();

    game.toggleTask(task('gather.ore1')); // starting a task by hand pauses the queue
    await fixture.whenStable();
    expect(textOf('app-task-queue')).toContain('Carry on');
  });

  it('should show what a task gives and costs on its row, and the rest behind the “i”', async () => {
    const { fixture, page, view, game, textOf } = await start();
    expect(textOf('[data-tour="gather.plant1"]')).toMatch(/Forage herbs 0 \+1 · \+\d+ XP · \d/);
    page.querySelector<HTMLButtonElement>('.task app-info-button button')!.click();
    await vi.waitUntil(() => page.querySelector('app-examine-card .inside'), 10_000);
    expect(textOf('app-examine-card')).toMatch(/Mastery: level 0 of \d+, 0% of the way to 1/);
    expect(textOf('app-examine-card')).toContain('chance of');

    game.amounts.update((all) => ({ ...all, plant1: 7 }));
    view.activeTab.set('Crafting');
    await fixture.whenStable();
    await vi.waitUntil(() => page.querySelector('[data-tour="process.plant1"]'), 10_000);
    expect(textOf('[data-tour="process.plant1"] .costs')).toMatch(/Cost: \d+ Herbs \(7\)/);
    expect(page.querySelector('main p.hint')).toBeNull(); // the explanation starts folded
  });

  it('should choose the kind of material with pictures', async () => {
    const { fixture, page, textOf } = await start();
    page.querySelector<HTMLButtonElement>('app-kind-buttons [data-tour="area.wood"]')!.click();
    await fixture.whenStable();
    expect(textOf('.skill')).toContain('Woodcutting');
  });
});

import { Type } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ActionCards } from './action-cards';
import { Cost } from './cost';
import { GameService } from './game.service';
import { Stock } from './stock';
import { TaskList } from './task-list';
import { UpgradeCards } from './upgrade-cards';

describe('What the player has, beside what a card gives and costs', () => {
  let game: GameService;
  beforeEach(() => {
    localStorage.clear();
    game = TestBed.inject(GameService);
  });

  async function render(component: Type<unknown>, inputs: Record<string, unknown>) {
    const fixture = TestBed.createComponent(component);
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  }

  it('should show the amount, rounded down, and the cap, and stand out when it is full', async () => {
    game.amounts.update((all) => ({ ...all, cloth1: 3.7 }));
    const { fixture, page } = await render(Stock, { of: 'cloth1' });
    const cap = game.caps().cloth1;
    expect(page.textContent).toBe(`(3/${cap.toLocaleString('en')})`);
    expect(page.classList).not.toContain('full');

    game.amounts.update((all) => ({ ...all, cloth1: cap }));
    await fixture.whenStable();
    expect(page.classList).toContain('full');
  });

  it('should leave out the cap of something without a limit', async () => {
    game.amounts.update((all) => ({ ...all, shards: 12 }));
    expect((await render(Stock, { of: 'shards' })).page.textContent).toBe('(12)');
  });

  it('should be on the cards for tasks, for making mana and for upgrades', async () => {
    game.amounts.update((all) => ({ ...all, mana: 7, cloth1: 3 }));
    const weave = (await render(TaskList, { area: 'process' })).page;
    const row = weave.querySelector('[data-tour="process.plant1"]')!;
    expect(row.querySelector('.have')!.textContent).toMatch(/\(3\/[\d,]+\)/);
    expect(row.querySelector('.facts')!.textContent).toMatch(/\+1\s+Herb cloth/);
    const eat = (await render(ActionCards, { actions: game.actions })).page;
    expect(eat.querySelector('.gives')!.textContent).toMatch(/Mana\s+\(7\/[\d,]+\)/);
    const wisp = (await render(UpgradeCards, { upgrades: game.upgrades })).page;
    expect(wisp.querySelector('.gives')!.textContent).toMatch(/Mana\/s\s+\(7\/[\d,]+\)/);
  });

  it('should be beside each cost, whether or not the player can pay it', async () => {
    game.amounts.update((all) => ({ ...all, mana: 7, cloth1: 3, shards: 12 }));
    const cost = { mana: 5, cloth1: 20, shards: 2 };
    const { page } = await render(Cost, { cost });
    const lines = [...page.querySelectorAll('.line')];
    const line = (name: string) => lines.find((each) => each.textContent!.includes(name))!;
    expect(line('Mana').textContent).toMatch(/^\s*5\s+Mana\s+\(7\/[\d,]+\)\s*$/);
    expect(line('Mana').classList).not.toContain('short');
    expect(line('cloth').textContent).toMatch(/^\s*20\s+Herb cloth\s+\(3\/[\d,]+\)\s*$/);
    expect(line('cloth').classList).toContain('short');
    // Something without a limit has no cap to show.
    expect(lines.some((each) => each.textContent!.includes('(12)'))).toBe(true);
  });

  it('should say so when a cost does not fit in the store', async () => {
    const { page } = await render(Cost, { cost: { cloth1: game.caps().cloth1 + 1 } });
    expect(page.querySelector('small')!.textContent).toBe('Needs a bigger store');
  });
});

import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GameService } from './game.service';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';

describe('Areas that open later', () => {
  beforeEach(() => localStorage.clear());

  const open = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const view = TestBed.inject(ViewState);
    /** The names of the areas on the screen now. */
    const names = async () => {
      await fixture.whenStable();
      return [...page.querySelectorAll('main .areas button')].map((each) =>
        each.textContent!.trim(),
      );
    };
    const tab = (name: string) =>
      page.querySelector(`nav [data-tour="tab.${name}"]`)!.textContent!.trim();
    const count = TestBed.inject(TotalsService);
    return { fixture, view, names, tab, count, game: TestBed.inject(GameService) };
  };

  it('should only show a new player what they can use', async () => {
    const { view, names } = await open();
    view.activeTab.set('Magic');
    expect(await names()).toEqual(['Make mana', 'Upgrades']);
    view.activeTab.set('Processing');
    expect(await names()).toEqual(['Process', 'Refine']);
    view.activeTab.set('Explore');
    expect(await names()).toEqual([]); // with only the dig, there's nothing to choose
    view.activeTab.set('Equipment');
    await vi.waitUntil(async () => (await names()).length > 0, 10_000);
    expect(await names()).toEqual(['Equipment', 'Crafting']);
  });

  it('should mark an area that opens until the player has been there', async () => {
    const { view, names, tab, count, game } = await open();
    view.activeTab.set('Processing');
    await names();
    count.count('refined');
    expect(await names()).toEqual(['Process', 'Refine', 'Runecrafting •']);
    expect(tab('Processing')).toContain('New');
    expect(game.log()[0]).toBe('New on the Processing tab: Runecrafting.');
    view.processingArea.set('carve');
    await names();
    view.processingArea.set('process');
    expect(await names()).toEqual(['Process', 'Refine', 'Runecrafting']);
    expect(tab('Processing')).not.toContain('New');

    view.activeTab.set('Equipment');
    count.count('crafted');
    await names();
    expect(game.log()[0]).toBe('New on the Equipment tab: Improve, Enchant and Write.');
  });

  it('should show everything after a rewrite, without calling it new in a loaded game', async () => {
    const { view, names, count, game } = await open();
    count.count('rewritten');
    const backup = game.backup();
    game.reset();
    view.resetTips();
    view.activeTab.set('Processing');
    expect(await names()).toEqual(['Process', 'Refine']);
    expect(game.restore(backup)).toBe(true);
    expect(await names()).toEqual(['Process', 'Refine', 'Alchemy', 'Concentrate', 'Runecrafting']);
    expect(view.newAreas()).toEqual([]);
  });

  it('should keep the area that the player is at', async () => {
    const { view, names } = await open();
    view.showTips('potions');
    expect(await names()).toEqual(['Process', 'Refine', 'Concentrate']);
  });
});

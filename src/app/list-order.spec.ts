import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GameService } from './game.service';
import { ViewState } from './view-state';

/** The lists with cards: the lowest level first, and what the player can't do yet last. */
describe('The order of the lists', () => {
  beforeEach(() => localStorage.clear());

  const open = async (xp: number) => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    game.xp.update((all) => ({ ...all, foraging: xp, refining: xp, alchemy: xp }));
    const view = TestBed.inject(ViewState);
    const page: HTMLElement = fixture.nativeElement;
    const cards = (list: string) => [
      ...page.querySelectorAll<HTMLElement>(`${list} .cards [data-tour]:not(.queue)`),
    ];
    return { game, view, page, cards, settle: () => fixture.whenStable() };
  };

  for (const [tab, area] of [
    ['Gather', null],
    ['Crafting', 'refine'],
    ['Crafting', 'brew'],
  ] as const) {
    it(`should go up in level, with the locked tasks last: ${area ?? 'gather'}`, async () => {
      const { game, view, cards, settle } = await open(20_000);
      view.activeTab.set(tab);
      if (area === 'refine') view.processingArea.set(area);
      if (area === 'brew') view.craftingArea.set('alchemy');
      await settle();
      const tasks = cards('app-task-list').map(({ dataset }) =>
        game.tasks.find(({ id }) => id === dataset['tour'])!,
      );
      const levels = tasks.map(({ level }) => level);
      expect(levels).toEqual([...levels].sort((a, b) => a - b));
      const unlocked = tasks.map((task) => game.isUnlocked(task));
      expect(unlocked.filter(Boolean).length).toBeGreaterThan(4);
      expect(unlocked.at(-1)).toBe(false);
      expect(unlocked.indexOf(false)).toBe(unlocked.lastIndexOf(true) + 1);
    });
  }

  it('should show the next upgrade after the ones that the player has', async () => {
    const { game, view, cards, settle } = await open(0);
    const [first, second, third] = game.upgrades;
    game.owned.update((owned) => ({ ...owned, [first.id]: 3, [second.id]: 1 }));
    view.activeTab.set('Magic');
    view.magicArea.set('upgrades');
    await settle();
    expect(cards('app-upgrade-cards').map(({ dataset }) => dataset['tour'])).toEqual([
      first.id,
      second.id,
      third.id,
    ]);
  });

  it('should have a button to the newest task once the list is long', async () => {
    const { game, view, page, settle } = await open(0);
    view.activeTab.set('Gather');
    await settle();
    expect(page.querySelector('app-jump-down button')).toBeNull();

    game.xp.update((all) => ({ ...all, foraging: 20_000 }));
    await settle();
    const newest = game.tasks
      .filter((task) => task.skill === 'foraging' && game.isUnlocked(task))
      .reduce((best, task) => (task.level >= best.level ? task : best));
    const button = page.querySelector<HTMLElement>('app-jump-down button')!;
    expect(button.textContent).toBe(`Newest: ${newest.name}`);
    document.body.append(page); // only what is on the page can have the focus
    button.click();
    expect((document.activeElement as HTMLElement).dataset['tour']).toBe(newest.id);
    page.remove();
  });
});

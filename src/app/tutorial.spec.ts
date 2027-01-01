import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CelebrationService } from './celebration.service';
import { CharacterService, percentText } from './character.service';
import { FeedbackService } from './feedback.service';
import { GameService } from './game.service';
import { GardenService } from './garden.service';
import { ArchaeologyService } from './archaeology.service';
import { isOver } from './dig';
import { InterludeService } from './interlude.service';
import { MomentService } from './moment.service';
import { Notices } from './notices';
import { PrestigeService } from './prestige.service';
import { QuestPlanner } from './quest-planner.service';
import { QuestService } from './quest.service';
import { FIRST_QUESTS } from './quests.data';
import { TotalsService } from './totals.service';
import { TUTORIAL } from './tutorial.data';
import { TUTORIAL_TEXTS } from './tutorial-texts.data';
import { TutorialService } from './tutorial.service';
import { VIEW_KEY, ViewState } from './view-state';
import { WispService } from './wisp.service';

describe('New player screens', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem(VIEW_KEY, JSON.stringify({ introduction: 'read' }));
  });

  const open = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    // The page loads the tutorial late, and on a busy computer that takes a moment longer.
    await vi.waitUntil(() => fixture.nativeElement.querySelector('app-tutorial'), 10_000);
    const page = fixture.nativeElement as HTMLElement;
    const button = (name: string, within = '') =>
      [...page.querySelectorAll<HTMLButtonElement>(`${within} button`)].find((each) =>
        each.textContent?.includes(name),
      )!;
    return { fixture, page, button, game: TestBed.inject(GameService) };
  };

  it('should offer the tutorial to a new player only, and start it again from Settings', async () => {
    const { fixture, page, button, game } = await open();
    const card = () => page.querySelector('app-tutorial')?.textContent;
    expect(card()).toContain('Welcome to Myth of Magic');
    button('Skip', 'app-tutorial').click();
    await fixture.whenStable();
    expect(card()).toBe('');

    TestBed.inject(ViewState).activeTab.set('Settings');
    await fixture.whenStable();
    button('Start the tutorial').click();
    await fixture.whenStable();
    expect(card()).toContain('Pick some herbs');

    TestBed.inject(TutorialService).offer();
    game.amounts.update((amounts) => ({ ...amounts, mana: 15 }));
    game.buy(game.upgrades[0]);
    await fixture.whenStable();
    expect(card()).toBe('');
  });

  it('should lead the way, and go on when a step is done', async () => {
    const { fixture, game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    tutorial.start();
    expect(tutorial.advice()?.target).toBe('tab.Gather'); // something to do from the first step on
    view.activeTab.set('Gather');
    view.family.set('wood');
    expect(tutorial.advice()?.target).toBe('area.plants');
    view.family.set('plants');
    expect(tutorial.advice()?.target).toBe('gather.plant1');
    await fixture.whenStable();
    game.toggleTask(game.tasks[0]);
    await fixture.whenStable();
    expect(tutorial.advice()).toMatchObject({
      target: 'active-task',
      progress: { have: 0, need: 3 },
    });
    game.amounts.update((amounts) => ({ ...amounts, plant1: 3 }));
    await fixture.whenStable();
    expect(tutorial.step().id).toBe('mana');
  });

  it('should only point at buttons that are there, by their right name', async () => {
    const { fixture, page, game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    tutorial.start();
    // Without a plant bed there is nothing to choose on the Gather tab, and with one there is.
    for (const known of [[], ['daisy' as const]]) {
      TestBed.inject(GardenService).load({ known });
      for (const step of TUTORIAL) {
        // Until there are quests, digging is all there is on the Explore tab.
        const garden1 = step.advice?.(game).place?.tab === 'Explore' ? 1 : 0;
        game.owned.update((owned) => ({ ...owned, garden1 }));
        const place = step.advice?.(game).place;
        if (!place) continue;
        view.tutorialStep.set(step.id);
        view.activeTab.set(place.tab);
        for (const [area, wanted] of Object.entries(place.areas ?? {})) {
          if (area === 'tapMode') continue; // It has its own words.
          // Somewhere else on the right tab, so that the tutorial has to lead the way.
          const chosen = view[area as 'exploreArea'];
          chosen.set('elsewhere' as never);
          const { text, target } = tutorial.advice()!;
          expect(text).not.toContain('undefined');
          await fixture.whenStable();
          if (text.startsWith('Choose')) {
            const button = page.querySelector(`[data-tour="${target}"]`);
            expect(button, `${step.id} points at ${target}`).toBeTruthy();
            expect(text).toBe(`Choose ${button!.textContent!.replace('•', '').trim()}.`);
          }
          chosen.set(wanted as never);
        }
      }
    }
  });

  it('should only ask to switch off a mode that is in the way, by its own name', () => {
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    const game = TestBed.inject(GameService);
    tutorial.start();
    view.activeTab.set('Gather');
    // Without a second pair of hands there is no Side button, and the mode does nothing.
    view.tapMode.set('side');
    expect(tutorial.advice()?.target).toBe('gather.plant1');
    TestBed.inject(PrestigeService).maker.set('surveyor');
    expect(game.sidePlaces()).toBeGreaterThan(0);
    expect(tutorial.advice()).toMatchObject({
      target: 'side',
      text: 'Tap Side to switch it off first.',
    });
    // Tools only work on what Process makes.
    view.tapMode.set('tool');
    expect(tutorial.advice()?.target).toBe('gather.plant1');

    view.tutorialStep.set('planks');
    view.activeTab.set('Crafting');
    view.family.set('wood');
    game.amounts.update((amounts) => ({ ...amounts, log1: 100, mana: 100 }));
    expect(tutorial.advice()?.target).toBe('process.log1');
    TestBed.inject(InterludeService).load({ shown: [{ id: 'tools', chapter: 1 }] } as never);
    expect(tutorial.advice()).toMatchObject({
      target: 'tool',
      text: 'Tap Tool to switch it off first.',
    });

    view.resetTips();
    expect(view.tapMode()).toBe('start');
  });

  it('should lead to the button that turns herbs into mana', async () => {
    const { game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    tutorial.start();
    view.tutorialStep.set('mana');
    view.magicArea.set('upgrades');
    expect(tutorial.advice()?.target).toBe('tab.Gather');
    game.toggleTask(game.tasks[0]);
    expect(tutorial.advice()).toMatchObject({
      target: 'active-task',
      progress: { have: 0, need: 3 },
    });
    game.amounts.update((amounts) => ({ ...amounts, plant1: 3 }));
    expect(tutorial.advice()?.target).toBe('tab.Magic');
    view.activeTab.set('Magic');
    expect(tutorial.advice()?.target).toBe('area.actions');
    view.magicArea.set('actions');
    expect(tutorial.advice()).toMatchObject({
      target: 'consume.plant1',
      text: 'Tap Consume herbs 3 times.',
    });
  });

  it('should ask for more logs when sawing goes wrong', async () => {
    const { game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    tutorial.start();
    view.tutorialStep.set('planks');
    game.amounts.update((amounts) => ({ ...amounts, plank1: 2, log1: 1, mana: 5 }));
    expect(tutorial.advice()?.progress).toEqual({ have: 1, need: 2 });
    game.amounts.update((amounts) => ({ ...amounts, log1: 2 }));
    expect(tutorial.advice()?.target).toBe('tab.Crafting');
    view.activeTab.set('Crafting');
    view.family.set('wood');
    view.craftingArea.set('alchemy');
    view.processingArea.set('refine');
    expect(tutorial.advice()?.target).toBe('area.processing');
    view.craftingArea.set('processing');
    expect(tutorial.advice()?.target).toBe('area.process');
  });

  it('should lead through a first dig that always has the hearthstone', async () => {
    const { fixture, page, game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    const archaeology = TestBed.inject(ArchaeologyService);
    tutorial.start();
    view.tutorialStep.set('dig');
    expect(tutorial.advice()?.target).toBe('tab.Explore');
    view.activeTab.set('Explore');
    await fixture.whenStable();
    expect(tutorial.advice()?.target).toBe('start-dig');
    page.querySelector<HTMLButtonElement>('[data-tour="start-dig"]')!.click();
    await fixture.whenStable();

    // The wisp shows two tiles, and then the player looks for the rest.
    for (const tile of [20, 21]) {
      expect(tutorial.advice()?.target).toBe(`tile.${tile}`);
      page.querySelector<HTMLButtonElement>(`[data-tour="tile.${tile}"]`)!.click();
      await fixture.whenStable();
    }
    expect(tutorial.advice()?.text).toContain('There’s more of it');
    for (const tile of [19, 22, 13]) game.strikeAt('trowel', tile);
    expect(tutorial.advice()?.text).toContain('gold line');
    expect(tutorial.advice()?.text).toContain('10 strokes left');

    // There are enough strokes for everything.
    for (const { tiles } of game.dig()!.finds) {
      for (const tile of tiles) game.strikeAt('trowel', tile);
    }
    expect(isOver(game.dig()!)).toBe(true);
    await fixture.whenStable();
    expect(game.lastHaul()!.haul.swept).toBe(true);
    expect(archaeology.copies()['hearthstone']).toBe(1);
    expect(tutorial.step().id).toBe('haul');
    expect(view.seenTips()).toContain('archaeology.number');
    expect(view.seenTips()).not.toContain('archaeology.pick');

    // After that, the ground is different every time.
    const layouts = new Set(
      Array.from({ length: 5 }, () => {
        archaeology.dig.set(null);
        view.tutorialStep.set('dig');
        game.startDig(archaeology.ruins()[0], false);
        return JSON.stringify(game.dig()!.finds);
      }),
    );
    expect(layouts.size).toBeGreaterThan(1);
  });

  it('should bring a wandering wisp when it is time for one', async () => {
    const { fixture, page, game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    const wisps = TestBed.inject(WispService);
    tutorial.start();
    wisps.pass(1_000);
    await fixture.whenStable();
    expect(wisps.waiting()).toBe(0);
    view.tutorialStep.set('light');
    await fixture.whenStable();
    expect(wisps.waiting()).toBe(1);
    expect(page.querySelector('[data-tour="wandering-wisp"]')).toBeTruthy();
    game.catchWisp();
    await fixture.whenStable();
    expect(tutorial.step().id).toBe('garden');
    expect(wisps.waiting()).toBe(0);
    expect(view.seenTips()).toContain('basics.wisp');
  });

  it('should end with the first chapter, and not ask for materials that are there already', async () => {
    const { fixture, page } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    const totals = TestBed.inject(TotalsService);
    tutorial.start();
    view.tutorialStep.set('gather');
    view.activeTab.set('Gather');
    totals.count('gathered', 19);
    await fixture.whenStable();
    expect(tutorial.advice()?.text).toContain('19 of 20');
    totals.count('gathered', 1);
    await fixture.whenStable();
    expect(tutorial.step().id).toBe('word');
    view.activeTab.set('Story');
    await fixture.whenStable();
    expect(page.querySelector('[data-tour="chapter"]')!.textContent).toContain('The first word');

    view.tutorialStep.set('garden');
    tutorial.next();
    expect(tutorial.step().id).toBe('word');
    tutorial.back();
    expect(tutorial.step().id).toBe('garden');
  });

  it('should not start again for a player who was at a step that has gone', () => {
    const saved = { tutorial: 'on', tutorialStep: 'settings' };
    localStorage.setItem(VIEW_KEY, JSON.stringify(saved));
    expect(TestBed.inject(ViewState).tutorialStep()).toBe('goal');
  });

  it('should start again for a player who had only read the first steps', () => {
    const saved = { tutorial: 'on', tutorialStep: 'inventory' };
    localStorage.setItem(VIEW_KEY, JSON.stringify(saved));
    expect(TestBed.inject(ViewState).tutorialStep()).toBe('forage');
  });

  it('should say something short at every step', () => {
    expect(Object.keys(TUTORIAL_TEXTS).sort()).toEqual(TUTORIAL.map(({ id }) => id).sort());
    for (const [id, { title, text }] of Object.entries(TUTORIAL_TEXTS)) {
      expect(title, id).toBeTruthy();
      // New players want to play. What takes more words than this belongs in a tip.
      expect(text.length, id).toBeLessThanOrEqual(2);
      expect(text.join(' ').split(' ').length, id).toBeLessThanOrEqual(45);
    }
  });

  it('should not skip anything while the card is hidden', async () => {
    const { fixture, page, game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    tutorial.start();
    view.tutorialStep.set('chop');
    view.tutorialHidden.set(true);
    await fixture.whenStable();
    const card = page.querySelector('app-tutorial')!;
    expect(card.textContent!.trim()).toBe('Tutorial: Chop some wood');
    game.toggleTask(game.tasks.find(({ id }) => id === 'gather.log1')!);
    await fixture.whenStable();
    expect(tutorial.step().id).toBe('chop');
  });

  it('should make the card small on a phone once there is something to tap', async () => {
    const { fixture, page } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    const isBrief = () => page.querySelector('app-tutorial section')!.classList.contains('brief');
    tutorial.start();
    await fixture.whenStable();
    expect(isBrief()).toBe(false); // the words are there until the player is at the right tab
    view.activeTab.set('Gather');
    await fixture.whenStable();
    expect(isBrief()).toBe(true);
    view.tutorialStep.set('word');
    view.activeTab.set('Story');
    await fixture.whenStable();
    expect(isBrief()).toBe(false);
  });

  it('should line up tasks, and pause and go on', async () => {
    const { fixture, page, button, game } = await open();
    const view = TestBed.inject(ViewState);
    const line = () => page.querySelector('[data-tour="queue"]')?.textContent;
    view.activeTab.set('Gather');
    game.toggleTask(game.tasks[0]);
    view.family.set('wood');
    await fixture.whenStable();
    expect(line()).toBeUndefined();
    page.querySelector<HTMLButtonElement>('[data-tour="queue.gather.log1"]')!.click();
    await fixture.whenStable();
    expect(line()).toContain('Next: Chop pine ×100');

    // The list: change how many times, and then pause the queue by starting something else.
    button('Next: Chop pine', 'app-task-queue').click();
    await fixture.whenStable();
    const select = page.querySelector<HTMLSelectElement>('app-task-queue select')!;
    expect(select.value).toBe('100');
    select.value = 'full';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(game.queue()).toEqual([{ taskId: 'gather.log1', loops: null, untilFull: true }]);
    expect(page.textContent).toContain('+ Queue until full');
    game.toggleTask(game.tasks.find(({ id }) => id === 'gather.ore1')!);
    await fixture.whenStable();
    expect(line()).toContain('Queue paused');
    button('Carry on', 'app-task-queue').click();
    await fixture.whenStable();
    expect(line()).toContain('Next: Chop pine until full');
  });

  it('should help a player who has skipped the first mana to get it', async () => {
    const { game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    tutorial.start();
    view.tutorialStep.set('wisp');
    view.activeTab.set('Gather');
    expect(tutorial.advice()?.target).toBe('gather.plant1');
    game.amounts.update((amounts) => ({ ...amounts, mana: 15 }));
    view.activeTab.set('Magic');
    view.magicArea.set('upgrades');
    expect(tutorial.advice()?.text).toBe('Buy a Wisp.');
  });

  it('should bring the first quests once there is a building', async () => {
    const { game } = await open();
    const planner = TestBed.inject(QuestPlanner);
    planner.update();
    expect(planner.offers()).toEqual([]);
    game.amounts.update((amounts) => ({ ...amounts, mana: 100, plank1: 10 }));
    game.buy(game.buildingLines.find(({ id }) => id === 'garden')!.tiers[0]);
    planner.update();
    expect(planner.offers().length).toBeGreaterThan(0);
  });

  it('should let the player step through all of it', async () => {
    await open();
    const tutorial = TestBed.inject(TutorialService);
    tutorial.start();
    // Whoever skips the dig has brought nothing home to look at.
    for (const { id } of TUTORIAL.filter((step) => step.id !== 'haul')) {
      expect(tutorial.step().id).toBe(id);
      tutorial.next();
    }
    expect(tutorial.isOn()).toBe(false);
  });

  it('should end with a list of things to do, which ticks itself off', async () => {
    const { fixture, page, button, game } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    const list = () => page.querySelector('app-next-steps')?.textContent;
    tutorial.start();
    view.tutorialStep.set('goal');
    await fixture.whenStable();
    expect(list()).toBeUndefined();
    button('Finish', 'app-tutorial').click();
    await vi.waitUntil(async () => {
      await fixture.whenStable();
      return list();
    }, 10_000);
    expect(list()).toContain('0 of 6 done');
    expect(view.panelOpen()).toBe(true);

    game.owned.update((owned) => ({ ...owned, wisp: 4, camp1: 1 }));
    await fixture.whenStable();
    expect(list()).toContain('1 of 6 done');
    expect(list()).toContain('4 / 10');
    button('Help somebody with a quest', 'app-next-steps').click();
    expect([view.activeTab(), view.exploreArea()]).toEqual(['Explore', 'quests']);
    button('Hide this list', 'app-next-steps').click();
    await fixture.whenStable();
    expect(list()).toBeUndefined();
  });

  it('should not leave that list for a player who skips the tutorial or knows the game', async () => {
    await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    tutorial.start();
    tutorial.stop();
    expect(view.nextSteps()).toBe('off');
    TestBed.inject(TotalsService).count('rewritten');
    tutorial.start();
    view.tutorialStep.set('goal');
    tutorial.next();
    expect(tutorial.isOn()).toBe(false);
    expect(view.nextSteps()).toBe('off');
  });

  it('should celebrate during the tutorial, but keep surprises for later', async () => {
    const { fixture } = await open();
    const tutorial = TestBed.inject(TutorialService);
    const view = TestBed.inject(ViewState);
    const celebrations = TestBed.inject(CelebrationService);
    const wisps = TestBed.inject(WispService);
    const moments = TestBed.inject(MomentService);
    tutorial.start();
    await fixture.whenStable();
    celebrations.clear();
    celebrations.celebrate('chapter', 'A new chapter', '', true);
    celebrations.celebrate('level.mining', 'Mining level 2');
    expect(celebrations.shown().map(({ key }) => key)).toEqual(['chapter', 'level.mining']);
    wisps.pass(1_000);
    moments.pass(1_000, 'foraging');
    expect(wisps.waiting()).toBe(0);
    expect(moments.waiting()).toBe(null);

    view.tutorialHidden.set(true);
    wisps.pass(15);
    moments.pass(65, 'foraging');
    expect(wisps.waiting()).toBe(1);
    expect(moments.waiting()).not.toBe(null);
  });

  it('should bring the other news one at a time after the tutorial', () => {
    vi.useFakeTimers();
    try {
      const tutorial = TestBed.inject(TutorialService);
      const view = TestBed.inject(ViewState);
      const fixture = TestBed.createComponent(Notices);
      const asks = () => {
        fixture.detectChanges();
        return (fixture.nativeElement as HTMLElement).textContent!.includes('sounds');
      };
      tutorial.start();
      view.tutorialStep.set('goal');
      tutorial.next();
      expect(view.waitingNews()).toBe('all');
      expect(asks()).toBe(false);
      vi.advanceTimersByTime(46_000);
      expect(view.waitingNews()).toBe('some'); // festivals wait a little longer
      expect(asks()).toBe(true);
      vi.advanceTimersByTime(60_000);
      expect(view.waitingNews()).toBe('none');
    } finally {
      vi.useRealTimers();
    }
  });

  it('should make the first quest short, and the ones after it as long as usual', async () => {
    const { game } = await open();
    const quests = TestBed.inject(QuestService);
    const planner = TestBed.inject(QuestPlanner);
    game.owned.update((owned) => ({ ...owned, garden1: 1 }));
    planner.update();
    const board = quests.board();
    expect(board.length).toBe(4);
    for (const id of board) expect(FIRST_QUESTS).toContain(id);
    for (const { quest, goals } of planner.offers()) {
      const usual = planner.goalsOf(quest);
      goals.forEach(({ amount }, index) => {
        expect(amount, quest.id).toBeGreaterThan(0);
        expect(amount, quest.id).toBeLessThan(usual[index].amount / 2);
      });
    }
    const [first] = planner.offers();
    planner.accept(first.quest.id);
    expect(quests.active()[0].goals).toEqual(first.goals);
    // Somebody always comes, even if the player sends the first ones away.
    for (let turn = 0; turn < 12; turn++) {
      planner.turnAway(quests.board()[0]);
      planner.update();
      expect(quests.board().length).toBe(4);
    }

    TestBed.inject(TotalsService).count('helped');
    const [next] = planner.offers();
    expect(next.goals).toEqual(planner.questGoals(next.quest.needs));
  });

  it('should show what a tap used and gave, unless that is off', async () => {
    const { fixture, page, game } = await open();
    const view = TestBed.inject(ViewState);
    const feedback = TestBed.inject(FeedbackService);
    view.activeTab.set('Magic');
    view.magicArea.set('upgrades');
    game.amounts.update((amounts) => ({ ...amounts, mana: 100 }));
    await fixture.whenStable();
    document.body.append(page); // so that the click reaches the document
    const wisp = page.querySelector<HTMLButtonElement>('[data-tour="wisp"]')!;
    wisp.click();
    expect(feedback.notes()).toMatchObject([{ gained: ['+1 Wisp'], used: ['−15 Mana'] }]);
    expect(feedback.changes().mana?.kind).toBe('used');

    view.effects.set('off');
    wisp.click();
    expect(game.owned().wisp).toBe(2);
    expect(feedback.notes().length).toBe(1);
    // Without a tap, such as when the game buys something by itself, there is no note.
    view.effects.set('on');
    game.buy(game.upgrades[0]);
    expect(feedback.notes().length).toBe(1);
  });

  it('should always show the inventory, and the whole log on its own screen', async () => {
    const { fixture, page, button } = await open();
    expect(page.querySelector('app-inventory[bar]')?.textContent).toContain('Mana');
    expect(page.querySelector('aside')?.textContent).toContain('Herbs');
    button('Log', 'header').click();
    await fixture.whenStable();
    expect(page.querySelector('app-log-view')?.textContent).toContain('A wisp drifts in');
    expect(page.querySelector('footer')).toBeNull();
  });

  it('should add up the same bonuses as the game uses', async () => {
    const { fixture, page, game } = await open();
    const prestige = TestBed.inject(PrestigeService);
    game.xp.update((xp) => ({ ...xp, processing: 5_000, foraging: 5_000 }));
    game.ranks.update((ranks) => ({
      ...ranks,
      herbLore: 3,
      baskets: 2,
      thrift: 9,
      storekeeping: 1,
    }));
    game.crafted.set(['staff1', 'boots2', 'robe1', 'hood1']);
    game.equipped.update((worn) => ({
      ...worn,
      hand: 'staff1',
      feet: 'boots2',
      body: 'robe1',
      head: 'hood1',
    }));
    // Every signet has a drawback, and together they touch most of the bonuses.
    const signets = game.items.filter(({ line }) => line === 'signet').map(({ id }) => id);
    game.crafted.update((ids) => [...ids, ...signets]);
    game.rings.set(signets.slice(0, 10));
    game.improvements.update((all) => ({ ...all, staff1: 4 }));
    game.enchanted.set({
      staff1: { id: 'swiftness', level: 2 },
      hood1: { id: 'thrift', level: 11 },
    });
    prestige.boosts.set({ insight: 1, resonance: 2, haste: 3, bounty: 4 });
    prestige.path.set('enchanter');
    prestige.pathsDone.set(['smith', 'herbalist']);
    prestige.ritualSeconds.update((all) => ({ ...all, harvest: 60, moonwell: 60 }));

    const stats = TestBed.inject(CharacterService)
      .groups()
      .flatMap((group) => group.stats);
    const total = (name: string) => 1 + stats.find((stat) => stat.name === name)!.total;
    const multipliers = game.multipliers();
    expect(total('Magic upgrades')).toBeCloseTo(multipliers.magic);
    expect(total('Herbs and essence')).toBeCloseTo(multipliers.herbalism);
    expect(total('Building output')).toBeCloseTo(multipliers.buildings);
    expect(total('Task speed')).toBeCloseTo(multipliers.taskSpeed);
    expect(total('Skill XP')).toBeCloseTo(multipliers.xp);
    expect(total('Storage space')).toBeCloseTo(game.spaceBonus());
    expect(total('Rare finds')).toBeCloseTo(multipliers.rareFinds);
    const task = (id: string) => game.tasks.find((each) => each.id === id)!;
    expect(total('Foraging')).toBeCloseTo(game.taskYield(task('gather.plant1')));
    expect(total('Processing')).toBeCloseTo(game.taskYield(task('process.log1')));
    expect(total('Refining')).toBeCloseTo(game.taskYield(task('refine.log1')));
    const ring = game.items.find(({ id }) => id === 'ring11')!;
    const price = game.craftCost(ring).mana! / ring.cost.mana!;
    expect(total('Item costs')).toBeCloseTo(price);

    TestBed.inject(ViewState).activeTab.set('Character');
    await fixture.whenStable();
    expect(page.querySelector('app-character')?.textContent).toContain('Pine staff +4');
  });

  it('should write percentages neatly', () => {
    expect(percentText(0.07)).toBe('+7%');
    expect(percentText(0.125)).toBe('+12.5%');
    expect(percentText(-0.1)).toBe('−10%');
    expect(percentText(0)).toBe('+0%');
  });
});

import { TestBed } from '@angular/core/testing';
import { AnimatedTools } from './animated-tools';
import { AnimationService } from './animation.service';
import { AreaService } from './area.service';
import { ExamineCard } from './examine-card';
import { ExamineService } from './examine.service';
import { ResourceId, TASKS, TaskId } from './game.data';
import { GameService } from './game.service';
import { InterludeId } from './interludes.data';
import { InterludeService } from './interlude.service';
import { MURMURS, pickMurmur } from './murmurs.data';
import { PageText } from './page-text';
import { PerkService } from './perk.service';
import { StorageService } from './storage.service';
import { STORES } from './storage.data';
import { TaskList } from './task-list';
import { MORNING } from './test-time';
import { ToolLine } from './tool-line';
import { TotalsService } from './totals.service';
import { ViewState } from './view-state';

describe('The screens for the animated tools', () => {
  let game: GameService;
  let animation: AnimationService;
  let view: ViewState;
  const task = (id: TaskId) => TASKS.find((each) => each.id === id)!;
  const show = (...ids: InterludeId[]) =>
    TestBed.inject(InterludeService).load({
      shown: ids.map((id) => ({ id, chapter: id === 'hook' ? 28 : 4 })),
      read: ids.length,
    });
  const give = (amounts: Partial<Record<ResourceId, number>>) =>
    game.amounts.update((all) => ({ ...all, ...amounts }));

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    game = TestBed.inject(GameService);
    animation = TestBed.inject(AnimationService);
    view = TestBed.inject(ViewState);
    TestBed.inject(StorageService).raiseTo(
      Object.fromEntries(STORES.map(({ id }) => [id, 40])) as never,
    );
    game.owned.update((all) => ({ ...all, wisp: 200 }));
    give({ mana: 5_000, log1: 5_000, ore1: 5_000 });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const textOf = (page: HTMLElement) => page.textContent!.replace(/\s+/g, ' ');
  const button = (page: HTMLElement, name: string) =>
    [...page.querySelectorAll('button')].find((each) => textOf(each).trim().startsWith(name))!;

  it('should only show the area once the player can wake a tool', () => {
    const areas = TestBed.inject(AreaService);
    const names = () =>
      areas.shown(
        [
          { id: 'process', name: 'Process' },
          { id: 'tools', name: 'Tools' },
        ],
        'process',
      );
    expect(names().map(({ id }) => id)).toEqual(['process']);
    TestBed.tick();
    show('tools');
    TestBed.tick();
    expect(names().map(({ name }) => name)).toEqual(['Process', 'Tools •']);
    expect(game.log().join()).toContain('New on the Crafting tab, under Processing: Tools.');
    view.activeTab.set('Crafting');
    view.processingArea.set('tools');
    TestBed.tick();
    expect(names().map(({ name }) => name)).toEqual(['Process', 'Tools']);
  });

  it('should wake a tool, change it, let it rest and hang it up', () => {
    show('tools');
    const fixture = TestBed.createComponent(AnimatedTools);
    const page = fixture.nativeElement as HTMLElement;
    const press = (name: string) => {
      button(page, name).click();
      fixture.detectChanges();
    };
    fixture.detectChanges();
    expect(textOf(page)).toContain('each tool uses up 60%');
    expect(textOf(page)).toContain(
      'You can keep 1 awake. To keep one more awake, a tool has to use 45% or less.',
    );
    press('Wake a tool');
    press('Saw pine');
    expect(animation.tools().map(({ task }) => task.id)).toEqual(['process.log1']);
    expect(textOf(page)).toContain('The plane');
    expect(textOf(page)).toContain('Working');
    expect(textOf(page)).not.toContain('A sleeping tool');

    press('Change');
    press('Metals');
    press('Smelt copper');
    expect(animation.tools()[0].task.id).toBe('process.ore1');
    press('Nothing');
    expect(animation.tools()[0].keep).toBe('nothing');
    page.querySelector<HTMLInputElement>('input[type=checkbox]')!.click();
    expect(animation.tools()[0].waitsWhenFull).toBe(false);

    press('Let it rest');
    expect(textOf(page)).toContain('Tools 0/s');
    expect(textOf(page)).toContain('Resting');
    press('Wake them all');
    expect(game.workingTools()).toHaveLength(1);
    show('tools', 'hook');
    fixture.detectChanges();
    press('Thank the lamps');
    expect(game.workingTools()).toHaveLength(0);
    press('Hang it up');
    expect(animation.tools()).toEqual([]);
  });

  it('should say what each task needs and makes, and mark only what is short', () => {
    show('tools');
    give({ ore1: 74, log1: game.caps().log1 });
    game.toggleTool(task('process.ore1'));
    const fixture = TestBed.createComponent(AnimatedTools);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(textOf(page)).toContain('Waiting: the rest is set aside');
    button(page, 'Change').click();
    fixture.detectChanges();
    const copper = button(page, 'Smelt copper');
    expect(copper.getAttribute('aria-pressed')).toBe('true');
    expect(textOf(copper)).toMatch(
      /Needs 2 Copper ore \(74\/.+\) Leaves 100 in the store, so it starts at 102 Makes \+[\d.]+ Copper bars? \(0\/.+\) ?Time ?[\d.]+s ?Mana ?−/,
    );
    expect(copper.querySelector('.needs.short')).not.toBeNull();
    button(page, 'Wood').click();
    fixture.detectChanges();
    const pine = button(page, 'Saw pine');
    expect(pine.getAttribute('aria-pressed')).toBe('false');
    expect(textOf(pine)).toContain('Needs 2 Pine logs');
    expect(pine.querySelector('.short')).toBeNull();
    // Without anything set aside, 74 is plenty.
    animation.change(animation.tools()[0].id, { keep: 'nothing' });
    button(page, 'Metals').click();
    fixture.detectChanges();
    expect(button(page, 'Smelt copper').querySelector('.short')).toBeNull();
  });

  it('should say what the tools do to what the player saves for', () => {
    show('tools');
    give({ mana: 10 });
    const fixture = TestBed.createComponent(AnimatedTools);
    game.toggleTool(task('process.log1'));
    fixture.detectChanges();
    const text = textOf(fixture.nativeElement);
    expect(text).toMatch(
      /The next circle takes 20,000 mana. (That’s .+ from now|You won’t get there .+). With your tools at rest, it’s .+\./,
    );
    expect(text).not.toContain('is shrinking');
  });

  it('should warn when the tools use more than comes in', () => {
    show('tools');
    game.owned.update((all) => ({ ...all, wisp: 1 }));
    const fixture = TestBed.createComponent(AnimatedTools);
    game.toggleTool(task('process.log1'));
    fixture.detectChanges();
    expect(textOf(fixture.nativeElement)).toContain('your stock of mana is shrinking');
  });

  it('should have one line for all tools, which goes to the area', () => {
    show('tools');
    TestBed.inject(PerkService).learned.set(['lightTouch']);
    game.ranks.update((ranks) => ({ ...ranks, lightHands: 27 }));
    const fixture = TestBed.createComponent(ToolLine);
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    expect(page.querySelector('button')).toBeNull();
    game.toggleTool(task('process.log1'));
    fixture.detectChanges();
    expect(textOf(page)).toContain('Saw pine');
    expect(textOf(page)).toMatch(/−[\d.]+\/s mana/);
    game.toggleTool(task('process.ore1'));
    give({ ore1: 0 });
    fixture.detectChanges();
    expect(page.querySelectorAll('button')).toHaveLength(1);
    expect(page.querySelectorAll('.tool')).toHaveLength(2);
    expect(page.querySelectorAll('.still')).toHaveLength(1);
    expect(page.querySelector('button')!.getAttribute('aria-label')).toContain(
      'hammer: waiting for materials',
    );
    page.querySelector('button')!.click();
    expect([view.activeTab(), view.craftingArea(), view.processingArea()]).toEqual([
      'Crafting',
      'processing',
      'tools',
    ]);
  });

  it('should give a task to a tool from the list, and only from Process', () => {
    show('tools');
    view.family.set('wood');
    const fixture = TestBed.createComponent(TaskList);
    fixture.componentRef.setInput('area', 'process');
    const page = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    page.querySelector<HTMLButtonElement>('[data-tour=tool]')!.click();
    fixture.detectChanges();
    expect(textOf(page)).toContain('Tap a task to give it to a tool that sleeps');
    page.querySelector<HTMLButtonElement>('[data-tour="process.log1"]')!.click();
    fixture.detectChanges();
    expect(animation.tools()).toHaveLength(1);
    expect(game.activeTask()).toBeNull();
    expect(view.tapMode()).toBe('start');

    view.tapMode.set('tool');
    fixture.componentRef.setInput('area', 'refine');
    fixture.detectChanges();
    expect(page.querySelector('[data-tour=tool]')).toBeNull();
    page.querySelector<HTMLButtonElement>('[data-tour="refine.log1"]')!.click();
    expect(game.activeTask()?.id).toBe('refine.log1');
    expect(animation.tools()).toHaveLength(1);
  });

  it('should show where the mana goes on its card', () => {
    show('tools');
    game.toggleTool(task('process.log1'));
    const fixture = TestBed.createComponent(ExamineCard);
    TestBed.inject(ExamineService).show({ id: 'mana', name: 'Mana' });
    fixture.detectChanges();
    expect(textOf(fixture.nativeElement)).toMatch(/Magic and towers \+[\d.]+\/s · Your tools −/);
    expect(textOf(fixture.nativeElement)).not.toContain('Your tasks');
  });

  it('should only mention the plane in the scene about the broom if it came first', () => {
    const read = () => {
      const fixture = TestBed.createComponent(PageText);
      fixture.componentRef.setInput('of', 'Something to sweep with');
      fixture.componentRef.setInput('interlude', 'broom');
      fixture.detectChanges();
      return textOf(fixture.nativeElement);
    };
    show('tools', 'broom');
    expect(read()).toContain('You do ask the plane');
    show('broom', 'tools');
    expect(read()).not.toContain('You do ask the plane');
    show('broom');
    expect(read()).not.toContain('You do ask the plane');
  });

  it('should have the Unwriter say something about the tools to whoever used them', () => {
    const fixture = TestBed.createComponent(PageText);
    fixture.componentRef.setInput('of', 'The workshop at the end');
    fixture.detectChanges();
    expect(textOf(fixture.nativeElement)).not.toContain('We had those');
    TestBed.inject(TotalsService).count('animated');
    fixture.detectChanges();
    expect(textOf(fixture.nativeElement)).toContain('We had those');
  });

  it('should have small things to notice, never twice in a row', () => {
    const calm = { working: [], chapters: 3, woken: false, tenPastThree: false };
    expect(pickMurmur(calm, null)).toBeNull();
    const north = { ...calm, chapters: 9 };
    let last: string | null = null;
    for (let n = 0; n < 50; n++) {
      const next: string | null = pickMurmur(north, last);
      expect(next).not.toBeNull();
      expect(next).not.toBe(last);
      last = next;
    }
    expect(pickMurmur({ ...north, woken: true }, null)).toBeNull();
    expect(pickMurmur({ ...calm, working: ['metals'] }, null)).toBe(MURMURS[0].text);
    expect(pickMurmur({ ...calm, working: ['metals'] }, MURMURS[0].text)).toBeNull();
  });
});

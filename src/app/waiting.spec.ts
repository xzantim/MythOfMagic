import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { ApprenticeService } from './apprentice.service';
import { JOBS } from './apprentice.data';
import { MOST_LEADS } from './archaeology.data';
import { ArchaeologyService } from './archaeology.service';
import { HATCH_SECONDS } from './eggs.data';
import { EggService } from './egg.service';
import { GameService } from './game.service';
import { PrestigeService } from './prestige.service';
import { MORNING } from './test-time';
import { ViewState } from './view-state';
import { WaitingService } from './waiting.service';
import { PLACES } from './wayfaring.data';

describe('What waits for the player', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const ids = () =>
    TestBed.inject(WaitingService)
      .things()
      .map(({ id }) => id);

  it('should be nothing in a new game', () => {
    TestBed.inject(GameService);
    expect(ids()).toEqual([]);
  });

  it('should count the eggs that are ready, and not the others', () => {
    const eggs = TestBed.inject(EggService);
    const text = () => TestBed.inject(WaitingService).things()[0]?.text;
    eggs.add(PLACES[0].id);
    expect(ids()).toEqual([]);
    eggs.pass(HATCH_SECONDS);
    expect(text()).toBe('An egg is ready to open');
    eggs.add(PLACES[0].id);
    eggs.pass(HATCH_SECONDS);
    expect(text()).toBe('2 eggs are ready to open');
  });

  it('should say when there is no room for more leads, until the player uses one', () => {
    const archaeology = TestBed.inject(ArchaeologyService);
    archaeology.load({ ...archaeology.save(), leads: MOST_LEADS });
    expect(ids()).toEqual(['leads']);
    TestBed.inject(GameService).startDig(archaeology.ruins()[0], true);
    expect(ids()).toEqual([]);
  });

  it('should say when the apprentice could do more', () => {
    const apprentice = TestBed.inject(ApprenticeService);
    TestBed.inject(PrestigeService).seals.set(2);
    apprentice.toggle(JOBS[0].id);
    expect(ids()).toContain('apprentice');
    apprentice.toggle(JOBS[1].id);
    expect(ids()).not.toContain('apprentice');
  });

  it('should take the player there from any tab, and put a number on that tab', async () => {
    const fixture = TestBed.createComponent(App);
    const page = fixture.nativeElement as HTMLElement;
    const view = TestBed.inject(ViewState);
    view.tutorial.set('off');
    const eggs = TestBed.inject(EggService);
    eggs.add(PLACES[0].id);
    eggs.pass(HATCH_SECONDS);
    fixture.detectChanges();
    const tab = page.querySelector('[data-tour="tab.Equipment"]')!;
    expect(tab.querySelector('.waits')?.textContent).toBe('1 waiting');
    expect(tab.querySelector('.new')).toBeNull();
    page.querySelector<HTMLButtonElement>('app-waiting-list button')!.click();
    fixture.detectChanges();
    expect(view.activeTab()).toBe('Equipment');
    expect(view.equipmentArea()).toBe('familiars');
    // The Equipment tab loads late.
    await vi.waitUntil(() => page.querySelector('app-familiar-list'), 10_000);
  });
});

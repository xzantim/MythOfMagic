import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameService } from './game.service';
import { fixChance } from './test-chance';
import { MORNING } from './test-time';
import { TotalsService } from './totals.service';
import { VoidCall } from './void-call';
import { GOLD, PRIZES } from './void.data';
import { VoidService } from './void.service';

describe('VoidCall', () => {
  let screen: ComponentFixture<VoidCall>;
  let page: HTMLElement;
  let tide: VoidService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    fixChance();
    TestBed.inject(GameService);
    tide = TestBed.inject(VoidService);
    TestBed.inject(TotalsService).count('gathered', 100);
    vi.advanceTimersByTime(200);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  function show(): void {
    screen = TestBed.createComponent(VoidCall);
    screen.detectChanges();
    page = screen.nativeElement;
  }

  const button = (text: string) =>
    [...page.querySelectorAll('button')].find((each) => each.textContent?.includes(text))!;

  async function wait(ms: number): Promise<void> {
    for (let passed = 0; passed < ms; passed += 100) {
      await vi.advanceTimersByTimeAsync(100);
      screen.detectChanges();
    }
  }

  /** How many gold boats are on the water. They're the only ones with rays. */
  const goldBoats = () => page.querySelectorAll('.rays').length;

  it('should begin with the scene, and make the first call from it', async () => {
    show();
    expect(page.textContent).toContain('The step at night');
    button('Stay on the step (1 page)').click();
    screen.detectChanges();
    expect(tide.pages()).toBe(0);
    expect(tide.landed()).not.toBeNull(); // before the boats have stopped
    expect(button('Keep it')).toBeUndefined();
    await wait(13_000);
    button('Keep it').click();
    screen.detectChanges();
    expect(tide.landed()).toBeNull();
    expect(page.textContent).toContain('You carry it inside');
    expect(button('No pages left today').disabled).toBe(true);
  });

  it('should show a gold boat only when it’s the player’s, and let them choose', async () => {
    tide.markSeen('step');
    tide.addPages(20);
    show();
    expect(goldBoats()).toBe(0);
    vi.spyOn(tide, 'call').mockReturnValueOnce(0);
    button('Call to the void').click();
    await wait(4_000);
    const boats = [...page.querySelectorAll('app-void-boat')];
    const behind = boats.length - 1 - boats.findIndex((boat) => boat.matches('.hit'));
    expect(behind).toBe(14); // so that the end of the row is never in view
    expect(goldBoats()).toBe(0);
    await wait(9_000);
    vi.spyOn(tide, 'call').mockReturnValueOnce(GOLD);
    button('(1 page)').click();
    await wait(4_000);
    expect(goldBoats()).toBe(1);
    await wait(12_000);
    expect(page.querySelectorAll('.gold').length).toBe(3);
    expect(button('(1 page)').disabled).toBe(true);
    expect(button('Push it')).toBeUndefined();
    page.querySelector<HTMLButtonElement>('.gold')!.click();
    screen.detectChanges();
    expect(tide.landed()).toBeNull();
    expect(goldBoats()).toBe(0);
  });

  it('should show a boat that came in earlier at once', () => {
    tide.markSeen('step');
    tide.landed.set({ tier: 0, prizes: ['jar'] });
    show();
    expect(page.textContent).toContain('A jar of somebody’s mana');
    expect(button('Keep it')).toBeDefined();
  });

  it('should keep the result when the player leaves in the middle', async () => {
    tide.markSeen('step');
    show();
    button('Call to the void').click();
    await wait(3_000);
    const landed = tide.landed();
    screen.destroy();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(tide.landed()).toEqual(landed);
    show();
    expect(page.querySelectorAll('.kind').length).toBeGreaterThan(0);
  });

  it('should skip ahead, and not call twice at a double click', async () => {
    tide.markSeen('step');
    tide.addPages(5);
    show();
    const call = button('Call to the void');
    call.click();
    call.click();
    expect(tide.pages()).toBe(5);
    await wait(100);
    button('Skip').click();
    await wait(200);
    button('Skip').click();
    await wait(3_000); // the light still has to climb
    expect(tide.landed()).not.toBeNull();
    expect(button('Skip')).toBeUndefined();
  });

  it('should show everything from ten calls', async () => {
    tide.markSeen('step');
    tide.addPages(10);
    show();
    vi.spyOn(tide, 'call').mockReturnValue(1);
    button('Call 10 times').click();
    await wait(200);
    expect(page.querySelectorAll('.ten li').length).toBe(10);
  });

  it('should show the boat at once to a player who wants less motion', async () => {
    const matchMedia = window.matchMedia;
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
    tide.markSeen('step');
    show();
    button('Call to the void').click();
    await wait(200);
    expect(page.querySelectorAll('app-void-boat').length).toBe(1);
    expect(page.querySelectorAll('.kind').length).toBe(1);
    window.matchMedia = matchMedia;
  });

  it('should let the player read a scene again without another call', () => {
    tide.markSeen('step');
    show();
    const pages = tide.pages();
    button('Read “The step at night” again').click();
    screen.detectChanges();
    const close = button('Stay on the step');
    expect(close.textContent).not.toContain('page');
    close.click();
    screen.detectChanges();
    expect(tide.pages()).toBe(pages);
    expect(tide.landed()).toBeNull();
  });

  it('should show the right boat after the game went on in another tab', () => {
    tide.markSeen('step');
    show();
    const boats = () => page.querySelectorAll('app-void-boat').length;
    expect(boats()).toBe(13);
    tide.landed.set({ tier: 0, prizes: ['jar'] });
    screen.detectChanges();
    expect(boats()).toBe(1);
    tide.landed.set(null);
    screen.detectChanges();
    expect(boats()).toBe(13);
  });

  it('should show that boat even if one with the same prize was going by', () => {
    tide.markSeen('step');
    const random = vi.spyOn(Math, 'random').mockReturnValue(0); // so that every boat is the same
    show();
    random.mockRestore();
    tide.landed.set({ tier: 0, prizes: [PRIZES.find(({ tier }) => tier === 0)!.id] });
    screen.detectChanges();
    expect(page.querySelectorAll('app-void-boat').length).toBe(1);
  });

  it('should dismiss one colour of a code word, but only after asking', () => {
    tide.markSeen('step');
    tide.redeem({ id: 'ab'.repeat(16), pages: 0, choose: true });
    show();
    const press = (each: HTMLElement) => {
      each.click();
      screen.detectChanges();
    };
    const cross = () => page.querySelector<HTMLElement>('[aria-label="Dismiss Firefly"]')!;
    press(cross());
    expect(tide.choices()).toContain(1);
    press(button('Cancel'));
    expect(tide.choices()).toEqual([0, 1, 2, 3, 4, 5]);
    press(cross());
    press(button('Dismiss Firefly'));
    expect(tide.choices()).toEqual([0, 2, 3, 4, 5]);
    expect(cross()).toBeNull();
    expect(tide.landed()).toBeNull();
    tide.load(JSON.parse(JSON.stringify(tide.save())));
    expect(tide.choices()).toEqual([0, 2, 3, 4, 5]);
  });
});

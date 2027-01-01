import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { DeedList } from './deed-list';
import { DEEDS } from './deeds.data';
import { GameService } from './game.service';
import { INTRODUCTION, OPENINGS, openingPainting } from './introduction.data';
import { Introduction } from './introduction';
import { ScreenService } from './screen.service';
import { SoundService } from './sound.service';
import { Story } from './story';
import { INTRODUCTION_NAME, OPENING_NAMES, openingAfter } from './story.data';
import { TotalsService } from './totals.service';
import { TutorialService } from './tutorial.service';
import { VIEW_KEY, ViewState } from './view-state';
import { WakingService } from './waking.service';

describe('The introduction', () => {
  beforeEach(() => localStorage.clear());

  const open = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    document.body.append(page); // only what is on the page can have the keyboard
    const scene = () => page.querySelector('app-introduction');
    const button = (name: string) =>
      [...page.querySelectorAll('button')].find((each) => each.textContent?.includes(name))!;
    return { fixture, page, scene, button };
  };

  it('should open a new game, before the tutorial, and again once the game is deleted', async () => {
    const { fixture, page, scene, button } = await open();
    await vi.waitUntil(scene, 10_000);
    const tutorial = TestBed.inject(TutorialService);
    expect(scene()!.textContent).toContain(INTRODUCTION.at(-1));
    expect(page.classList).toContain('opening');
    expect(tutorial.isOffered()).toBe(false);

    button('Look in the crate').click();
    await fixture.whenStable();
    expect(scene()).toBeNull();
    expect(page.classList).not.toContain('opening');
    expect(tutorial.isOffered()).toBe(true);
    expect(document.activeElement).toBe(page.querySelector('main'));
    expect(page.querySelector('article')?.textContent).toContain('The book in the crate');

    TestBed.inject(ViewState).activeTab.set('Settings');
    TestBed.inject(TotalsService).count('gathered', 5);
    await vi.waitUntil(() => button('Delete save'), 10_000);
    button('Delete save').click();
    await fixture.whenStable();
    button('Delete my progress').click();
    await fixture.whenStable();
    await vi.waitUntil(scene, 10_000);
    button('Look in the crate').click();
    await fixture.whenStable();
    expect(TestBed.inject(ViewState).activeTab()).toBe('Story');
  }, 30_000);

  it('should leave somebody alone who is playing already', async () => {
    localStorage.setItem(VIEW_KEY, JSON.stringify({ tutorial: 'off' }));
    expect(TestBed.inject(TutorialService).isOpening()).toBe(false);
  });

  it('should leave somebody alone who has picked something', () => {
    TestBed.inject(TotalsService).count('gathered', 1);
    expect(TestBed.inject(TutorialService).isOpening()).toBe(false);
  });

  it('should stay on the Story tab as the first page of all', async () => {
    const fixture = TestBed.createComponent(Story);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const first = [...page.querySelectorAll<HTMLDetailsElement>('details:not(.totals)')].at(-1)!;
    expect(first.querySelector('summary')?.textContent).toContain(INTRODUCTION_NAME);
    first.open = true;
    first.dispatchEvent(new Event('toggle'));
    await vi.waitUntil(() => first.textContent?.includes(INTRODUCTION[0]), 10_000);
  });
});

describe('The openings of later books', () => {
  beforeEach(() => localStorage.clear());

  it('should have words for each, and use the last one from then on', () => {
    expect(OPENINGS).toHaveLength(OPENING_NAMES.length);
    expect([0, 1, 4, 5, 6, 40].map(openingAfter)).toEqual([0, 1, 4, 5, 5, 5]);
  });

  it.each(OPENING_NAMES.map((name, index) => ({ name, index })))(
    'should paint "$name" with numbers that a browser understands, lit and dark',
    ({ index }) => {
      for (const isLit of [true, false]) {
        const { strokes, lights } = openingPainting(index, isLit);
        for (const { d, at } of strokes) {
          expect(d + (at ?? '')).not.toMatch(/NaN|undefined|Infinity/);
        }
        expect(lights).toHaveLength(isLit ? 1 : 0);
      }
    },
  );

  it('should show the one for this book, with the sound of a lamp, and close once', async () => {
    const play = vi.spyOn(TestBed.inject(SoundService), 'play');
    const fixture = TestBed.createComponent(Introduction);
    fixture.componentRef.setInput('book', 3);
    let closed = 0;
    fixture.componentInstance.closed.subscribe(() => closed++);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h2')?.textContent).toBe(OPENING_NAMES[3]);
    expect(page.textContent).toContain(OPENINGS[3][0]);
    expect(play).toHaveBeenCalledExactlyOnceWith('lamp');
    page.querySelector('button')!.click();
    page.querySelector('dialog')!.dispatchEvent(new Event('close'));
    expect(closed).toBe(1);
  });
});

describe('The story on a small screen', () => {
  beforeEach(() => localStorage.clear());

  it('should come before the Waking until there is a circle', async () => {
    const fixture = TestBed.createComponent(Story);
    await fixture.whenStable();
    const order = () =>
      [...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLElement>('.halves > *')]
        .map((each) => each.dataset['tour'])
        .filter(Boolean);
    expect(order()).toEqual(['chapter', 'waking']);
    TestBed.inject(WakingService).drawn.set(1);
    await fixture.whenStable();
    expect(order()).toEqual(['waking', 'chapter']);
    // In the next book the circles are still to come.
    TestBed.inject(WakingService).drawn.set(0);
    TestBed.inject(WakingService).wakings.set(1);
    await fixture.whenStable();
    expect(order()).toEqual(['chapter', 'waking']);
  });

  it('should begin with the nearest deeds and fold the others away', async () => {
    vi.spyOn(TestBed.inject(ScreenService), 'phone').mockReturnValue(true);
    const state = TestBed.inject(GameService).deedState();
    const near = DEEDS.find(({ id, bonus }) => bonus && !/^(stair|tools)/.test(id))!;
    const last = DEEDS.filter(({ id, bonus }) => bonus && !/^(stair|tools)/.test(id)).at(-1)!;
    vi.spyOn(last, 'have').mockReturnValue(last.goal * 0.9);
    expect(near.have(state)).toBe(0);
    const fixture = TestBed.createComponent(DeedList);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('ul strong')?.textContent).toBe(last.name);
    expect(page.querySelectorAll(':scope > ul > li').length).toBe(8);
    expect(page.querySelector('summary')?.textContent).toContain('Further away');
  });
});

import { TestBed } from '@angular/core/testing';
import { version as PACKAGE_VERSION } from '../../package.json';
import { AboutGame } from './about-game';
import { Notices } from './notices';
import { RELEASES } from './releases.data';
import { MORNING } from './test-time';
import { VERSION } from './version';
import { VIEW_KEY, ViewState } from './view-state';

describe('The version of the game', () => {
  const show = <T>(component: new () => T) => {
    const fixture = TestBed.createComponent(component);
    fixture.detectChanges();
    const page = fixture.nativeElement as HTMLElement;
    const tap = (name: string) => {
      const button = [...page.querySelectorAll('button')].find((each) =>
        each.textContent!.includes(name),
      );
      if (!button) throw new Error(`There is no button "${name}"`);
      button.click();
      fixture.detectChanges();
    };
    return { page, tap };
  };
  /** Opens the game as somebody who said no to the tutorial and the sound, some time ago. */
  const comeBack = (seen: string[]) =>
    localStorage.setItem(VIEW_KEY, JSON.stringify({ tutorial: 'off', sound: 'off', seen }));

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
  });
  afterEach(() => vi.useRealTimers());

  it('should be the same everywhere, with news for every version', () => {
    expect(VERSION).toMatch(/^\d+\.\d+\.\d+$/);
    expect(PACKAGE_VERSION).toBe(VERSION);
    expect(RELEASES[0].version).toBe(VERSION);
    expect(new Set(RELEASES.map(({ version }) => version)).size).toBe(RELEASES.length);
    const dates = RELEASES.map(({ date }) => date);
    expect(dates).toEqual([...dates].sort().reverse());
    for (const { date, changes } of RELEASES) {
      expect(new Date(date).toISOString().slice(0, 10)).toBe(date);
      expect(changes.length).toBeGreaterThan(0);
    }
  });

  it('should show what’s new first, and then the credits', () => {
    const { page, tap } = show(AboutGame);
    expect(page.textContent).toContain(`Version ${VERSION}`);
    expect(page.textContent).toContain(RELEASES[0].changes[0]);
    tap('Credits');
    expect(page.textContent).toContain('Ana Sanfelippo');
    expect(page.textContent).not.toContain(RELEASES[0].changes[0]);
  });

  it('should say nothing about an update to somebody who has only just come', () => {
    comeBack([]);
    expect(show(Notices).page.textContent!.trim()).toBe('');
    TestBed.tick();
    expect(TestBed.inject(ViewState).seen()).toEqual([`version.${VERSION}`]);
  });

  it('should take a player with an older version to the news, and say so once', () => {
    comeBack(['titles', 'version.0.0.1']);
    const { page, tap } = show(Notices);
    expect(page.textContent).toContain(VERSION);
    tap('See what’s new');
    const view = TestBed.inject(ViewState);
    expect(view.activeTab()).toBe('Settings');
    expect(view.wantsNews()).toBe(true);
    expect(page.textContent!.trim()).toBe('');

    expect(show(AboutGame).page.textContent).toContain(RELEASES[0].changes[0]);
    expect(view.wantsNews()).toBe(false);

    TestBed.resetTestingModule();
    expect(show(Notices).page.textContent!.trim()).toBe('');
  });
});

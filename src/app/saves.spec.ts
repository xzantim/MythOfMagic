import { DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SwUpdate } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { BACKUP_KEY, BackupService } from './backup.service';
import { DEEDS } from './deeds.data';
import { xpForLevel } from './game.data';
import { GameService } from './game.service';
import { InstallService } from './install.service';
import { Notices } from './notices';
import { COPIES_KEY, MOST_COPIES, OLD_SAVE_KEY, SAVE_KEY, SaveService } from './save.service';
import { Settings } from './settings';
import { PrestigeService } from './prestige.service';
import { TELLINGS } from './tellings.data';
import { MORNING } from './test-time';
import { UpdateService } from './update.service';
import { ViewState } from './view-state';
import { MAX_WISPS, WispService } from './wisp.service';

const DAY_MS = 24 * 3_600_000;

describe('Protecting the save', () => {
  let game: GameService;
  let saves: SaveService;
  const versions = new Subject<{ type: string }>();
  const checkForUpdate = vi.fn(() => Promise.resolve(false));

  const start = () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      imports: [Notices, Settings],
      providers: [
        {
          provide: SwUpdate,
          useValue: {
            isEnabled: true,
            versionUpdates: versions,
            unrecoverable: new Subject(),
            checkForUpdate,
          },
        },
      ],
    });
    game = TestBed.inject(GameService);
    saves = TestBed.inject(SaveService);
  };
  const daysLater = (days: number) => vi.setSystemTime(Date.now() + days * DAY_MS);
  const mana = () => game.amounts().mana;
  const setMana = (amount: number) =>
    game.amounts.update((amounts) => ({ ...amounts, mana: amount }));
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
    return { fixture, page, tap };
  };

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: MORNING });
    checkForUpdate.mockClear();
    start();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('should start whichever part of the save is damaged', () => {
    // Somebody with a few things, because nothing reads the rings of a player who has none.
    const save = { ...JSON.parse(game.backup()), crafted: ['ring1', 'ring2', 'staff1'] };
    const nonsense = [null, -1, 'x', [], {}, true, 1e300, [null]];
    const parts = Object.keys(save).flatMap((part) => nonsense.map((value) => ({ part, value })));
    for (const { part, value } of parts) {
      const what = `${part} is ${JSON.stringify(value)}`;
      localStorage.setItem(SAVE_KEY, JSON.stringify({ ...save, [part]: value }));
      start();
      vi.advanceTimersByTime(200);
      for (const [id, amount] of Object.entries(game.amounts())) {
        expect(Number.isFinite(amount) && amount >= 0, `${what}: ${amount} of ${id}`).toBe(true);
      }
      expect(game.restore(game.backup()), what).toBe(true);
    }
  }, 60_000);

  it('should keep the deeds and tellings in the order that the player did them', () => {
    const prestige = () => TestBed.inject(PrestigeService);
    const deeds = [DEEDS[5].id, DEEDS[0].id, DEEDS[3].id];
    const tellings = [TELLINGS[2].id, TELLINGS[0].id];
    prestige().deedsDone.set(deeds);
    prestige().tellingsDone.set(tellings);
    game.save();
    start();
    expect(prestige().deedsDone().slice(0, 3)).toEqual(deeds);
    expect(prestige().tellingsDone()).toEqual(tellings);
  });

  it('should keep the wisps that already wait, also without the perk that made room for them', () => {
    TestBed.inject(WispService).waiting.set(MAX_WISPS + 1);
    game.save();
    start();
    expect(TestBed.inject(WispService).waiting()).toBe(MAX_WISPS + 1);
  });

  it('should not write over a game that began in another tab after this one opened', () => {
    // This tab was in the background from the start, so it hasn't read or written a save yet.
    game.save();
    const save = JSON.parse(localStorage.getItem(SAVE_KEY)!);
    localStorage.clear();
    start();
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({ ...save, amounts: { ...save.amounts, mana: 900 } }),
    );
    vi.advanceTimersByTime(11_000);
    expect(mana()).toBeGreaterThanOrEqual(900);
    expect(JSON.parse(localStorage.getItem(SAVE_KEY)!).amounts.mana).toBeGreaterThanOrEqual(900);
  });

  it('should warn on every tab when the browser refuses to save', () => {
    TestBed.inject(ViewState).sound.set('off');
    const { fixture, page, tap } = show(Notices);
    expect(page.textContent!.trim()).toBe('');
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    game.save();
    fixture.detectChanges();
    expect(page.textContent).toContain('isn’t saving your game');
    setItem.mockRestore();
    game.save();
    fixture.detectChanges();
    expect(page.textContent!.trim()).toBe(''); // there is room again
    game.saveFailed.set(true);
    fixture.detectChanges();
    tap('I know');
    expect(page.textContent!.trim()).toBe('');
  });

  describe('a save from an older version', () => {
    it('should go on from it, and leave it alone for a tab that still has that version', () => {
      const old = JSON.stringify({ version: 5, savedAt: Date.now(), amounts: { mana: 7 } });
      localStorage.clear();
      localStorage.setItem(OLD_SAVE_KEY, old);
      const saves = new SaveService();
      expect(saves.load()).toMatchObject({ amounts: { mana: 7 } });
      expect(saves.isChangedElsewhere()).toBe(false);
      saves.save({ version: 6, amounts: { mana: 8 } });
      expect(localStorage.getItem(OLD_SAVE_KEY)).toBe(old);
      // The older tab saves once more, and that doesn't count here.
      localStorage.setItem(OLD_SAVE_KEY, JSON.stringify({ version: 5, amounts: { mana: 9 } }));
      expect(saves.isChangedElsewhere()).toBe(false);
      expect(new SaveService().load()).toMatchObject({ amounts: { mana: 8 } });
    });
  });

  describe('earlier copies', () => {
    it('should put the game aside once on each day, as it was before', () => {
      setMana(10);
      game.save();
      expect(saves.copies()).toEqual([]); // there was nothing before this
      setMana(20);
      game.save();
      expect(JSON.parse(saves.copies()[0].text).amounts.mana).toBe(10);
      setMana(30);
      game.save();
      expect(saves.copies()).toHaveLength(1);
      daysLater(1);
      setMana(40);
      game.save();
      expect(saves.copies()).toHaveLength(2);
      expect(JSON.parse(saves.copies()[0].text).amounts.mana).toBe(30);
    });

    it('should drop the oldest, and still be there after the page loads again', () => {
      for (let day = 0; day < MOST_COPIES + 3; day++) {
        setMana(day);
        game.save();
        daysLater(1);
      }
      expect(saves.copies()).toHaveLength(MOST_COPIES);
      const before = saves.copies();
      start();
      expect(saves.copies()).toEqual(before);
    });

    it('should start from the newest good copy if the save is damaged', () => {
      setMana(77);
      game.save();
      game.save();
      const text = localStorage.getItem(SAVE_KEY)!;
      localStorage.setItem(SAVE_KEY, text.slice(0, 100));
      start();
      expect(mana()).toBeGreaterThanOrEqual(77);
      expect(game.log()[0]).toContain('damaged');
    });

    it('should let the player go back after they delete their save', () => {
      setMana(500);
      const { page, tap } = show(Settings);
      tap('Delete save');
      tap('Delete my progress');
      expect(mana()).toBe(0);
      tap('10 March');
      tap('Go back');
      expect(mana()).toBeGreaterThanOrEqual(500);
      expect(page.textContent).toContain('You’re back at the earlier copy');
    });

    it('should keep the game that a backup replaces', () => {
      setMana(5);
      const backup = game.backup();
      setMana(900);
      expect(game.restore(backup)).toBe(true);
      expect(JSON.parse(saves.copies()[0].text).amounts.mana).toBe(900);
      const count = saves.copies().length;
      expect(game.restore('{"hello": 1}')).toBe(false);
      expect(saves.copies()).toHaveLength(count);
    });

    it('should give up the copies when there is no room for the save', () => {
      game.save();
      game.save();
      expect(saves.copies()).toHaveLength(1);
      const real = Storage.prototype.setItem;
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (
        this: Storage,
        key,
        text,
      ) {
        if (key === SAVE_KEY && (localStorage.getItem(COPIES_KEY) ?? '[]') !== '[]') {
          throw new Error('full');
        }
        real.call(this, key, text);
      });
      setMana(3);
      game.save();
      expect(game.saveFailed()).toBe(false);
      expect(saves.copies()).toEqual([]);
    });

    it('should ignore copies that aren’t copies', () => {
      localStorage.setItem(COPIES_KEY, '[null, 3, {"at": 5}, {"at": 5, "text": "{}"}]');
      start();
      expect(saves.copies()).toEqual([{ at: 5, text: '{}' }]);
      localStorage.setItem(COPIES_KEY, 'oops');
      start();
      expect(saves.copies()).toEqual([]);
    });
  });

  describe('the reminder', () => {
    const getAlong = () => game.xp.update((xp) => ({ ...xp, foraging: xpForLevel(20) }));
    const minute = () => vi.advanceTimersByTime(60_000);

    it('should come after a week, but not to somebody who has hardly begun', () => {
      const backups = TestBed.inject(BackupService);
      daysLater(8);
      minute();
      expect(backups.isDue()).toBe(false);
      getAlong();
      expect(backups.isDue()).toBe(true);
    });

    it('should wait another week after a backup or "Not now"', () => {
      getAlong();
      const backups = TestBed.inject(BackupService);
      daysLater(6);
      minute();
      expect(backups.isDue()).toBe(false);
      daysLater(1);
      minute();
      const { page, tap } = show(Notices);
      expect(page.textContent).toContain('only saved on this device');
      tap('Not now');
      expect(page.textContent!.trim()).toBe('');
      daysLater(7);
      minute();
      expect(backups.isDue()).toBe(true);
      URL.createObjectURL = vi.fn(() => 'blob:x');
      URL.revokeObjectURL = vi.fn();
      vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
      backups.download();
      expect(backups.isDue()).toBe(false);
      expect(backups.lastMade()).toBe(Date.now());
      start();
      expect(TestBed.inject(BackupService).lastMade()).toBe(Date.now());
    });

    it('should come as often as the player likes', () => {
      getAlong();
      const backups = TestBed.inject(BackupService);
      const { backupReminder } = TestBed.inject(ViewState);
      daysLater(8);
      minute();
      backupReminder.set('month');
      expect(backups.isDue()).toBe(false);
      daysLater(23);
      minute();
      expect(backups.isDue()).toBe(true);
      backupReminder.set('off');
      expect(backups.isDue()).toBe(false);
    });

    it('should not believe a time in the future', () => {
      localStorage.setItem(BACKUP_KEY, JSON.stringify({ made: Date.now() + DAY_MS, asked: 'x' }));
      start();
      expect(TestBed.inject(BackupService).lastMade()).toBeNull();
    });

    it('should send a backup to another app where the device can', async () => {
      const share = vi.fn((_: ShareData) => Promise.resolve());
      Object.assign(navigator, { share, canShare: () => true });
      const backups = TestBed.inject(BackupService);
      expect(backups.canSend()).toBe(true);
      expect(await backups.send()).toBe(true);
      const [file] = share.mock.calls[0][0].files!;
      expect(file.name).toMatch(/^myth-of-magic-.*\.txt$/);
      expect(backups.lastMade()).toBe(Date.now());
      share.mockImplementation(() => Promise.reject(new Error('closed')));
      expect(await backups.send()).toBe(false);
      Object.assign(navigator, { share: undefined, canShare: undefined });
      expect(backups.canSend()).toBe(false);
    });
  });

  describe('new versions', () => {
    it('should tell the player when one is ready', () => {
      TestBed.inject(UpdateService);
      const { fixture, page, tap } = show(Notices);
      versions.next({ type: 'VERSION_DETECTED' });
      fixture.detectChanges();
      expect(page.textContent).not.toContain('new version');
      versions.next({ type: 'VERSION_READY' });
      fixture.detectChanges();
      expect(page.textContent).toContain('There’s a new version of the game');
      tap('Later');
      expect(page.textContent).not.toContain('new version');
    });

    it('should look for one when the player comes back after a few hours', () => {
      TestBed.inject(UpdateService);
      const comeBackAfter = (hours: number) => {
        vi.setSystemTime(Date.now() + hours * 3_600_000);
        document.dispatchEvent(new Event('visibilitychange'));
      };
      comeBackAfter(2);
      expect(checkForUpdate).not.toHaveBeenCalled();
      comeBackAfter(2);
      comeBackAfter(1);
      expect(checkForUpdate).toHaveBeenCalledTimes(1);
    });
  });

  describe('installing', () => {
    it('should offer a button once the browser says that it can', async () => {
      TestBed.inject(InstallService);
      const { fixture, page, tap } = show(Settings);
      expect(page.textContent).not.toContain('Install the game now');
      const section = [...page.querySelectorAll('section')].find(
        (each) => each.querySelector('h2')!.textContent === 'Install the game',
      )!;
      expect(section.querySelector('button')).toBeNull();
      const prompt = vi.fn(() => Promise.resolve({ outcome: 'accepted' }));
      window.dispatchEvent(Object.assign(new Event('beforeinstallprompt'), { prompt }));
      fixture.detectChanges();
      tap('Install the game');
      expect(prompt).toHaveBeenCalledTimes(1);
      window.dispatchEvent(new Event('appinstalled'));
      fixture.detectChanges();
      expect(page.textContent).toContain('The game is installed on this device');
    });

    it('should show the day of the last backup', () => {
      localStorage.setItem(BACKUP_KEY, JSON.stringify({ made: Date.now() - DAY_MS }));
      start();
      const day = new DatePipe('en-US').transform(Date.now() - DAY_MS, 'd MMMM y')!;
      expect(show(Settings).page.textContent).toContain(day);
    });
  });
});

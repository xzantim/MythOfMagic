import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { GameService } from './game.service';

describe('App', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Myth of Magic');
  });

  it('should show the active task on every tab', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    const activeTask = () => compiled.querySelector('.active-task')?.textContent;
    expect(activeTask()).toContain('No active task');

    const game = TestBed.inject(GameService);
    game.toggleTask(game.tasks[0]);
    const tabs = compiled.querySelectorAll<HTMLButtonElement>('.tab');
    expect(tabs.length).toBe(6);
    for (const tab of tabs) {
      tab.click();
      await fixture.whenStable();
      expect(activeTask()).toContain('Forage for herbs');
    }
  });

  it('should craft and equip an item from the Equipment tab', async () => {
    const fixture = TestBed.createComponent(App);
    const game = TestBed.inject(GameService);
    game.amounts.update((amounts) => ({ ...amounts, mana: 50, pineLogs: 10 }));
    const compiled = fixture.nativeElement as HTMLElement;
    const button = (text: string) =>
      [...compiled.querySelectorAll('button')].find((b) => b.textContent?.includes(text))!;
    await fixture.whenStable();
    button('Equipment').click();
    await fixture.whenStable();
    expect(compiled.querySelector('main')?.textContent).toContain('Hand: empty');
    expect(button('Copper tools').disabled).toBe(true);

    button('Pine staff').click();
    await fixture.whenStable();
    expect(compiled.querySelector('main')?.textContent).toContain('Hand: Pine staff');
    expect(button('Pine staff').textContent).toContain('Tap to take off');
  });
});

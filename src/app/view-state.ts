import {
  Injectable,
  computed,
  Signal,
  WritableSignal,
  effect,
  inject,
  signal,
} from '@angular/core';
import type { DreamId } from './dreams.data';
import { FAMILIARS, FamiliarId } from './familiars.data';
import { BuildingLineId, FamilyId, Item, PotionId } from './game.data';
import { POTIONS } from './potions.data';
import { ScreenService } from './screen.service';
import { Tab } from './tab-icon';
import { OLD_FIRST_STEPS, TUTORIAL } from './tutorial.data';

export type MagicArea = 'actions' | 'upgrades' | 'potions' | 'spells' | 'shaping' | 'void';
export type CraftingArea = 'processing' | 'alchemy' | 'carve' | 'equipment';
export type ProcessingArea = 'process' | 'refine' | 'tools';
export type AlchemyArea = 'brew' | 'concentrate';
/** What the player can do with equipment on the Crafting tab. */
export type BenchArea = 'make' | 'improve' | 'enchant' | 'write';
/** Which bottles the Potions screen shows. */
export type PotionKind = FamilyId | 'all';
/** How far the player wants to concentrate a potion: a step of potions.data.ts. */
export type StepChoice = '1' | '2' | '3' | '4' | '5';
export type ExploreArea = 'dig' | 'trips' | 'quests' | 'guilds' | 'dreams' | 'stair' | 'festival';
export type GatherArea = 'gather' | 'garden';
export type CharacterArea = 'you' | 'mastery' | 'training' | 'keepsake' | 'book';
export type ResearchArea = 'research' | 'apprentice' | 'journal';
/** The lines of buildings, and the stores beside them. */
export type BuildingArea = BuildingLineId | 'stores' | 'listening';
export type EquipmentArea = 'wearing' | 'outfits' | 'familiars';
export type StoryArea =
  | 'chapters'
  | 'waking'
  | 'linnet'
  | 'lodge'
  | 'lore'
  | 'secrets'
  | 'deeds'
  | 'titles'
  | 'rewrite'
  | 'index'
  | 'studies';
export type DigArea = 'site' | 'blueprints' | 'finds';
export type Batch = '1' | '10' | 'max';
/** How many upgrades one tap buys. 'double' buys up to the next empowerment. */
export type BuyAmount = '1' | '10' | 'double' | 'max';
export type LevelAmount = '1' | 'max';
export type TapMode = 'start' | 'side' | 'tool';
export type Loudness = 'off' | 'quiet' | 'medium' | 'loud';
/** 'new' means that the game hasn't asked yet. */
export type SoundChoice = 'new' | Loudness;
const LOUDNESS: Loudness[] = ['medium', 'off', 'quiet', 'loud'];
/** How long after the tutorial the game waits with its question about sound, and then with other news. */
const SOUND_WAIT_MS = 45_000;
const NEWS_WAIT_MS = 105_000;
export type CelebrationChoice = 'all' | 'big' | 'off';
/** How many loops a task in the queue does, or until its store is full. */
export type QueueLoops = '10' | '100' | '1000' | 'full';
export type TextSize = 'normal' | 'large' | 'larger';
/** How much bigger than normal each size is. */
const TEXT_SCALES: Record<TextSize, number> = { normal: 1, large: 1.15, larger: 1.3 };
export type InventoryGroup = FamilyId | 'rare';
/** 'new' means that the player hasn't said yet whether they want it. */
export type TutorialChoice = 'new' | 'on' | 'off';
/** The screens that have tips of their own, in tips.data.ts. */
export const GUIDE_NAMES = {
  basics: 'The basics',
  equipment: 'Equipment',
  archaeology: 'Archaeology',
  guilds: 'Guilds',
  brewing: 'Alchemy and runes',
  potions: 'Potions and concentrating',
  shaping: 'Mana shaping',
  mastery: 'Mastery',
  story: 'Story',
  lodge: 'The lodge',
  character: 'Character',
  stair: 'The Stair',
  temple: 'The Temple',
};
export type GuideId = keyof typeof GUIDE_NAMES;
export const GUIDE_IDS = Object.keys(GUIDE_NAMES) as GuideId[];
/** 'new' means that the player hasn't been at that screen yet. */
export type GuideChoice = 'new' | 'on' | 'off';
/** Who comes along to a dig: always the companion, one familiar in particular, or nobody. */
export type DigHelper = FamiliarId | 'companion' | 'none';

/** Apart from the game's own save, because losing it does no harm. */
export const VIEW_KEY = 'myth-of-magic.view';

/**
 * Remembers what the player last chose on each tab. Angular destroys a tab's component when the player
 * leaves the tab, but a service lives as long as the page. The browser keeps it for the next visit.
 */
@Injectable({ providedIn: 'root' })
export class ViewState {
  /** What the browser keeps, under the name of each signal. remember() fills it. */
  private readonly remembered: Record<string, Signal<unknown>> = {};
  private readonly saved = readSaved();

  /** Whether the form for a tester's note is open. Not remembered. */
  readonly noteOpen = signal(false);
  /** Not remembered: every visit opens on the story. */
  readonly activeTab = signal<Tab>('Story');
  /** Whether the player has asked what's new, which is at the bottom of Settings. */
  readonly wantsNews = signal(false);
  readonly storyArea = signal<StoryArea>('chapters');
  /** The one of Linnet's tellings that the player has chosen for their next run. */
  readonly nextTelling = signal<string | null>(null);
  readonly magicArea = this.remember<MagicArea>('magicArea', [
    'actions',
    'upgrades',
    'potions',
    'spells',
    'shaping',
    'void',
  ]);
  readonly craftingArea = this.remember<CraftingArea>('craftingArea', [
    'processing',
    'alchemy',
    'carve',
    'equipment',
  ]);
  readonly processingArea = this.remember<ProcessingArea>('processingArea', [
    'process',
    'refine',
    'tools',
  ]);
  readonly alchemyArea = this.remember<AlchemyArea>('alchemyArea', ['brew', 'concentrate']);
  readonly benchArea = this.remember<BenchArea>('benchArea', [
    'make',
    'improve',
    'enchant',
    'write',
  ]);
  readonly potionKind = this.remember<PotionKind>('potionKind', [
    'all',
    'plants',
    'wood',
    'metals',
  ]);
  readonly step = this.remember<StepChoice>('step', ['1', '2', '3', '4', '5']);
  readonly exploreArea = this.remember<ExploreArea>('exploreArea', [
    'dig',
    'trips',
    'quests',
    'guilds',
    'dreams',
    'stair',
    'festival',
  ]);
  /** The bad dream that the player is getting ready for. */
  readonly dream = signal<DreamId | null>(null);
  readonly digArea = this.remember<DigArea>('digArea', ['site', 'blueprints', 'finds']);
  readonly digHelper = this.remember<DigHelper>('digHelper', [
    'companion',
    'none',
    ...FAMILIARS.map(({ id }) => id),
  ]);
  /** The second familiar in a dig, for a player with that seal. */
  readonly digSecond = this.remember<FamiliarId | 'none'>('digSecond', [
    'none',
    ...FAMILIARS.map(({ id }) => id),
  ]);
  /** The oil that lights every dig, for as long as the player has some. */
  readonly digOil = this.remember<PotionId | 'none'>('digOil', [
    'none',
    ...POTIONS.filter(({ family }) => family.id === 'wood').map(({ id }) => id),
  ]);
  readonly family = this.remember<FamilyId>('family', ['plants', 'wood', 'metals']);
  readonly buildingLine = this.remember<BuildingArea>('buildingLine', [
    'garden',
    'camp',
    'mine',
    'tower',
    'stores',
    'listening',
  ]);
  readonly gatherArea = this.remember<GatherArea>('gatherArea', ['gather', 'garden']);
  readonly characterArea = this.remember<CharacterArea>('characterArea', [
    'you',
    'mastery',
    'training',
    'keepsake',
    'book',
  ]);
  readonly researchArea = this.remember<ResearchArea>('researchArea', [
    'research',
    'apprentice',
    'journal',
  ]);
  readonly equipmentArea = this.remember<EquipmentArea>('equipmentArea', [
    'wearing',
    'outfits',
    'familiars',
  ]);
  /** The slot that the player wants to make something for, so that the list scrolls there. */
  readonly makeFor = signal<Item['slot'] | null>(null);
  /** Whether the next tap on a task starts it, makes it a side task or gives it to a tool. Not remembered. */
  readonly tapMode = signal<TapMode>('start');
  /** What a task gets when the player adds it to the queue. They can change it there. */
  readonly queueLoops = this.remember<QueueLoops>('queueLoops', ['100', '10', '1000', 'full']);
  /**
   * Whether the whole queue is open, and not only the line that says what is next. On a phone this
   * also folds away the lines of the side tasks and the tools.
   */
  readonly queueOpen = this.remember('queueOpen', [false, true]);
  /** How many times one tap on an action card repeats it. */
  readonly batch = this.remember<Batch>('batch', ['1', '10', 'max']);
  readonly buyAmount = this.remember<BuyAmount>('buyAmount', ['1', '10', 'double', 'max']);
  /** How many improvements or enchantment levels one tap buys. */
  readonly levelAmount = this.remember<LevelAmount>('levelAmount', ['1', 'max']);
  /** Which group of the inventory is open where there is only room for one. */
  readonly openGroup = this.remember<InventoryGroup | 'none'>('openGroup', [
    'none',
    'plants',
    'wood',
    'metals',
    'rare',
  ]);
  /** The groups of the inventory that are open beside the game, where several can be. */
  readonly openGroups = this.rememberList('openGroups', ['plants']);
  /** Whether the inventory also lists what the player has none of. */
  readonly showEmpty = this.remember('showEmpty', [false, true]);
  /** The parts of Character and Settings that are open. See Fold. */
  readonly openFolds = this.rememberList('openFolds', ['character.skills', 'character.wearing']);
  /** Whether long lists also show the older materials. See OlderButton. */
  readonly showOlder = this.remember('showOlder', [false, true]);
  /** Whether a phone also shows what each research is about. */
  readonly showResearch = this.remember('showResearch', [false, true]);
  /** How big all the letters are, and everything that grows with them. */
  readonly textSize = this.remember<TextSize>('textSize', ['normal', 'large', 'larger']);
  /** Whether the goal and the rituals are open. Only small screens fold them away. */
  readonly panelOpen = this.remember('panelOpen', [false, true]);
  /**
   * Whether the Crafting tab explains the skills that use materials up. On a phone that would push the
   * game off the screen, so there it starts folded, and has a memory of its own.
   */
  readonly showHelp = inject(ScreenService).phone()
    ? this.remember('showHelpPhone', [false, true])
    : this.remember('showHelp', [true, false]);

  /** The explanations that the player has seen, so that they start folded. See About. */
  readonly seen = this.rememberList('seen');
  /** The areas that have opened since the player last looked. See AreaService. */
  readonly newAreas = this.rememberList('newAreas');

  /** Which good news pops up on the screen. */
  readonly celebrations = this.remember<CelebrationChoice>('celebrations', ['all', 'big', 'off']);
  /** Whether buttons and the inventory light up when something is used, bought or made. */
  readonly effects = this.remember<'on' | 'off'>('effects', ['on', 'off']);

  /** How loud the whole game is, and then each part of it: music and short sounds. */
  readonly sound = this.remember<SoundChoice>('sound', ['new', 'off', 'quiet', 'medium', 'loud']);
  readonly music = this.remember<Loudness>('music', LOUDNESS);
  readonly shortSounds = this.remember<Loudness>('shortSounds', LOUDNESS);

  /** How often the game reminds the player to make a backup. */
  readonly backupReminder = this.remember<'week' | 'month' | 'off'>('backupReminder', [
    'week',
    'month',
    'off',
  ]);

  /** Whether small things happen while the player works. */
  readonly moments = this.remember<'on' | 'off'>('moments', ['on', 'off']);

  /** Whether the player has read what a new game opens with. */
  readonly introduction = this.remember<'new' | 'read'>('introduction', ['new', 'read']);
  readonly tutorial = this.remember<TutorialChoice>('tutorial', ['new', 'on', 'off']);
  readonly tutorialStep = this.remember<string>(
    'tutorialStep',
    TUTORIAL.map(({ id }) => id),
  );
  /** Whether the tutorial is folded into a small button. */
  readonly tutorialHidden = this.remember('tutorialHidden', [false, true]);
  /** Whether long lists show everything. The tutorial points at the very first tasks, so they have to be there. */
  readonly seesOlder = computed(() => this.showOlder() || this.inTutorial());
  /** Whether the tutorial's card is open. Other news waits for that, so that it covers nothing. */
  readonly inTutorial = computed(() => this.tutorial() === 'on' && !this.tutorialHidden());
  /** What still waits after the tutorial, so that not everything comes at once. Not remembered. */
  readonly waitingNews = signal<'none' | 'some' | 'all'>('none');
  /** Whether to show the list of what to do after the tutorial. */
  readonly nextSteps = this.remember<'off' | 'on'>('nextSteps', ['off', 'on']);

  /** Whether each screen still shows its tips. */
  readonly guides: Record<GuideId, WritableSignal<GuideChoice>> = {
    basics: this.remember('guide.basics', ['new', 'on', 'off']),
    archaeology: this.remember('guide.archaeology', ['new', 'on', 'off']),
    equipment: this.remember('guide.equipment', ['new', 'on', 'off']),
    guilds: this.remember('guide.guilds', ['new', 'on', 'off']),
    brewing: this.remember('guide.brewing', ['new', 'on', 'off']),
    potions: this.remember('guide.potions', ['new', 'on', 'off']),
    shaping: this.remember('guide.shaping', ['new', 'on', 'off']),
    mastery: this.remember('guide.mastery', ['new', 'on', 'off']),
    story: this.remember('guide.story', ['new', 'on', 'off']),
    lodge: this.remember('guide.lodge', ['new', 'on', 'off']),
    character: this.remember('guide.character', ['new', 'on', 'off']),
    stair: this.remember('guide.stair', ['new', 'on', 'off']),
    temple: this.remember('guide.temple', ['new', 'on', 'off']),
  };
  /** The tips that the player has read. */
  readonly seenTips = this.rememberList('seenTips');
  /** Whether there's a screen that may have something to explain. */
  readonly hasTips = computed(() => GUIDE_IDS.some((id) => this.guides[id]() !== 'off'));

  constructor() {
    // Whoever was at a step that has gone since then has seen everything before it.
    const step = this.saved['tutorialStep'];
    if (step && step !== this.tutorialStep() && !OLD_FIRST_STEPS.includes(String(step))) {
      this.tutorialStep.set(TUTORIAL.at(-1)!.id);
    }
    effect(() => {
      const scale = TEXT_SCALES[this.textSize()];
      document.documentElement.style.setProperty('--text-scale', String(scale)); // see styles.css
    });
    // An effect runs again whenever a signal that it reads changes, so this saves every change.
    effect(() => {
      const values = Object.entries(this.remembered).map(([name, value]) => [name, value()]);
      try {
        localStorage.setItem(VIEW_KEY, JSON.stringify(Object.fromEntries(values)));
      } catch {
        // The browser blocks saving. Then the next visit starts from the first tab again.
      }
    });
  }

  /** Gives the player some quiet after the tutorial, before the rest of the news comes. */
  holdNews(): void {
    this.waitingNews.set('all');
    setTimeout(() => this.waitingNews.set('some'), SOUND_WAIT_MS);
    setTimeout(() => this.waitingNews.set('none'), NEWS_WAIT_MS);
  }

  setFold(name: string, isOpen: boolean): void {
    this.openFolds.update((open) => {
      const others = open.filter((each) => each !== name);
      return isOpen ? [...others, name] : others;
    });
  }

  markSeen(topic: string): void {
    if (!this.seen().includes(topic)) this.seen.update((topics) => [...topics, topic]);
  }

  /** Makes a signal that starts with the saved value, or with the first one that is allowed. */
  private remember<T>(name: string, allowed: readonly T[]): WritableSignal<T> {
    const saved = this.saved[name] as T;
    const value = signal(allowed.includes(saved) ? saved : allowed[0]);
    this.remembered[name] = value;
    return value;
  }

  /** The same for a list of ids, which starts empty unless it says otherwise. */
  private rememberList(name: string, start: string[] = []): WritableSignal<string[]> {
    const saved = this.saved[name];
    const value = signal<string[]>(Array.isArray(saved) ? saved.map(String) : start);
    this.remembered[name] = value;
    return value;
  }

  /** Forgets all tips and explanations, and goes back to the first area of each tab, for a new game. */
  resetTips(): void {
    this.nextSteps.set('off');
    this.newAreas.set([]);
    this.tapMode.set('start');
    this.magicArea.set('actions');
    this.craftingArea.set('processing');
    this.processingArea.set('process');
    this.alchemyArea.set('brew');
    this.benchArea.set('make');
    this.exploreArea.set('dig');
    this.digArea.set('site');
    this.equipmentArea.set('wearing');
    this.seen.set([]);
    this.seenTips.set([]);
    for (const id of GUIDE_IDS) this.guides[id].set('new');
  }

  /** Goes to a screen and shows its tips from the first one. */
  showTips(guide: GuideId): void {
    this.seenTips.update((seen) => seen.filter((id) => !id.startsWith(`${guide}.`)));
    this.guides[guide].set('on');
    switch (guide) {
      case 'basics':
        // Most of these wait for something to happen, but this one is always there.
        this.craftingArea.set('processing');
        this.processingArea.set('refine');
        this.activeTab.set('Crafting');
        break;
      case 'equipment':
        this.equipmentArea.set('wearing');
        this.benchArea.set('make');
        this.activeTab.set('Equipment');
        break;
      case 'archaeology':
      case 'guilds':
        this.exploreArea.set(guide === 'guilds' ? 'guilds' : 'dig');
        this.digArea.set('site');
        this.activeTab.set('Explore');
        break;
      case 'stair':
        this.exploreArea.set('stair');
        this.activeTab.set('Explore');
        break;
      case 'brewing':
        this.craftingArea.set('alchemy');
        this.alchemyArea.set('brew');
        this.activeTab.set('Crafting');
        break;
      case 'potions':
        this.craftingArea.set('alchemy');
        this.alchemyArea.set('concentrate');
        this.activeTab.set('Crafting');
        break;
      case 'shaping':
        this.magicArea.set('shaping');
        this.activeTab.set('Magic');
        break;
      case 'mastery':
        this.gatherArea.set('gather');
        this.activeTab.set('Gather');
        break;
      case 'lodge':
        this.storyArea.set('lodge');
        this.activeTab.set('Story');
        break;
      case 'story':
        this.storyArea.set('chapters');
        this.activeTab.set('Story');
        break;
      case 'character':
        this.characterArea.set('you');
        this.activeTab.set('Character');
        break;
      case 'temple':
        this.buildingLine.set('listening');
        this.activeTab.set('Buildings');
    }
  }
}

function readSaved(): Record<string, unknown> {
  try {
    return JSON.parse(localStorage.getItem(VIEW_KEY) ?? '{}') ?? {};
  } catch {
    return {};
  }
}

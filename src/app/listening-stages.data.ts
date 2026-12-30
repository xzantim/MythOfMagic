import type { RuinId } from './archaeology.data';
import {
  Need,
  brew,
  carve,
  chop,
  craft,
  dig,
  effortOf,
  forage,
  give,
  mana,
  mine,
  process,
  refine,
  research,
  ritual,
  sweep,
  train,
  trips,
  wisps,
} from './quests.data';

/** Something that the player can only do at the Listening Temple, or for it. */
export type SiteJob =
  /** A shift on the site that runs beside other work, in minutes. */
  | { site: 'clear'; minutes: number }
  /** Hear what is on the other side of a wall. */
  | { site: 'listen' }
  /** Fill the gaps in a page of an almanac. */
  | { site: 'decode' }
  /** Dig in a ruin until a certain thing turns up. */
  | { site: 'find'; thing: string; ruin: RuinId }
  /** Choose where something goes, or what it says. */
  | { site: 'place'; thing: string }
  | { site: 'light' };

/** Something that quests can ask for too, and what to do instead when this telling makes it impossible. */
export interface WorkJob {
  need: Need;
  instead?: Need;
}
export type Job = WorkJob | SiteJob;

export interface Stage {
  title: string;
  jobs: Job[];
}

export interface Room {
  name: string;
  /** Whose papers are in it. */
  keeper: string;
  stages: Stage[];
}

const stage = (title: string, ...jobs: (Job | Need)[]): Stage => ({
  title,
  jobs: jobs.map((job) => ('kind' in job ? { need: job } : job)),
});
const or = (need: Need, instead: Need): WorkJob => ({ need, instead });
const clear = (minutes: number): SiteJob => ({ site: 'clear', minutes });
const listen = (): SiteJob => ({ site: 'listen' });
const decode = (): SiteJob => ({ site: 'decode' });
const find = (thing: string, ruin: RuinId): SiteJob => ({ site: 'find', thing, ruin });
const place = (thing: string): SiteJob => ({ site: 'place', thing });
const light = (): SiteJob => ({ site: 'light' });

/** About how many minutes the jobs at the site take. A find turns up within three digs. */
const SITE_MINUTES = { listen: 0.5, decode: 1.5, find: 5, place: 0.5, light: 0.5 };

/** About how much work a stage is, in minutes. */
export const stageMinutes = ({ jobs }: Stage): number =>
  jobs.reduce((sum, job) => {
    if ('need' in job) return sum + effortOf(job.need);
    return sum + (job.site === 'clear' ? job.minutes : SITE_MINUTES[job.site]);
  }, 0);

/**
 * The nine rooms and everything that they ask for. The bonuses are in listening.data.ts, in the same
 * order. This gives the story away, and it's big, so only parts that load late may use it.
 */
export const ROOMS: Room[] = [
  {
    name: 'The Threshold',
    keeper: 'Mrs Merrow',
    stages: [
      stage('A path through the nettles', clear(8), forage(5)),
      stage('One dry corner', give('wood', 'made', 5), give('plants', 'made', 5)),
      stage('The first lamp', give('wood', 'potion', 5), listen()),
      stage('The fallen lintel', clear(8), give('metals', 'made', 5)),
      stage('A door that shuts', give('wood', 'made', 5), or(craft(1), process('metals', 5))),
      stage('Nettles again', forage(5), brew('plants', 5)),
      stage('The boot scraper', give('metals', 'made', 5), dig(2)),
      stage('Forty hooks for coats', give('metals', 'raw', 5), place('coat')),
      stage('The visitors’ book', give('plants', 'essence', 5), decode()),
      stage('A letter in the box', or(trips(1), mana(12)), give('plants', 'rune', 5)),
      stage('Sweeping, properly', clear(8), sweep(1)),
      stage('The second lamp', give('wood', 'potion', 5), wisps(1)),
      stage('Somebody’s umbrella', find('umbrella', 'house'), place('umbrella')),
      stage('A roof over the porch', give('wood', 'second', 5), give('wood', 'made', 5)),
      stage('The bell without a tongue', find('tongue', 'mill'), give('metals', 'made', 5)),
      stage('Moss, but only outside', clear(8), forage(5)),
      stage('The question over the door', carve('plants', 5), decode()),
      stage('A bench for waiting', give('wood', 'made', 5), mana(15)),
      stage('The nine pegs', give('wood', 'raw', 5), listen()),
      stage(
        'The Threshold stands',
        give('plants', 'made', 4),
        give('wood', 'potion', 4),
        give('metals', 'made', 4),
        light(),
      ),
    ],
  },
  {
    name: 'The Sundial Court',
    keeper: 'Hob Tansley',
    stages: [
      stage('Paving, stone by stone', mine(5), clear(8)),
      stage('A dial with no numbers', give('metals', 'made', 5), give('plants', 'rune', 5)),
      stage('Whose shadow is that?', listen(), place('lamp')),
      stage('Hob’s ladder', give('wood', 'raw', 5), find('hook', 'house')),
      stage('Straw for the north side', forage(5), give('plants', 'made', 5)),
      stage('The wrong end of noon', decode(), mana(15)),
      stage('A cover for the well', give('wood', 'made', 5), give('metals', 'made', 5)),
      stage('Bees in the wall', brew('plants', 5), or(trips(1), mana(12))),
      stage('Second paving', mine(5), refine('metals', 5)),
      stage('The book in the thatch', find('note', 'house'), decode()),
      stage('A lamp at each corner', give('wood', 'potion', 5), wisps(1)),
      stage('A seat in the sun', give('metals', 'second', 5), place('seat')),
      stage('Where the hand points', listen(), dig(3)),
      stage(
        'The Court stands',
        give('metals', 'second', 4),
        give('plants', 'rune', 4),
        give('wood', 'potion', 4),
      ),
    ],
  },
  {
    name: 'The Almanac Room',
    keeper: 'Ada Fennimore',
    stages: [
      stage('Shelves, and more shelves', give('wood', 'made', 6), give('wood', 'raw', 4)),
      stage(
        'Drying four hundred pages',
        give('plants', 'made', 5),
        or(ritual('moonwell'), mana(12)),
      ),
      stage('Years from other worlds', decode(), or(research(1), train('refining', 5))),
      stage('Ink that comes when called', refine('plants', 5), brew('metals', 5)),
      stage('A ladder on rails', give('metals', 'made', 5), give('wood', 'raw', 5)),
      stage('The minutes, unabridged', find('minutes', 'mill'), decode()),
      stage('A cat for the mice', or(trips(1), mana(12)), place('cushion')),
      stage('The index of last evenings', decode(), listen()),
      stage('Reading lamps', give('wood', 'potion', 5), give('metals', 'made', 5)),
      stage('A page torn on purpose', find('halfPage', 'archive'), carve('plants', 5)),
      stage('One long table', give('wood', 'made', 5), chop(5)),
      stage(
        'The Almanac Room stands',
        give('wood', 'made', 4),
        give('plants', 'essence', 4),
        give('plants', 'rune', 4),
      ),
    ],
  },
  {
    name: 'The Kitchen',
    keeper: 'Rosa Oake',
    stages: [
      stage('The chimney draws', clear(8), give('metals', 'second', 5)),
      stage('Rosa’s oven', mine(5), find('ovenDoor', 'kilns')),
      stage('A pan for every hook', give('metals', 'made', 5), process('metals', 5)),
      stage('Halfway', give('plants', 'second', 5), place('chair')),
      stage('The larder shelf', brew('plants', 5), give('plants', 'second', 5)),
      stage('Frost on the inside', listen(), give('wood', 'potion', 5)),
      stage('Herbs from the ceiling', forage(5), give('plants', 'raw', 5)),
      stage('Bread for nobody yet', give('plants', 'second', 5), mana(15)),
      stage('The unlucky thirteenth cup', find('cup', 'kilns'), place('cup')),
      stage('A stove that stays in', chop(5), give('wood', 'potion', 5)),
      stage(
        'The Kitchen stands',
        give('plants', 'second', 4),
        give('metals', 'made', 4),
        give('plants', 'potion', 4),
      ),
    ],
  },
  {
    name: 'The Rain Loft',
    keeper: 'Gwenna',
    stages: [
      stage('Rafters', chop(5), give('wood', 'made', 5)),
      stage('Slates in the wind', mine(5), clear(8)),
      stage('Forty jars of weather', brew('wood', 5), place('jars')),
      stage('A gutter that sings', give('metals', 'made', 5), listen()),
      stage('Socks', give('plants', 'made', 5), or(trips(1), mana(12))),
      stage('Letters that weren’t sent', find('letters', 'hall'), decode()),
      stage('The rain that bends', listen(), mana(15)),
      stage('Shutters, or no shutters', place('vote')),
      stage('A window to the north', give('plants', 'essence', 5), give('metals', 'made', 5)),
      stage(
        'The Rain Loft stands',
        give('plants', 'made', 4),
        give('wood', 'made', 4),
        give('plants', 'potion', 4),
      ),
    ],
  },
  {
    name: 'The Undercroft',
    keeper: 'Una Reed',
    stages: [
      stage('Steps going down', clear(8), give('metals', 'second', 5)),
      stage('Props', chop(5), give('wood', 'made', 5)),
      stage('Broth on the doorstep', give('plants', 'potion', 5), find('bowl', 'barrow')),
      stage('Earth from nowhere', dig(2), decode()),
      stage('The straight edge', listen(), dig(1)),
      stage('A lamp for the deep end', give('wood', 'potion', 5), give('plants', 'rune', 5)),
      stage('The underside of the floor', clear(8), place('trowel')),
      stage('Pillars', mine(5), refine('metals', 5)),
      stage(
        'The Undercroft stands',
        give('metals', 'second', 4),
        give('metals', 'made', 4),
        give('wood', 'potion', 4),
      ),
    ],
  },
  {
    name: 'The Crossing',
    keeper: 'Tobit Lane',
    stages: [
      stage('Four doors in one wall', give('wood', 'made', 5), give('metals', 'made', 5)),
      stage('A fifth door, not opened', listen(), carve('plants', 5)),
      stage('Thirty hats', find('hat', 'milestone'), give('plants', 'made', 5)),
      stage('The road that measures zero', decode(), or(trips(1), mana(12))),
      stage('Signposts indoors', give('wood', 'raw', 5), place('signposts')),
      stage('Tobit’s chair', give('wood', 'made', 5), give('plants', 'made', 5)),
      stage('Lamps on all the roads', give('wood', 'potion', 5), wisps(1)),
      stage(
        'The Crossing stands',
        give('wood', 'raw', 4),
        give('plants', 'made', 4),
        give('plants', 'rune', 4),
      ),
    ],
  },
  {
    name: 'The Night Ward',
    keeper: 'Ilse Finch',
    stages: [
      stage('Nine beds, made', give('plants', 'made', 5), give('wood', 'made', 5)),
      stage('Something for the nerves', brew('plants', 5), forage(5)),
      stage('Green ink', refine('plants', 5), decode()),
      stage('The star that isn’t one', listen(), find('lens', 'observatory')),
      stage('Blankets', give('plants', 'made', 5), mana(15)),
      stage('Sitting up with El', listen(), or(ritual('moonwell'), mana(12))),
      stage('What it does when it looks', decode(), or(research(1), train('refining', 5))),
      stage(
        'The Night Ward stands',
        give('plants', 'made', 4),
        give('plants', 'potion', 4),
        give('plants', 'essence', 4),
      ),
    ],
  },
  {
    name: 'The Round Room',
    keeper: 'El',
    stages: [
      stage('The last of the rubble', clear(8), mine(5)),
      stage('A wall without corners', give('metals', 'second', 5), give('metals', 'made', 5)),
      stage('Nine names in the floor', carve('plants', 5), place('names')),
      stage('The other Temple', listen(), decode()),
      stage('The hole in the roof', give('plants', 'essence', 5), give('wood', 'made', 5)),
      stage('A wick as thick as a tree', give('plants', 'made', 5), give('wood', 'potion', 5)),
      stage('Crossing out the rule', place('motto')),
      stage('Somebody to answer the door', light()),
    ],
  },
];
export const STAGES: Stage[] = ROOMS.flatMap(({ stages }) => stages);

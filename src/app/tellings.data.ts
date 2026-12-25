import { ChallengeId } from './challenges.data';
import { MakerId } from './makers.data';
import { PathId } from './paths.data';

/** One of Linnet's tellings: a path, a challenge and the way of an earlier maker, all at once. */
export interface Telling {
  id: string;
  name: string;
  path: PathId;
  challenge: ChallengeId;
  rank: number;
  maker: MakerId;
}

/** The player finishes a telling by rewriting with every skill at this level. */
export const TELLING_LEVEL = 120;
/** They open this many at a time. The next ones open once the player has finished all of these. */
export const TELLINGS_AT_ONCE = 3;

/**
 * They open once the player has performed the Waking, in the order of Linnet's life. The words are
 * in telling-texts.data.ts, because they load late. Saves hold the ids, so don't change those.
 *
 * Some things don't go together: Corin Vell's tasks never fail, so Brittle glass would do nothing,
 * Wild lands takes away the Builder's buildings, and Nan Aldery's familiars don't travel for an
 * Explorer.
 */
export const TELLINGS: Telling[] = (
  [
    ['bees', 'The one with the bees', 'herbalist', 'silentTower', 3, 'beekeeper'],
    ['sacks', 'The one where everybody helps', 'forester', 'bareHands', 3, 'mill'],
    ['paws', 'The one with the cat', 'smith', 'wildLands', 3, 'potter'],
    ['thirty', 'The one that goes everywhere', 'explorer', 'brittleGlass', 5, 'surveyor'],
    ['notches', 'The one where he sits up', 'archaeologist', 'bareHands', 5, 'shepherd'],
    ['rain', 'The one with the rain', 'runecrafter', 'wildLands', 5, 'weaver'],
    ['clouds', 'The one who waits', 'alchemist', 'brittleGlass', 7, 'astronomer'],
    ['scraped', 'The one without a name', 'archaeologist', 'silentTower', 7, 'eighth'],
    ['play', 'The one with all the arguing', 'enchanter', 'wildLands', 7, 'mill'],
    ['cups', 'The one with two cups', 'runecrafter', 'brittleGlass', 9, 'beekeeper'],
    ['sheep', 'The one with the sheep', 'forester', 'silentTower', 9, 'shepherd'],
    ['pencil', 'The one that isn’t finished', 'herbalist', 'bareHands', 10, 'eighth'],
  ] as const
).map(([id, name, path, challenge, rank, maker]) => ({ id, name, path, challenge, rank, maker }));

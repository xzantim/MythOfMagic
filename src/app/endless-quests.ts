import { ENDLESS_TITLES } from './endless-quests.data';
import { PEOPLE } from './quest-list.data';
import { Need, Person, Quest, QuestReward } from './quests.data';

/**
 * The quests that the game makes up once the written ones have run out. Such a quest is all in its
 * id, so a save needs nothing more: "geese~2~leads~give.plants.raw.8~dig.3" is Mrs Ketteridge, her
 * third reason, two or three leads, eight minutes' worth of plants, and three digs.
 */
const BETWEEN = '~';
/** How many things someone asks for. More numbers of a kind make it more likely. */
const HOW_MANY = [1, 2, 2, 3, 3];
/** The least and the most minutes that one of them takes. */
const LEAST_MINUTES = 6;
const MOST_MINUTES = 16;
/** How often to try, when a quest turns out to be impossible as a whole. */
const TRIES = 5;

/** A need without its number, such as "give.plants.raw". */
function nameOf(need: Need): string {
  const { minutes, count, ...rest } = need as Need & { minutes?: number; count?: number };
  return Object.values(rest)
    .filter((each) => each !== undefined)
    .join('.');
}

const numberOf = (need: Need): number =>
  'minutes' in need ? need.minutes : 'count' in need ? need.count : 1;

function withNumber(need: Need, number: number): Need {
  if ('minutes' in need) return { ...need, minutes: number };
  return 'count' in need ? { ...need, count: number } : need;
}

/** Everything that anybody asks for in the written quests, by name. */
const NEEDS = new Map<string, Need>();
const REWARDS = new Set<string>();
for (const { needs, reward } of PEOPLE.flatMap(({ quests }) => quests)) {
  REWARDS.add(reward);
  for (const need of needs) NEEDS.set(nameOf(need), need);
}
/** The most of anything that an id can ask for. More than that is a broken save. */
const MOST = 100;

function build(person: Person, reason: number, reward: QuestReward, needs: Need[]): Quest {
  const asks = needs.map((need) => `${nameOf(need)}.${numberOf(need)}`);
  const id = [person.id, reason, reward, ...asks].join(BETWEEN);
  return { id, person, title: ENDLESS_TITLES[person.id][reason], reward, needs };
}

/** The quests that have been read before, because the game looks them up all the time. */
const read = new Map<string, Quest>();

/** The place of a quest's title and text among those of its person. */
export const endlessReason = (id: string): number => Number(id.split(BETWEEN)[1]);

/** Reads a quest from its id, or gives nothing when it isn't one. */
export function readEndless(id: string): Quest | undefined {
  const known = read.get(id);
  if (known) return known;
  const [who, reason, reward, ...rest] = id.split(BETWEEN);
  const person = PEOPLE.find((each) => each.id === who);
  if (
    !person ||
    !ENDLESS_TITLES[person.id][Number(reason)] ||
    !REWARDS.has(reward) ||
    rest.length === 0
  )
    return undefined;
  const needs: Need[] = [];
  for (const text of rest) {
    const end = text.lastIndexOf('.');
    const need = NEEDS.get(text.slice(0, end));
    const number = Number(text.slice(end + 1));
    if (!need || !(number >= 1 && number <= MOST)) return undefined;
    needs.push(withNumber(need, number));
  }
  const quest = build(person, Number(reason), reward as QuestReward, needs);
  read.set(id, quest);
  return quest;
}

/** Things that are too much alike to ask for both, such as chopping wood and practising it. */
const likeness = (need: Need): string => {
  if (need.kind === 'give') return nameOf(need);
  return 'skill' in need ? need.skill : need.kind.replace(/s$/, '');
};

const pickOne = <T>(list: T[]): T => list[Math.floor(Math.random() * list.length)];

/**
 * Makes up a quest out of the things that this person has asked for before, or gives nothing when
 * the player can't do any of those yet.
 */
export function makeUp(person: Person, isPossible: (quest: Quest) => boolean): Quest | undefined {
  const written = person.quests.flatMap(({ needs }) => needs);
  // Research that the player may know already is no work at all.
  const wanted = written.filter(({ kind }) => kind !== 'learn');
  for (let turn = 0; turn < TRIES; turn++) {
    const reason = Math.floor(Math.random() * ENDLESS_TITLES[person.id].length);
    const { reward } = pickOne(person.quests);
    let left = wanted
      .map((need) => {
        const minutes = LEAST_MINUTES + Math.random() * (MOST_MINUTES - LEAST_MINUTES);
        return 'minutes' in need ? withNumber(need, Math.round(minutes)) : need;
      })
      .filter((need) => isPossible(build(person, reason, reward, [need])));
    const needs: Need[] = [];
    for (let count = pickOne(HOW_MANY); count > 0 && left.length > 0; count--) {
      const next = pickOne(left);
      needs.push(next);
      left = left.filter((need) => likeness(need) !== likeness(next));
    }
    if (needs.length === 0) continue;
    // Two needs can get in each other's way, such as two that take the same last research.
    const quest = build(person, reason, reward, needs);
    if (isPossible(quest)) return quest;
  }
  return undefined;
}

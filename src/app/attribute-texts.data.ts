import type { AttributeId } from './attributes.data';
import type { PictureId } from './pictures.data';

/** The words about an attribute. Only the Training area needs these, so they load with it. */
export interface AttributeText {
  picture: PictureId;
  /** What it is, in one line. */
  text: string;
  /** What it does on the Stair. */
  onStair: string;
  /** The names of what it improves elsewhere, in the same order as in attributes.data.ts. */
  gives: string[];
  /** The work that trains it. */
  regimen: string;
  regimenText: string;
}

export const ATTRIBUTE_TEXTS: Record<AttributeId, AttributeText> = {
  might: {
    picture: 'tools1',
    text: 'How strong you are. It helps with lifting, carrying and hitting things.',
    onStair: 'You hit harder, and you’re a little healthier.',
    gives: ['materials gathered', 'building output'],
    regimen: 'Carrying water',
    regimenText:
      'You carry two buckets of water up the hill for Hester’s beans, and then you go back for more.',
  },
  grit: {
    picture: 'apron1',
    text: 'How much you can take before you have to stop.',
    onStair: 'You have much more health, and more stamina.',
    gives: ['goods processed', 'essence refined'],
    regimen: 'The cold pond',
    regimenText: 'You stand in it up to your neck until your wisp starts to worry.',
  },
  wits: {
    picture: 'xp',
    text: 'How clever you are, and how quickly you think.',
    onStair: 'Your spells are stronger.',
    gives: ['skill XP', 'research costs'],
    regimen: 'Hester’s riddles',
    regimenText: 'She knows hundreds of them, and she won’t tell you when you’ve got one wrong.',
  },
  will: {
    picture: 'magic',
    text: 'How well you keep your nerve, whatever you hear in the dark.',
    onStair: 'Your stamina comes back faster, and fear takes less of it.',
    gives: ['mana from Magic upgrades'],
    regimen: 'Sitting still',
    regimenText: 'You sit on a stool and do nothing at all. It’s harder than it sounds.',
  },
  grace: {
    picture: 'boots1',
    text: 'How quick and light you are on your feet.',
    onStair: 'You can cast again sooner, you sometimes dodge a blow, and you have more stamina.',
    gives: ['task speed', 'trip speed'],
    regimen: 'Chasing the cat',
    regimenText: 'You haven’t caught it yet, and it’s enjoying itself.',
  },
};

/** What the player notices about it. */
export const LUCK_SIGNS: { from: number; text: string }[] = [
  { from: 0, text: 'Your toast lands butter side down about as often as anybody’s.' },
  { from: 0.05, text: 'You found a coin in the road, and another one the next day.' },
  { from: 0.15, text: 'It never starts to rain until you’re indoors.' },
  { from: 0.3, text: 'Cats follow you home.' },
  { from: 0.5, text: 'People ask you to blow on their dice.' },
  { from: 0.7, text: 'You dropped a cup down the stairs, and it didn’t even chip.' },
];

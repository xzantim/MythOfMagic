import type { Person } from './quests.data';

/**
 * Titles for the quests that the game makes up, by the id of the person. A quest's id holds the
 * place of its title, and so does its text in endless-texts.data.ts, so new ones go at the end.
 */
export const ENDLESS_TITLES: Record<Person['id'], string[]> = {
  geese: ['Mud season', 'A gosling underfoot', 'The gander’s birthday', 'Goose in the chimney'],
  fence: ['Goat trouble', 'Early lambs', 'Snow on the top field', 'Market day at Upper Senn'],
  lamps: ['A new round', 'Moths', 'The inspector', 'Short days'],
  shelves: ['Spring cleaning', 'A visitor from the museum', 'Two of the same', 'A cracked lid'],
  tools: ['A windy week', 'A bad knee', 'The school roof', 'Swallows'],
  well: ['Wash day', 'Frozen solid', 'A bigger bucket', 'The sisters fall out'],
  cough: [
    'A full waiting room',
    'Sprained ankles',
    'The horse’s day off',
    'Stocktake at the surgery',
  ],
  wheel: ['Flour everywhere', 'The first big order', 'The river’s low', 'Mice'],
  wedding: [
    'Visiting my new family',
    'Decorating',
    'Something for the anniversary',
    'Learning to cook',
  ],
  kiln: ['Firing day', 'An order for plates', 'Clay in everything', 'The burst pipe'],
  kettle: ['A house full of guests', 'A bent axle', 'An apprentice', 'A lost hammer'],
  signpost: ['A full house', 'The quiz', 'The cook’s left', 'A new sign'],
  harvest: ['The village fête', 'A visit from the cows', 'Morning exercises', 'The bridge is down'],
  clock: ['A day behind', 'The cuckoo', 'Spectacles', 'The clock at Upper Senn'],
  loom: ['A tangle', 'The big order', 'A pattern I can’t see', 'Dyeing day'],
  pedlar: ['Too much stock', 'Just passing through', 'A swap', 'The donkey’s idea'],
  moon: ['A busy month', 'Twins again', 'Teaching a class', 'The long walk'],
  market: [
    'The night market opens',
    'A customer who can’t choose',
    'The yearly sale',
    'Something got out',
  ],
  cistern: ['A very long form', 'A leak', 'The annual report', 'Staff outing'],
  stars: ['My homework', 'The tallest tree', 'My club', 'Rain at the weekend'],
  post: ['A letter with no address', 'New boots', 'Letters for the dance', 'The dog at number six'],
  books: ['Silence week', 'A borrowed ladder', 'Someone’s drawn in it', 'The reading group'],
};

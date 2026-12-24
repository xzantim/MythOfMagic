import { ARTEFACT_NOTES, OTHER_NOTES } from './examine-finds.data';
import { METAL_NOTES } from './examine-metals.data';
import { TierNotes } from './examine-notes';
import { PLANT_NOTES } from './examine-plants.data';
import { WOOD_NOTES } from './examine-wood.data';
import { FAMILIES } from './game.data';

const NOTES = { plants: PLANT_NOTES, wood: WOOD_NOTES, metals: METAL_NOTES };
const KINDS: (keyof TierNotes)[] = ['raw', 'second', 'processed', 'essence', 'potion', 'rune'];

/**
 * What the player sees when they examine something, by the id of the resource or the artefact. Only
 * the text of the examine card imports this file. That one waits in a @defer block, so the browser
 * doesn't download all of these words before the player asks for the first of them.
 */
export const EXAMINE_NOTES: Record<string, string> = {
  ...OTHER_NOTES,
  ...ARTEFACT_NOTES,
  // Each family says how its ids begin: 'plant', 'cloth' and so on. The tier comes after that.
  ...Object.fromEntries(
    FAMILIES.flatMap((family) =>
      NOTES[family.id].flatMap((notes, index) =>
        KINDS.map((kind) => [`${family[kind]}${index + 1}`, notes[kind]]),
      ),
    ),
  ),
};

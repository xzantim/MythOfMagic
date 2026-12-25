import { FAMILIES, FamilyId, RESOURCES, ResourceId } from './game.data';
import type { TierNotes } from './examine-notes';

/** What the player can do with each kind of thing, in plain words, for the examine card. */
const USES: Record<FamilyId, TierNotes> = {
  plants: {
    raw: 'Consume them for mana, weave them into cloth, refine them into essence or brew them into tonics. Some research needs them too.',
    second:
      'You need them for tonics and plant runes, to improve hoods, masks, robes, aprons and mantles, and for some research.',
    processed:
      'You need cloth to make robes, hoods, boots and other clothes, to build towers, to make your herb loft bigger and for some research.',
    essence: 'Channel it for mana, spend it on enchantments and research, or carve it into runes.',
    potion:
      'Drink it to gain more skill XP, or to gather more materials, for a while. Use it under Potions on the Magic tab. You can also give it to a familiar to make a trip shorter. Some research needs it too.',
    rune: 'Combine plant, wood and metal runes to write words on your items, which give them more bonuses. Put them in a row to cast spells on the Magic tab. You also need them to make talismans.',
  },
  wood: {
    raw: 'Saw them into planks, refine them into essence or press them into oil. Some research needs them too.',
    second:
      'You need them for oils and wood runes, to improve staffs, sandals, talismans, bands and crooks, and for some research.',
    processed:
      'You need planks for every building, for staffs, tools, sandals, talismans, bands and crooks, to make your timber yard bigger and for some research.',
    essence:
      'Spend it on enchantments and research, carve it into runes, or use it to ward your stores.',
    potion:
      'Put it on your tools to work faster, or in your lamps for more mana, for a while. Use it under Potions on the Magic tab. It can light a dig for you too, and you need it to make masks.',
    rune: 'Combine plant, wood and metal runes to write words on your items, which give them more bonuses. Put them in a row to cast spells on the Magic tab. Some research needs them too.',
  },
  metals: {
    raw: 'Smelt it into bars, refine it into essence or distil it into tinctures. Some research needs it too.',
    second:
      'You need it for tinctures and metal runes, to improve tools, circlets, boots, amulets and rings, and for some research.',
    processed:
      'You need bars for camps, mines and towers, for staffs, tools, jewellery, boots and greaves, to make your ore vault bigger and for some research.',
    essence: 'Spend it on enchantments and research, or carve it into runes.',
    potion:
      'Put it on the workbench to make more of everything, or on the walls to make your buildings produce more, for a while. Use it under Potions on the Magic tab. Some research needs it too.',
    rune: 'Combine plant, wood and metal runes to write words on your items, which give them more bonuses. Put them in a row to cast spells on the Magic tab. Some research needs them too.',
  },
};

const OTHER_USES: Partial<Record<ResourceId, string>> = {
  mana: 'Almost everything you buy, build, craft or research costs mana. It comes from plants, essence, Magic upgrades and towers.',
  shards:
    'You need them for ancient equipment and devices, which you learn to make from blueprints, and to push an enchantment past its limit. You find them by digging.',
  feyDew:
    'You need it for circlets and for enchantments that use plant essence, and to make your curio cabinet bigger. You sometimes find it while foraging or refining plants.',
  amber:
    'You need it for signets and for enchantments that use wood essence, and to make your curio cabinet bigger. You sometimes find it while chopping or refining wood.',
  roughGems:
    'You need them for amulets and for enchantments that use metal essence, and to make your curio cabinet bigger. You sometimes find them while mining or refining metal.',
};

const KINDS: (keyof TierNotes)[] = ['raw', 'second', 'processed', 'essence', 'potion', 'rune'];

/** What a resource is for, or null for something that isn't a resource, such as an artefact. */
export function useOf(id: string): string | null {
  const resource = RESOURCES.find((each) => each.id === id);
  if (!resource) return null;
  const family = FAMILIES.find((each) => each.id === resource.group);
  // An id is the word for its kind and then the tier: 'cloth3' is the 'processed' of the plants.
  const kind = family && KINDS.find((each) => id === `${family[each]}${resource.tier}`);
  return family && kind ? USES[family.id][kind] : (OTHER_USES[resource.id] ?? null);
}

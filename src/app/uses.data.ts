import { FAMILIES, FamilyId, RESOURCES, ResourceId } from './game.data';
import type { TierNotes } from './examine-notes';

/** What the player can do with each kind of thing, in plain words, for the examine card. */
const USES: Record<FamilyId, TierNotes> = {
  plants: {
    raw: 'Consume them for mana, weave them into cloth, refine them into essence or brew them into tonics. Some research needs them too, and so do newer gardens and towers. When the store is full, what your gardens grow goes to the apothecary.',
    second:
      'You need them for tonics and plant runes, to improve hoods, robes, capes and other clothes, and for some research.',
    processed:
      'You need cloth to make robes, hoods, boots, packs and other clothes, to build towers, to make your herb loft bigger and for some research.',
    essence: 'Channel it for mana, spend it on enchantments and research, or carve it into runes.',
    potion:
      'Drink it for its bonuses, which last a while. Each tonic helps with different things. Use it under Potions on the Magic tab. You can concentrate it on the Crafting tab to make it stronger, or give it to a familiar to make a trip shorter. Some research needs it too.',
    rune: 'Combine plant, wood and metal runes to write words on your items, which give them more bonuses. Put them in a row to cast spells on the Magic tab. You also need them to make talismans.',
  },
  wood: {
    raw: 'Saw them into planks, refine them into essence or press them into oil. Some research needs them too, and so do newer camps and towers. When the store is full, what your camps chop goes into the log road.',
    second:
      'You need it for oils and wood runes, to improve staffs, sandals, shoes, packs, talismans, bands and crooks, and for some research.',
    processed:
      'You need planks for every building, for staffs, tools, sandals, shoes, packs, talismans, bands and crooks, to make your timber yard bigger and for some research.',
    essence:
      'Spend it on enchantments and research, carve it into runes, or use it to ward your stores.',
    potion:
      'Put it on your tools or in your lamps for its bonuses, which last a while. Each oil helps with different things. Use it under Potions on the Magic tab. You can concentrate it on the Crafting tab to make it stronger. It can light a dig for you too, and you need it to make masks and lanterns.',
    rune: 'Combine plant, wood and metal runes to write words on your items, which give them more bonuses. Put them in a row to cast spells on the Magic tab. Some research needs them too.',
  },
  metals: {
    raw: 'Smelt it into bars, refine it into essence or distil it into tinctures. Some research needs it too, and so do newer mines and towers. When the store is full, what your mines dig up goes into the mana channels.',
    second:
      'You need it for tinctures and metal runes, to improve tools, lanterns, spectacles, bells, boots, greaves and jewellery, and for some research.',
    processed:
      'You need bars for camps, mines and towers, for staffs, tools, lanterns, spectacles, bells, jewellery, boots and greaves, to make your ore vault bigger and for some research.',
    essence: 'Spend it on enchantments and research, or carve it into runes.',
    potion:
      'Brush it on the workbench or the walls for its bonuses, which last a while. Each tincture helps with different things. Use it under Potions on the Magic tab. You can concentrate it on the Crafting tab to make it stronger. Some research needs it too.',
    rune: 'Combine plant, wood and metal runes to write words on your items, which give them more bonuses. Put them in a row to cast spells on the Magic tab. Some research needs them too.',
  },
};

const OTHER_USES: Partial<Record<ResourceId, string>> = {
  mana: 'Almost everything you buy, build, craft or research costs mana. It comes from plants, essence, Magic upgrades and towers.',
  shards:
    'You need them for ancient equipment and devices, which you learn to make from blueprints, and to push an enchantment past its limit. You find them by digging.',
  feyDew:
    'You need it for circlets, cloaks and for enchantments that use plant essence, and to make your curio cabinet bigger. You sometimes find it while foraging or refining plants.',
  amber:
    'You need it for signets and for enchantments that use wood essence, and to make your curio cabinet bigger. You sometimes find it while chopping or refining wood.',
  roughGems:
    'You need them for amulets, spectacles and for enchantments that use metal essence, and to make your curio cabinet bigger. You sometimes find them while mining or refining metal.',
};

/** What a quest or a trip can bring that isn't a resource, and how a text about it can call it. */
export const REWARDS = [
  {
    id: 'leads',
    name: 'Lead',
    names: ['leads', 'lead'],
    use: 'It’s a clue to a better place to dig. When you dig with one, there’s more in the ground, and you get twice the XP and twice the luck. You also need leads to find hidden ruins. Use them under Dig on the Explore tab.',
  },
  {
    id: 'candles',
    name: 'Candle',
    names: ['candles', 'candle'],
    use: 'You burn one to perform a ritual, which gives you a strong bonus for a few minutes. One candle can also start a festival, once you’ve rewritten the myth.',
  },
  {
    id: 'footnotes',
    name: 'Footnote',
    names: ['footnotes', 'footnote'],
    use: 'Spend footnotes on studies. You keep their bonuses when you rewrite. You find Studies on the Story tab.',
  },
  {
    id: 'page',
    name: 'Blueprint page',
    names: ['blueprint pages', 'blueprint page'],
    use: 'Collect every page from a ruin to complete its blueprint. Then you can make what it shows with ancient shards. See Blueprints under Dig on the Explore tab.',
  },
];

const KINDS: (keyof TierNotes)[] = ['raw', 'second', 'processed', 'essence', 'potion', 'rune'];

/** What a resource or a reward is for, or null for something else, such as an artefact. */
export function useOf(id: string): string | null {
  const resource = RESOURCES.find((each) => each.id === id);
  if (!resource) return REWARDS.find((each) => each.id === id)?.use ?? null;
  const family = FAMILIES.find((each) => each.id === resource.group);
  // An id is the word for its kind and then the tier: 'cloth3' is the 'processed' of the plants.
  const kind = family && KINDS.find((each) => id === `${family[each]}${resource.tier}`);
  return family && kind ? USES[family.id][kind] : (OTHER_USES[resource.id] ?? null);
}

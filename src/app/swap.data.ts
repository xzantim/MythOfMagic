import {
  FAMILIES,
  ResourceId,
  TIERS,
  essenceId,
  potionId,
  processedId,
  rawId,
  runeId,
  secondId,
} from './game.data';

/** The perk A fair swap: how long until the player can swap again. */
export const SWAP_SECONDS = 60 * 60;
/** How full a store must be. A cart leaves this much, so the two don't get in each other's way. */
export const SWAP_FULL = 0.75;
/** The most of what's in the store that goes. */
export const SWAP_SHARE = 0.5;
/** How many go for one of the other. */
export const SWAP_PRICE = 3;

/** What is worth about as much: whatever you gather, and then each thing that you make. */
const KINDS = [[rawId, secondId], [processedId], [essenceId], [potionId], [runeId]];

const SWAPS = new Map<ResourceId, ResourceId[]>(
  TIERS.flatMap((tier) =>
    KINDS.flatMap((kind) => {
      const ids = FAMILIES.flatMap((family) => kind.map((idOf): ResourceId => idOf(family, tier)));
      return ids.map((id): [ResourceId, ResourceId[]] => [id, ids.filter((each) => each !== id)]);
    }),
  ),
);

/** What something can be swapped for: the same kind and tier. Nothing for mana and rare things. */
export const swapsFor = (id: ResourceId): ResourceId[] => SWAPS.get(id) ?? [];

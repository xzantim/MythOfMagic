/** Being gone for less than this, such as to answer a message, does not count as being away. */
export const AWAY_SECONDS = 5 * 60;
/** How fast buildings, Magic and tasks work while the game is closed, next to 1 while it's open. */
export const AWAY_SPEED = 0.5;
/**
 * The hours with the game closed go by in steps of this many seconds, so that what the buildings make
 * doesn't fill a store before a task has had its turn, and the carts can come and go.
 */
export const AWAY_STEP = 10 * 60;
/** After this long without the player, they stop. Trips, the garden, leads and the like go on. */
export const MOST_AWAY_SECONDS = 12 * 3_600;

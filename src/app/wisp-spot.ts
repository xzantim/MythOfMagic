/** A place on the screen, in pixels from the top left. */
export interface Spot {
  x: number;
  y: number;
}

export type Box = Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>;

/** How wide and high a wisp is. */
export const WISP_SIZE = 56;
/** How far it stays from the edges of the screen. */
const EDGE = 12;
/** How far it drifts to the left and up. See the drift animation in wandering-wisp.ts. */
const DRIFT_LEFT = 10;
const DRIFT_UP = 24;
/** How many places to try before it settles for something worse. */
const TRIES = 80;

/** Whether a wisp in this place stays clear of all the boxes, also while it drifts. */
export function isClear({ x, y }: Spot, boxes: Box[]): boolean {
  return boxes.every(
    (box) =>
      x + WISP_SIZE <= box.left ||
      x - DRIFT_LEFT >= box.right ||
      y + WISP_SIZE <= box.top ||
      y - DRIFT_UP >= box.bottom,
  );
}

/** Whether all of the wisp is on the screen. */
export const isOnScreen = ({ x, y }: Spot, width: number, height: number): boolean =>
  x >= 0 && y >= 0 && x + WISP_SIZE <= width && y + WISP_SIZE <= height;

/**
 * Picks a random place for a wisp. `avoid` lists groups of boxes, the most important first. If no
 * place is clear of all the groups, it gives up the last group, and so on.
 */
export function findSpot(
  width: number,
  height: number,
  avoid: Box[][],
  random: () => number = Math.random,
): Spot {
  const spots = Array.from({ length: TRIES }, () => ({
    x: EDGE + DRIFT_LEFT + random() * (width - WISP_SIZE - 2 * EDGE - DRIFT_LEFT),
    y: EDGE + DRIFT_UP + random() * (height - WISP_SIZE - 2 * EDGE - DRIFT_UP),
  }));
  for (let groups = avoid.length; groups > 0; groups--) {
    const boxes = avoid.slice(0, groups).flat();
    const spot = spots.find((each) => isClear(each, boxes));
    if (spot) return spot;
  }
  return spots[0];
}

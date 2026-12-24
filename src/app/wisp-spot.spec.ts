import { Box, WISP_SIZE, findSpot, isClear, isOnScreen } from './wisp-spot';

describe('The place of a wandering wisp', () => {
  // A phone, with bars at the top and the bottom.
  const [width, height] = [390, 844];
  const bars: Box[] = [
    { left: 0, top: 0, right: width, bottom: 220 },
    { left: 0, top: 750, right: width, bottom: height },
  ];
  const button: Box = { left: 0, top: 300, right: width, bottom: 400 };

  it('should be random, on the screen and clear of the buttons', () => {
    const spots = Array.from({ length: 200 }, () => findSpot(width, height, [bars, [button]]));
    for (const spot of spots) {
      expect(isOnScreen(spot, width, height)).toBe(true);
      expect(isClear(spot, [...bars, button])).toBe(true);
    }
    expect(new Set(spots.map(({ x }) => Math.round(x / WISP_SIZE))).size).toBeGreaterThan(3);
    expect(new Set(spots.map(({ y }) => Math.round(y / WISP_SIZE))).size).toBeGreaterThan(3);
  });

  it('should cover a card rather than a bar when there is no room', () => {
    const everywhere: Box = { left: 0, top: 0, right: width, bottom: height };
    const spot = findSpot(width, height, [bars, [everywhere]]);
    expect(isClear(spot, bars)).toBe(true);
  });
});

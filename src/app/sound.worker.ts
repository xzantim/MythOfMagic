import { Order, fill } from './sound-maker';

/** Runs beside the page. See sound-workshop.ts, which sends the orders. */
addEventListener('message', ({ data }: MessageEvent<{ id: number; order: Order }>) => {
  const sides = fill(data.order);
  // Hands the numbers over without copying them.
  postMessage({ id: data.id, sides }, { transfer: sides.map(({ buffer }) => buffer) });
});

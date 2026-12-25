import { Order, fill } from './sound-maker';

/**
 * Has the sounds worked out by a worker: a script that the browser runs beside the page. So the game
 * never stops for it, not even on a slow phone.
 */
export class SoundWorkshop {
  private worker: Worker | null = null;
  private readonly orders = new Map<
    number,
    { order: Order; done: (sides: Float32Array[]) => void }
  >();
  private last = 0;

  constructor() {
    // The tests run without a real browser, which has no workers.
    if (typeof Worker === 'undefined') return;
    this.worker = new Worker(new URL('./sound.worker', import.meta.url), { type: 'module' });
    this.worker.onmessage = ({ data }: MessageEvent<{ id: number; sides: Float32Array[] }>) => {
      this.orders.get(data.id)?.done(data.sides);
      this.orders.delete(data.id);
    };
    // If the browser can't start it, the page does the work itself.
    this.worker.onerror = () => {
      this.close();
      for (const { order, done } of this.orders.values()) done(fill(order));
      this.orders.clear();
    };
  }

  /** Works out one sound. It has one side, or two if it's different for each ear. */
  make(order: Order): Promise<Float32Array[]> {
    const { worker } = this;
    if (!worker) return Promise.resolve(fill(order));
    return new Promise((done) => {
      const id = ++this.last;
      this.orders.set(id, { order, done });
      worker.postMessage({ id, order });
    });
  }

  close(): void {
    this.worker?.terminate();
    this.worker = null;
  }
}

import { Layer, Loop, MATERIALS } from './sounds.data';

/**
 * Works out sounds, one number for each moment. Nothing here needs a browser, so the tests can
 * measure how loud a sound is and whether it clicks.
 */

/** How many numbers there are for each second of a sound. */
export const RATE = 32_000;
/** Quieter than this, compared with the loudest part, nobody hears it. */
const SILENCE = 0.0005;
/** Every sound ends with a fade this long, because one that stops all at once clicks. */
const FADE = 0.02;

/** A sound that is different for each ear. */
type Sides = [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];

/** Something that gives a different number from 0 to 1 each time. */
export type Random = () => number;

/** Random numbers that are the same every time for the same seed. */
export function randomFrom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
  };
}

/** A value on the way from one number to another. Pitches have to change in proportion. */
const between = (from: number, to: number, share: number) => from * (to / from) ** share;

/** How far a sound has faded in, without a corner at the start or the end. */
const fadeIn = (time: number, rise: number) =>
  time >= rise ? 1 : 0.5 - 0.5 * Math.cos((Math.PI * time) / rise);

/**
 * Adds one tone that rings and dies away. `lasts` is when nearly all of it has gone. This is the
 * sound of anything that you can strike or pluck: such a thing rings with many of these at once.
 */
function addRinging(
  samples: Float32Array,
  start: number,
  pitch: number,
  loud: number,
  lasts: number,
): void {
  if (pitch >= RATE * 0.45) return;
  const angle = (2 * Math.PI * pitch) / RATE;
  const keep = 0.001 ** (1 / (lasts * RATE));
  // Each value follows from the two before it, which is much faster than working out a sine.
  const next = 2 * keep * Math.cos(angle);
  const last = keep * keep;
  let before = 0;
  let value = loud * keep * Math.sin(angle);
  const end = Math.min(samples.length, start + Math.ceil(lasts * RATE));
  for (let index = start + 1; index < end; index++) {
    samples[index] += value;
    const following = next * value - last * before;
    before = value;
    value = following;
  }
}

/** Adds one layer of a sound. */
function addLayer(samples: Float32Array, layer: Layer, random: Random): void {
  const { at = 0, loud } = layer;
  const start = Math.round(at * RATE);
  const length = Math.min(samples.length - start, Math.ceil(layer.lasts * RATE));

  switch (layer.kind) {
    case 'struck': {
      const { of, pitch, lasts, soft = 0.0015 } = layer;
      const { tones, knock } = MATERIALS[of];
      const own = new Float32Array(length);
      for (const { ratio, share, dies, beat = 0 } of tones) {
        // Two tones that are nearly the same drift in and out of step, as they do in a real bell.
        addRinging(own, 0, pitch * ratio - beat / 2, loud * share, lasts * dies);
        if (beat) addRinging(own, 0, pitch * ratio + beat / 2, loud * share * 0.7, lasts * dies);
      }
      // The touch of the finger or the hammer.
      let dull = 0;
      for (let index = 0; index < Math.min(length, 0.03 * RATE); index++) {
        dull += 0.35 * (random() * 2 - 1 - dull);
        own[index] += dull * loud * knock * Math.exp(-index / (0.005 * RATE));
      }
      for (let index = 0; index < length; index++) {
        samples[start + index] += own[index] * fadeIn(index / RATE, soft);
      }
      return;
    }
    case 'air': {
      const { from, to = from, narrow = 0.7, rise = 0.01, lasts, only = 'middle' } = layer;
      let low = 0;
      let middle = 0;
      for (let index = 0; index < length; index++) {
        const time = index / RATE;
        // A filter that lets through what is near one pitch, or only what is above or below it.
        const turn = Math.tan((Math.PI * between(from, to, time / lasts)) / RATE);
        const input = random() * 2 - 1;
        const high =
          (input - low - (turn + 1 / narrow) * middle) / (1 + turn * (turn + 1 / narrow));
        const newMiddle = turn * high + middle;
        middle = turn * high + newMiddle;
        const newLow = turn * newMiddle + low;
        low = turn * newMiddle + newLow;
        const heard = only === 'middle' ? newMiddle / narrow : only === 'low' ? newLow : high;
        const fall =
          time < rise ? 1 : 0.5 + 0.5 * Math.cos((Math.PI * (time - rise)) / (lasts - rise));
        samples[start + index] += heard * loud * fadeIn(time, rise) * fall ** 1.5;
      }
      return;
    }
    case 'grains': {
      const { count, low, high, each, lasts, early = 1, bubble = false } = layer;
      for (let grain = 0; grain < count; grain++) {
        // Most of them come early on if `early` is above 1, like earth that settles.
        const time = random() ** early * (lasts - each);
        const pitch = between(low, high, random());
        const settling = early > 1 ? 1 - (0.8 * time) / lasts : 1;
        const own = loud * (0.15 + 0.85 * random() ** 3) * settling;
        const first = start + Math.round(time * RATE);
        if (bubble) addSlide(samples, first, pitch, pitch * 1.35, each * (0.5 + random()), own);
        else addRinging(samples, first, pitch, own, each * (0.4 + random()));
      }
      return;
    }
    case 'slide': {
      const { from, to = from, lasts, rise, wobble } = layer;
      addSlide(samples, start, from, to, lasts, loud, rise, wobble);
      return;
    }
    case 'thump': {
      const { from, to, lasts } = layer;
      let turn = 0;
      for (let index = 0; index < length; index++) {
        const time = index / RATE;
        turn += (2 * Math.PI * (to + (from - to) * Math.exp((-7 * time) / lasts))) / RATE;
        const body = Math.sin(turn) * Math.exp((-5 * time) / lasts) * fadeIn(time, 0.002);
        // Pressed flat at the top, a low tone gets higher ones that a phone can play as well.
        samples[start + index] += (loud * Math.tanh(2.5 * body)) / Math.tanh(2.5);
      }
      return;
    }
    case 'swell': {
      const { pitch, rise, lasts, bright = 0.5 } = layer;
      const own = new Float32Array(length);
      // Several voices that are never quite in tune, each with a few higher tones.
      for (const drift of [-0.0035, -0.0012, 0.0011, 0.0037]) {
        for (let tone = 1; bright ** (tone - 1) > 0.05; tone++) {
          const angle = (2 * Math.PI * pitch * tone * (1 + drift)) / RATE;
          const share = (loud * bright ** (tone - 1)) / tone ** 0.5 / 4;
          const begin = random() * 2 * Math.PI;
          const next = 2 * Math.cos(angle);
          let before = share * Math.sin(begin - angle);
          let value = share * Math.sin(begin);
          for (let index = 0; index < length; index++) {
            own[index] += value;
            const following = next * value - before;
            before = value;
            value = following;
          }
        }
      }
      for (let index = 0; index < length; index++) {
        const time = index / RATE;
        const fall =
          time < rise ? 1 : 0.5 + 0.5 * Math.cos((Math.PI * (time - rise)) / (lasts - rise));
        samples[start + index] += own[index] * fadeIn(time, rise) * fall;
      }
      return;
    }
  }
}

/** Adds a tone that slides from one pitch to another, such as a whistle, a bubble or a bird. */
function addSlide(
  samples: Float32Array,
  start: number,
  from: number,
  to: number,
  lasts: number,
  loud: number,
  rise = lasts * 0.2,
  wobble?: { often: number; deep: number },
): void {
  const length = Math.min(samples.length - start, Math.ceil(lasts * RATE));
  let turn = 0;
  let step = (2 * Math.PI * from) / RATE;
  // Going up by the same share each time is much faster than working out where the pitch is now.
  const climb = (to / from) ** (1 / (lasts * RATE));
  for (let index = 0; index < length; index++) {
    const time = index / RATE;
    const sway = wobble ? 1 + wobble.deep * Math.sin(2 * Math.PI * wobble.often * time) : 1;
    turn += step * sway;
    step *= climb;
    const fall = time < rise ? 1 : 0.5 + 0.5 * Math.cos((Math.PI * (time - rise)) / (lasts - rise));
    // A little of the tone above it makes it less like a machine.
    const heard = Math.sin(turn) + 0.12 * Math.sin(2 * turn);
    samples[start + index] += loud * heard * fadeIn(time, rise) * fall;
  }
}

/** How long all layers take together, in seconds. */
export const lengthOf = (layers: Layer[]) =>
  Math.max(...layers.map(({ at = 0, lasts }) => at + lasts)) + FADE;

/** Works out a sound. What comes out is as loud as `loudness` says, whatever it is made of. */
export function makeSound(
  layers: Layer[],
  loudness: number,
  random: Random,
): Float32Array<ArrayBuffer> {
  const samples = new Float32Array(Math.ceil(lengthOf(layers) * RATE));
  for (const layer of layers) addLayer(samples, layer, random);
  const end = lastHeard(samples);
  const sound = samples.slice(0, end);
  const fade = Math.min(end, FADE * RATE);
  for (let index = 0; index < fade; index++) sound[end - 1 - index] *= index / fade;
  return setLoudness(sound, loudness);
}

/** Where the sound is over, so that the silence after it doesn't take up memory. */
function lastHeard(samples: Float32Array): number {
  let most = 0;
  for (const sample of samples) most = Math.max(most, Math.abs(sample));
  let end = samples.length;
  while (end > 1 && Math.abs(samples[end - 1]) < most * SILENCE) end--;
  return end;
}

/**
 * How loud the loudest tenth of a second is, from 0 to 1. Low tones count for less, because ears
 * and small speakers hardly notice them.
 */
export function loudnessOf(samples: Float32Array): number {
  const part = Math.round(0.1 * RATE);
  const pass = Math.exp((-2 * Math.PI * 250) / RATE);
  let last = 0;
  let heard = 0;
  let sum = 0;
  let most = 0;
  samples.forEach((sample, index) => {
    heard = pass * (heard + sample - last);
    last = sample;
    sum += heard * heard;
    if ((index + 1) % part === 0 || index === samples.length - 1) {
      most = Math.max(most, sum);
      sum = 0;
    }
  });
  return Math.sqrt(most / part);
}

/** Changes how loud a sound is, but never so much that its highest point would be cut off. */
export function setLoudness(samples: Float32Array, loudness: number): Float32Array<ArrayBuffer> {
  let highest = 1e-9;
  for (const sample of samples) highest = Math.max(highest, Math.abs(sample));
  const factor = Math.min(loudness / Math.max(1e-9, loudnessOf(samples)), 0.95 / highest);
  return samples.map((sample) => sample * factor);
}

/**
 * Many small sounds, scattered over a few seconds and over both ears: rain, a brook, a fire. What
 * runs over the end goes on at the start, so it can be repeated without a seam.
 */
export function makeLoop({ seconds, layers, loud }: Loop, random: Random): Sides {
  const length = Math.round(seconds * RATE);
  const [left, right] = [0, 1].map(() => {
    const longer = new Float32Array(Math.ceil((seconds + 1) * RATE));
    for (const layer of layers) addLayer(longer, { ...layer, lasts: seconds }, random);
    const ear = longer.slice(0, length);
    longer.subarray(length).forEach((sample, index) => (ear[index] += sample));
    return ear;
  });
  const factor = loud / Math.max(1e-9, loudnessOf(left));
  // Each ear hears a little of the other one too, as it would outside.
  const wide = (own: number, other: number) =>
    Math.max(-0.95, Math.min(0.95, factor * (0.85 * own + 0.4 * other)));
  return [
    left.map((sample, index) => wide(sample, right[index])),
    right.map((sample, index) => wide(sample, left[index])),
  ];
}

/** A few seconds of plain hiss, different for each ear. Wind and rain are cut out of it. */
export function makeHiss(seconds: number, random: Random): Sides {
  const make = () => new Float32Array(seconds * RATE).map(() => random() * 2 - 1);
  return [make(), make()];
}

/** How many values makeGusts() gives for each second. It's the least that browsers allow. */
export const GUST_RATE = 8_000;

/** The coming and going of the wind: a line between -1 and 1 that wanders and never jumps. */
export function makeGusts(seconds: number, random: Random): Float32Array<ArrayBuffer> {
  const points = Array.from({ length: seconds }, () => random() * 2 - 1);
  return new Float32Array(seconds * GUST_RATE).map((_, index) => {
    const place = index / GUST_RATE;
    const share = place % 1;
    const at = (step: number) => points[(Math.floor(place) + step) % seconds];
    return at(0) + (at(1) - at(0)) * (0.5 - 0.5 * Math.cos(Math.PI * share));
  });
}

/**
 * What a hall does to a short clap: a few early echoes, then many that get weaker and duller. The
 * browser puts this over every sound, so that they all seem to be in the same place.
 */
export function makeEcho(rate: number, seconds: number, random: Random): Sides {
  const make = () => {
    const samples = new Float32Array(Math.ceil(rate * seconds));
    let dull = 0;
    for (let index = 0; index < samples.length; index++) {
      const share = index / samples.length;
      // The walls swallow high tones first.
      dull += (0.75 * (1 - share) ** 2 + 0.06) * (random() * 2 - 1 - dull);
      const start = fadeIn(index / rate - 0.012, 0.03);
      samples[index] = index / rate < 0.012 ? 0 : dull * start * 0.001 ** share;
    }
    for (let echo = 0; echo < 7; echo++) {
      const place = Math.floor((0.011 + 0.065 * random()) * rate);
      samples[place] += (random() < 0.5 ? -1 : 1) * 0.5 * (1 - echo / 9);
    }
    return samples;
  };
  return [make(), make()];
}

/** The voices that hold a note: how loud they are at each pitch, and how far apart they sing. */
const HELD = {
  strings: {
    shape: (tone: number, pitch: number) => 1 / tone ** 1.15 / (1 + (pitch / 1500) ** 2),
    spread: 0.006,
  },
  // The hills in this line are what makes an "oh".
  choir: {
    shape: (tone: number, pitch: number) => {
      const hill = (middle: number, wide: number) => Math.exp(-(((pitch - middle) / wide) ** 2));
      return (hill(420, 230) + 0.5 * hill(830, 180) + 0.07 * hill(2600, 500) + 0.02) / tone ** 0.35;
    },
    spread: 0.0075,
  },
  deep: {
    shape: (tone: number, pitch: number) => 1 / tone ** 1.3 / (1 + (pitch / 600) ** 2),
    spread: 0.004,
  },
};
export type HeldVoice = keyof typeof HELD;

/** Something for the workshop to work out. */
export type Order =
  | { what: 'sound'; layers: Layer[]; loud: number }
  | { what: 'loop'; loop: Loop }
  | { what: 'held'; voice: HeldVoice; pitch: number; loud: number }
  | { what: 'echo'; rate: number; seconds: number }
  | { what: 'hiss' | 'gusts'; seconds: number };

/** Works out what an order asks for: one side, or two if it's different for each ear. */
export function fill(order: Order, random: Random = Math.random): Float32Array<ArrayBuffer>[] {
  switch (order.what) {
    case 'sound':
      return [makeSound(order.layers, order.loud, random)];
    case 'loop':
      return makeLoop(order.loop, random);
    case 'held':
      return makeHeld(order.pitch, order.voice, order.loud, random);
    case 'echo':
      return makeEcho(order.rate, order.seconds, random);
    case 'hiss':
      return makeHiss(order.seconds, random);
    case 'gusts':
      return [makeGusts(order.seconds, random)];
  }
}

/** How many numbers a held note has for each second, and in all. It has few high tones. */
export const HELD_RATE = 16_000;
const HELD_LENGTH = 2 ** 16;

/**
 * A note that many voices hold together, to repeat for as long as it is needed. Every tone is
 * spread out a little, which is what makes a choir sound wide.
 *
 * It starts from the list of all pitches and how loud they are, and works out the sound from that.
 * This method is called PADsynth, by Paul Nasca.
 */
export function makeHeld(pitch: number, voice: HeldVoice, loud: number, random: Random): Sides {
  const { shape, spread } = HELD[voice];
  const real = new Float64Array(HELD_LENGTH);
  const other = new Float64Array(HELD_LENGTH);
  const step = HELD_RATE / HELD_LENGTH;
  for (let tone = 1; pitch * tone < HELD_RATE * 0.42; tone++) {
    const middle = pitch * tone;
    const share = shape(tone, middle);
    const wide = Math.max(step, middle * spread);
    for (
      let place = Math.ceil((middle - 3 * wide) / step);
      place * step < middle + 3 * wide;
      place++
    ) {
      if (place < 1) continue;
      const near = Math.exp(-(((place * step - middle) / wide) ** 2)) / Math.sqrt(wide);
      const angle = random() * 2 * Math.PI;
      real[place] += share * near * Math.cos(angle);
      other[place] += share * near * Math.sin(angle);
    }
  }
  fromPitches(real, other);
  // The two halves of the result sound the same but never move together: one for each ear.
  return [setLoudness(Float32Array.from(real), loud), setLoudness(Float32Array.from(other), loud)];
}

/** Turns a list of pitches into the sound that they make together. A fast Fourier transform. */
function fromPitches(real: Float64Array, other: Float64Array): void {
  const { length } = real;
  for (let index = 1, mirror = 0; index < length; index++) {
    let bit = length >> 1;
    for (; mirror & bit; bit >>= 1) mirror ^= bit;
    mirror ^= bit;
    if (index < mirror) {
      [real[index], real[mirror]] = [real[mirror], real[index]];
      [other[index], other[mirror]] = [other[mirror], other[index]];
    }
  }
  for (let size = 2; size <= length; size *= 2) {
    const half = size / 2;
    const turns = Array.from({ length: half }, (_, index) => (2 * Math.PI * index) / size);
    const cos = turns.map(Math.cos);
    const sin = turns.map(Math.sin);
    for (let start = 0; start < length; start += size) {
      for (let index = 0; index < half; index++) {
        const a = start + index;
        const b = a + half;
        const x = real[b] * cos[index] - other[b] * sin[index];
        const y = real[b] * sin[index] + other[b] * cos[index];
        real[b] = real[a] - x;
        other[b] = other[a] - y;
        real[a] += x;
        other[a] += y;
      }
    }
  }
}

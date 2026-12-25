import { Background, Part } from './sounds.data';

const NOISE_SECONDS = 5;
/** How long one place takes to fade into the next. */
const FADE = 1.5;
/** An exponential ramp can't get to zero, so this counts as silence. */
const SILENCE = 0.0001;

/** The hiss that everything but the tones is cut from. */
export function makeNoise(context: BaseAudioContext): AudioBuffer {
  const { sampleRate } = context;
  const buffer = context.createBuffer(1, NOISE_SECONDS * sampleRate, sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  return buffer;
}

/** Noise from a random moment on, so that no two sounds are quite the same. */
function startNoise(context: BaseAudioContext, noise: AudioBuffer, time: number) {
  const source = context.createBufferSource();
  source.buffer = noise;
  source.loop = true;
  source.start(time, Math.random() * NOISE_SECONDS);
  return source;
}

/** Plays a short sound. `pitch` 1.1 makes all of it a tenth higher. */
export function playParts(
  context: BaseAudioContext,
  noise: AudioBuffer,
  output: AudioNode,
  parts: Part[],
  time: number,
  pitch = 1,
): void {
  for (const { kind, from, to = from, narrow = 0.7, at = 0, rise = 0.005, lasts, loud } of parts) {
    const start = time + at;
    const end = start + lasts;
    const volume = context.createGain();
    volume.gain.setValueAtTime(SILENCE, start);
    volume.gain.exponentialRampToValueAtTime(loud, start + rise);
    volume.gain.exponentialRampToValueAtTime(SILENCE, end);
    volume.connect(output);

    let source: AudioScheduledSourceNode;
    let slide: AudioParam;
    if (kind === 'tone') {
      const tone = context.createOscillator();
      tone.start(start);
      tone.connect(volume);
      source = tone;
      slide = tone.frequency;
    } else {
      const filter = context.createBiquadFilter();
      filter.type = kind;
      filter.Q.value = narrow;
      filter.connect(volume);
      source = startNoise(context, noise, start);
      source.connect(filter);
      slide = filter.frequency;
    }
    slide.setValueAtTime(from * pitch, start);
    slide.exponentialRampToValueAtTime(to * pitch, end);
    source.stop(end);
  }
}

/** Fades in the background of a place. Returns what fades it out again. */
export function startBackground(
  context: BaseAudioContext,
  noise: AudioBuffer,
  output: AudioNode,
  { streams, now = [] }: Background,
): () => void {
  const start = context.currentTime;
  const all = context.createGain();
  all.gain.setValueAtTime(0, start);
  all.gain.linearRampToValueAtTime(1, start + FADE);
  all.connect(output);

  const sources = streams.flatMap(({ kind, at, narrow = 0.7, loud, sway, swing = 0 }) => {
    const filter = context.createBiquadFilter();
    filter.type = kind;
    filter.frequency.value = at;
    filter.Q.value = narrow;
    const volume = context.createGain();
    volume.gain.value = loud;
    const source = startNoise(context, noise, start);
    source.connect(filter).connect(volume).connect(all);
    if (!sway) return [source];
    // A very slow wave that turns the volume up and down.
    const wave = context.createOscillator();
    wave.frequency.value = sway;
    const depth = context.createGain();
    depth.gain.value = loud * swing;
    wave.connect(depth).connect(volume.gain);
    wave.start(start);
    return [source, wave];
  });

  const timers = now.map(({ parts, every }, index) => {
    const wait = () => every * (0.4 + Math.random() * 1.2) * 1_000;
    const next = () => {
      // While the page is hidden, the sound stands still. Then these would pile up.
      if (context.state === 'running') {
        playParts(
          context,
          noise,
          all,
          parts,
          context.currentTime + 0.02,
          0.85 + Math.random() * 0.3,
        );
      }
      timers[index] = setTimeout(next, wait());
    };
    return setTimeout(next, wait());
  });

  return () => {
    timers.forEach(clearTimeout);
    const end = context.currentTime;
    all.gain.cancelScheduledValues(end);
    all.gain.setValueAtTime(all.gain.value, end);
    all.gain.linearRampToValueAtTime(0, end + FADE);
    for (const source of sources) source.stop(end + FADE);
  };
}

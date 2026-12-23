import { forEach } from "lodash-es";

/**
 * Wooden sounds made on the spot, with no recording to license or download: a struck plank rings at a few
 * inharmonic partials that die away fast, and a bump or a splash is a short burst of filtered noise. Quiet on purpose;
 * the game is read, not heard.
 */

interface Partial {
  /** Times the struck note's pitch. */
  readonly ratio: number;
  readonly loudness: number;
  /** Seconds to fade to almost nothing. */
  readonly decay: number;
}

/** The partials of a small teak plank struck near its end. */
const PLANK: readonly Partial[] = [
  { ratio: 1, loudness: 1, decay: 0.16 },
  { ratio: 2.76, loudness: 0.45, decay: 0.07 },
  { ratio: 5.4, loudness: 0.2, decay: 0.035 },
];
const MASTER_LOUDNESS = 0.16;
const SILENT = 0.0001;

interface NoiseBurst {
  /** Centre of the band the noise is filtered to, in hertz. */
  readonly band: number;
  readonly sharpness: number;
  readonly seconds: number;
  readonly loudness: number;
}

type AudioContextMaker = new () => AudioContext;
interface OlderWindow {
  readonly webkitAudioContext?: AudioContextMaker;
}

/** One shared audio context per page, made at the first sound (always after the player's own click or key). */
export class WoodSound {
  private static context: AudioContext | null = null;

  private static contextOf(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (WoodSound.context) return WoodSound.context;
    const page: typeof window & OlderWindow = window;
    const Maker: AudioContextMaker | undefined = page.AudioContext ?? page.webkitAudioContext;
    if (!Maker) return null;
    WoodSound.context = new Maker();
    return WoodSound.context;
  }

  /** Strikes a plank at the given pitch, after a delay in seconds; strength from 0 to 1. */
  static knock(pitch: number, strength: number, delay = 0): void {
    const context = WoodSound.contextOf();
    if (!context) return;
    if (context.state === "suspended") void context.resume();
    const start = context.currentTime + delay;
    const strike = ({ ratio, loudness, decay }: Partial) => {
      const tone = context.createOscillator();
      const envelope = context.createGain();
      tone.frequency.setValueAtTime(pitch * ratio, start);
      envelope.gain.setValueAtTime(MASTER_LOUDNESS * strength * loudness, start);
      envelope.gain.exponentialRampToValueAtTime(SILENT, start + decay);
      tone.connect(envelope).connect(context.destination);
      tone.start(start);
      tone.stop(start + decay + 0.02);
    };
    forEach(PLANK, strike);
    WoodSound.burst({ band: pitch * 7, sharpness: 2, seconds: 0.012, loudness: 0.5 * strength }, delay);
  }

  /** A short burst of filtered noise: the click of a strike, a crate bumping, or water closing over one. */
  static burst({ band, sharpness, seconds, loudness }: NoiseBurst, delay = 0): void {
    const context = WoodSound.contextOf();
    if (!context) return;
    const start = context.currentTime + delay;
    const length = Math.max(1, Math.round(context.sampleRate * seconds));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const fillNoise = (_value: number, index: number) => (Math.random() * 2 - 1) * (1 - index / length);
    buffer.copyToChannel(Float32Array.from(buffer.getChannelData(0), fillNoise), 0);
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const envelope = context.createGain();
    source.buffer = buffer;
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(band, start);
    filter.Q.setValueAtTime(sharpness, start);
    envelope.gain.setValueAtTime(MASTER_LOUDNESS * loudness, start);
    source.connect(filter).connect(envelope).connect(context.destination);
    source.start(start);
  }
}

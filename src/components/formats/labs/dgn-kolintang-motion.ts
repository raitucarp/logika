import { forEach, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { BAR_Y, GLOW, OMA_Z, WOOD, beatX } from "./dgn-kolintang-props";
import type { BarRig, KolintangRig } from "./dgn-kolintang-scene";
import { beatsText, type Bit, type Book } from "./dgn-math";

export interface KolintangView {
  readonly book: Book;
  /** Oma's tune on the song rows' beats: 1 − s_n(n). */
  readonly tune: Bit[];
  /** A new id plays the tune from the start; 0 means the mallet waits. */
  readonly playId: number;
  /** The song row being compared with the tune (1-based), or null. */
  readonly picked: number | null;
  /** Row tags: index 0 is Oma's row, k is song k. */
  readonly tags: string[];
}

/** Seconds per beat, and where in the beat the mallet strikes. */
const BEAT = 0.9;
const STRIKE = 0.55;

/** Repaints the bars (strike light, rest dark) and the row tags when the page changes. */
function paintBook(rig: KolintangRig, view: KolintangView) {
  const sig = `${join(map(view.book, beatsText), "|")}#${join(view.tags, ",")}`;
  if (sig === rig.bookSig) return;
  rig.bookSig = sig;
  forEach(rig.bars, ({ mat, k, n }) => mat.color.setHex(view.book[k - 1]?.[n - 1] === 1 ? WOOD.strike : WOOD.rest));
  forEach(rig.rowTags, (t, k) => t.paint(view.tags[k] ?? ""));
}

const glow = ({ mat }: BarRig, hex: number, power: number) => {
  mat.emissive.setHex(hex);
  mat.emissiveIntensity += (power - mat.emissiveIntensity) * 0.25;
};

/** Where the mallet is at time t of the tune: it glides to Oma's bar n, then dips on a strike and stays up on a rest. */
function malletAt(rig: KolintangRig, view: KolintangView, t: number) {
  const parked = { x: beatX(rig.beats, rig.beats + 1), y: BAR_Y + 0.3 };
  const n = Math.floor(t / BEAT) + 1;
  if (t < 0 || n > rig.songs) return parked;
  const u = (t - (n - 1) * BEAT) / BEAT;
  const from = n === 1 ? parked.x : beatX(rig.beats, n - 1);
  const x = from + (beatX(rig.beats, n) - from) * Math.min(1, u / 0.35);
  const hit = view.tune[n - 1] === 1 ? Math.max(0, Math.sin(((u - 0.4) / 0.3) * Math.PI)) * (u > 0.4 && u < 0.7 ? 1 : 0) : 0;
  return { x, y: BAR_Y + 0.2 - hit * 0.19 };
}

/** One frame: the diagonal bars glow, the mallet plays the flipped diagonal on Oma's row, the compared beat glows red. */
export function stepKolintang(rig: KolintangRig | null, view: KolintangView, elapsed: number) {
  if (!rig) return;
  paintBook(rig, view);
  if (view.playId !== rig.lastPlay) {
    rig.lastPlay = view.playId;
    rig.startAt = elapsed;
  }
  const t = view.playId === 0 ? -1 : elapsed - rig.startAt;
  const shown = (n: number) => t >= (n - 1 + STRIKE) * BEAT;
  const reading = (n: number) => t >= (n - 1) * BEAT && t < n * BEAT;
  const pulse = 0.35 + 0.2 * Math.sin(elapsed * 3);

  forEach(rig.bars, (b) => {
    const isOnDiagonal = b.k === b.n;
    const state = match({ isOnDiagonal, isClash: isOnDiagonal && view.picked === b.k && shown(b.k), isReading: isOnDiagonal && reading(b.n) })
      .with({ isClash: true }, () => ({ hex: GLOW.clash, power: 0.9 }))
      .with({ isReading: true }, () => ({ hex: GLOW.diagonal, power: 1.2 }))
      .with({ isOnDiagonal: true }, () => ({ hex: GLOW.diagonal, power: pulse }))
      .otherwise(() => ({ hex: GLOW.diagonal, power: view.picked === b.k ? 0.12 : 0 }));
    glow(b, state.hex, state.power);
  });

  forEach(rig.oma, (b) => {
    const isPlayed = b.n <= rig.songs && shown(b.n);
    const isPicked = view.picked === b.n;
    const wood = match({ isPlayed, bit: view.tune[b.n - 1] })
      .with({ isPlayed: false }, () => WOOD.ghost)
      .with({ bit: 1 }, () => WOOD.strike)
      .otherwise(() => WOOD.rest);
    const power = match({ isPlayed, isPicked })
      .with({ isPlayed: false }, () => 0)
      .with({ isPicked: true }, () => 0.9)
      .otherwise(() => 0.25);
    b.mat.color.setHex(wood);
    glow(b, isPlayed && isPicked ? GLOW.clash : GLOW.tune, power);
    const since = t - (b.n - 1 + STRIKE) * BEAT;
    const dip = view.tune[b.n - 1] === 1 && since >= 0 && since < 0.25 ? Math.sin((since / 0.25) * Math.PI) * 0.02 : 0;
    b.bar.position.y = BAR_Y - 0.06 - dip;
  });

  const m = malletAt(rig, view, t);
  rig.mallet.position.x += (m.x - rig.mallet.position.x) * 0.3;
  rig.mallet.position.y += (m.y - rig.mallet.position.y) * 0.45;
  rig.mallet.position.z = OMA_Z + 0.02;
}

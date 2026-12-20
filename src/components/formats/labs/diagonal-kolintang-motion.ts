import { constant, forEach, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { BAR_Y, GLOW, OMA_Z, WOOD, beatX } from "./diagonal-kolintang-props";
import type { BarRig, KolintangRig } from "./diagonal-kolintang-scene";
import { beatsText, type Bit, type Book } from "./diagonal-math";
import type { PairingTag } from "./pairing-cabinet-tag";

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
  const signature = `${join(map(view.book, beatsText), "|")}#${join(view.tags, ",")}`;
  if (signature === rig.bookSignature) return;
  rig.bookSignature = signature;
  const setHexBar = ({ material, row, beat }: BarRig) =>
    material.color.setHex(view.book[row - 1]?.[beat - 1] === 1 ? WOOD.strike : WOOD.rest);
  forEach(rig.bars, setHexBar);
  const paintRowTag = (rowTag: PairingTag, index: number) => rowTag.paint(view.tags[index] ?? "");
  forEach(rig.rowTags, paintRowTag);
}

const glow = ({ material }: BarRig, hex: number, power: number) => {
  material.emissive.setHex(hex);
  material.emissiveIntensity += (power - material.emissiveIntensity) * 0.25;
};

/** Where the mallet is at time t of the tune: it glides to Oma's bar n, then dips on a strike and stays up on a rest. */
function malletAt(rig: KolintangRig, view: KolintangView, tuneTime: number) {
  const parked = { x: beatX(rig.beats, rig.beats + 1), y: BAR_Y + 0.3 };
  const beat = Math.floor(tuneTime / BEAT) + 1;
  if (tuneTime < 0 || beat > rig.songs) return parked;
  const beatProgress = (tuneTime - (beat - 1) * BEAT) / BEAT;
  const from = beat === 1 ? parked.x : beatX(rig.beats, beat - 1);
  const x = from + (beatX(rig.beats, beat) - from) * Math.min(1, beatProgress / 0.35);
  const hit =
    view.tune[beat - 1] === 1
      ? Math.max(0, Math.sin(((beatProgress - 0.4) / 0.3) * Math.PI)) *
        (beatProgress > 0.4 && beatProgress < 0.7 ? 1 : 0)
      : 0;
  return { x, y: BAR_Y + 0.2 - hit * 0.19 };
}

const whenClash = () => ({ hex: GLOW.clash, power: 0.9 });
const whenReading = () => ({ hex: GLOW.diagonal, power: 1.2 });

/** One frame: the diagonal bars glow, the mallet plays the flipped diagonal on Oma's row, the compared beat glows red. */
export function stepKolintang(rig: KolintangRig | null, view: KolintangView, elapsed: number) {
  if (!rig) return;
  paintBook(rig, view);
  if (view.playId !== rig.lastPlay) {
    rig.lastPlay = view.playId;
    rig.startAt = elapsed;
  }
  const tuneTime = view.playId === 0 ? -1 : elapsed - rig.startAt;
  const shown = (beat: number) => tuneTime >= (beat - 1 + STRIKE) * BEAT;
  const reading = (beat: number) => tuneTime >= (beat - 1) * BEAT && tuneTime < beat * BEAT;
  const pulse = 0.35 + 0.2 * Math.sin(elapsed * 3);
  const glowDiagonalBar = (bar: BarRig) => {
    const isOnDiagonal = bar.row === bar.beat;
    const whenOnDiagonal = () => ({ hex: GLOW.diagonal, power: pulse });
    const otherwiseState = () => ({ hex: GLOW.diagonal, power: view.picked === bar.row ? 0.12 : 0 });
    const state = match({
      isOnDiagonal,
      isClash: isOnDiagonal && view.picked === bar.row && shown(bar.row),
      isReading: isOnDiagonal && reading(bar.beat),
    })
      .with({ isClash: true }, whenClash)
      .with({ isReading: true }, whenReading)
      .with({ isOnDiagonal: true }, whenOnDiagonal)
      .otherwise(otherwiseState);
    glow(bar, state.hex, state.power);
  };

  forEach(rig.bars, glowDiagonalBar);
  const playOmaBar = (otherRig: BarRig) => {
    const isPlayed = otherRig.beat <= rig.songs && shown(otherRig.beat);
    const isPicked = view.picked === otherRig.beat;
    const wood = match({ isPlayed, bit: view.tune[otherRig.beat - 1] })
      .with({ isPlayed: false }, constant(WOOD.ghost))
      .with({ bit: 1 }, constant(WOOD.strike))
      .otherwise(constant(WOOD.rest));
    const power = match({ isPlayed, isPicked })
      .with({ isPlayed: false }, constant(0))
      .with({ isPicked: true }, constant(0.9))
      .otherwise(constant(0.25));
    otherRig.material.color.setHex(wood);
    glow(otherRig, isPlayed && isPicked ? GLOW.clash : GLOW.tune, power);
    const since = tuneTime - (otherRig.beat - 1 + STRIKE) * BEAT;
    const dip =
      view.tune[otherRig.beat - 1] === 1 && since >= 0 && since < 0.25 ? Math.sin((since / 0.25) * Math.PI) * 0.02 : 0;
    otherRig.bar.position.y = BAR_Y - 0.06 - dip;
  };

  forEach(rig.oma, playOmaBar);

  const malletSpot = malletAt(rig, view, tuneTime);
  rig.mallet.position.x += (malletSpot.x - rig.mallet.position.x) * 0.3;
  rig.mallet.position.y += (malletSpot.y - rig.mallet.position.y) * 0.45;
  rig.mallet.position.z = OMA_Z + 0.02;
}

import type * as THREE from "three";
import { every, filter, includes, map, sortBy, uniq } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { abarOf, rowSet } from "./rules";
import { canFeedDiagonal, subsetIndex, subsets, trapOf } from "./rules-subsets";
import type { SessionState } from "./state";
import { fill, setText } from "./text";
import type { HitungStep, JebakStep, Labels, Specification } from "./types";
import { unheldCount } from "./words";
import type { Flash } from "./state";

const isHeightAboveZero = (height: number) => height >= 0;

export type Tone = "good" | "bad";

export type LightPlaque = (plaqueIndex: number, tone: Tone) => Flash;

export interface CardGamesContext {
  labels: Labels;
  tags: Specification["tags"];
  length: number;
  state: SessionState;
  tagAt: (x: number) => string;
  mistake: Flow["mistake"];
  at: (plaqueIndex: number) => THREE.Vector3;
  lit: LightPlaque;
  toast: Flow["toast"];
  good: Flow["good"];
  wrong: (plaqueIndex: number, why: string) => void;
  finish: Flow["finish"];
}

export const createCardGames = ({
  labels,
  tags,
  length,
  state,
  tagAt,
  mistake,
  at,
  lit,
  toast,
  good,
  wrong,
  finish,
}: CardGamesContext) => {
  const set = (houses: number[]) => setText(labels, tags, houses);

  const card = (index: number) => set(subsets(length)[index] ?? []);

  const hitung = (_: HitungStep, index: number, plaqueIndex: number) => {
    if (state.phase === "kartu") {
      const want = rowSet(state.truth, state.turn);
      const variables = { h: tagAt(state.turn), set: set(want), card: card(index) };
      if (index !== subsetIndex(length, want))
        return mistake(fill(labels.hitungWrong, variables), at(plaqueIndex), lit(plaqueIndex, "bad"));
      Object.assign(state, { handed: [...state.handed, index], turn: state.turn + 1 });
      toast(fill(labels.hitungOk, variables), "good");
      if (state.turn >= length) {
        state.phase = "sisa";
        toast(fill(labels.hitungSisa, { u: unheldCount(length, state.handed), n: 2 ** length, r: length }), "info");
      }
      return good(at(plaqueIndex), labels.floatOk, lit(plaqueIndex, "good"));
    }
    const abar = abarOf(state.truth);
    const keepCardHolder = (cardIndex: number, otherIndex: number) => (cardIndex === index ? otherIndex : -1);
    const who = map(filter(map(state.handed, keepCardHolder), isHeightAboveZero), tagAt).join(", ");
    if (includes(state.handed, index)) return toast(fill(labels.hitungHeld, { card: card(index), who }), "info");
    if (index !== subsetIndex(length, abar))
      return wrong(plaqueIndex, fill(labels.hitungNotAbar, { card: card(index), set: set(abar) }));
    finish(
      fill(labels.hitungDone, { set: set(abar), r: length, n: 2 ** length }),
      at(plaqueIndex),
      lit(plaqueIndex, "good")
    );
  };

  const jebak = ({ give }: JebakStep, index: number, plaqueIndex: number) => {
    const trap = trapOf(length, give);
    const variables = { card: card(index), h: tagAt(give[index] ?? 0), set: set(trap.diagonalSet), h2: tagAt(trap.x) };
    const whenDiagonalPhase = () => {
      if (includes(state.fed, index)) return toast(fill(labels.jebakFedAlready, variables), "info");
      if (!canFeedDiagonal(length, give, index))
        return mistake(fill(labels.jebakNoFeed, variables), at(plaqueIndex), lit(plaqueIndex, "bad"));
      Object.assign(state, {
        fed: [...state.fed, index],
        diagonalSet: sortBy(uniq([...state.diagonalSet, give[index] ?? 0])),
      });
      toast(fill(labels.jebakFeed, variables), "good");
      const isNotCanFeedDiagonalLengthOrInFed = (_: number[], subsetIndex: number) =>
        !canFeedDiagonal(length, give, subsetIndex) || includes(state.fed, subsetIndex);
      const isEverything = every(subsets(length), isNotCanFeedDiagonalLengthOrInFed);
      if (isEverything) {
        Object.assign(state, { phase: "x", tried: [] });
        toast(fill(labels.jebakDDone, variables), "info");
      }
      good(at(plaqueIndex), labels.floatOk, lit(plaqueIndex, "good"));
    };
    const whenX = () => {
      if (index !== trap.di) return wrong(plaqueIndex, fill(labels.jebakNotD, variables));
      Object.assign(state, { phase: "kembar", tried: [] });
      toast(fill(labels.jebakX, variables), "good");
      good(at(plaqueIndex), labels.floatOk, lit(plaqueIndex, "good"));
    };
    const otherwiseTwinPhase = () => {
      if (index === trap.di) return toast(fill(labels.jebakSelf, variables), "info");
      if (!includes(trap.twins, index)) return wrong(plaqueIndex, fill(labels.jebakNotTwin, variables));
      finish(fill(labels.jebakTwin, variables), at(plaqueIndex), lit(plaqueIndex, "good"));
    };
    match(state.phase).with("d", whenDiagonalPhase).with("x", whenX).otherwise(otherwiseTwinPhase);
  };

  return { hitung, jebak };
};

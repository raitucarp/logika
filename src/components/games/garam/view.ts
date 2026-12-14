import { compact, forEach, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { lanePansNow, statusOf } from "./context";
import { keyOf, panOf } from "./order";
import { numberAt } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, panelOf } from "./text";
import type { Labels, Pan, Round, Spec } from "./types";

/**
 * Keeps the field in step with the session state: the path cord, the salt
 * heaps and their numbers, Nurul's pencilled numbers on pans not yet
 * raked, the golden brine of the lane in work, Mas Hasan's stakes, the
 * board, and the hover and hint rings.
 */
export function createView(scene: Scene, spec: Spec, labels: Labels, state: SessionState, round: () => Round) {
  const offset = spec.offset ?? 0;

  /** Choosing lanes: the board shows the lane systems until one is picked. */
  const choosing = (r: Round) => r.kind === "rake" && !!r.choose && !state.lanes;

  const flagsOf = (r: Round): Pan[] =>
    match(r)
      .with({ kind: "ask" }, (a) => compact([a.flag]))
      .with({ kind: "rake" }, (k) => k.flags ?? [])
      .exhaustive();

  const syncPans = (r: Round) => {
    const clues = r.kind === "rake" ? (r.clues ?? {}) : {};
    const lane = r.kind === "rake" && !state.done ? map(lanePansNow(spec, state, r), keyOf) : [];
    forEach(scene.field.pieces, (piece) => {
      const key = keyOf(piece.pan);
      const k = numberAt(state.path, offset, piece.pan);
      piece.setNumber(k);
      const clue = clues[key];
      piece.setClue(k === null && clue !== undefined ? fill(labels.clueTag, { k: clue }) : null);
      piece.setLane(k === null && includes(lane, key));
    });
  };

  const syncHover = () => {
    const t = state.hover;
    scene.hover(t?.pan && !state.done ? panOf(t.pan) : null);
    scene.panel.highlight(t?.button ?? null);
    scene.hint(state.done ? null : state.hint);
  };

  const sync = () => {
    const r = round();
    scene.path.set(state.path);
    syncPans(r);
    scene.setFlags(flagsOf(r));
    scene.panel.show(panelOf(r, labels, statusOf(spec, state, labels, r), choosing(r)));
    syncHover();
  };

  return { sync, syncHover, choosing };
}

export type View = ReturnType<typeof createView>;

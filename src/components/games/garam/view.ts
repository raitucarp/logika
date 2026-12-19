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
  const { field, panel, setFlags } = scene;
  const offset = spec.offset ?? 0;

  /** Choosing lanes: the board shows the lane systems until one is picked. */
  const choosing = (round: Round) => round.kind === "rake" && !!round.choose && !state.lanes;

  const flagsOf = (round: Round): Pan[] =>
    match(round)
      .with({ kind: "ask" }, ({ flag }) => compact([flag]))
      .with({ kind: "rake" }, ({ flags }) => flags ?? [])
      .exhaustive();

  const syncPans = (round: Round) => {
    const clues = round.kind === "rake" ? (round.clues ?? {}) : {};
    const lane = round.kind === "rake" && !state.isDone ? map(lanePansNow(spec, state, round), keyOf) : [];
    forEach(field.pieces, ({ pan, setNumber, setClue, setLane }) => {
      const key = keyOf(pan);
      const k = numberAt(state.path, offset, pan);
      setNumber(k);
      const clue = clues[key];
      setClue(k === null && clue !== undefined ? fill(labels.clueTag, { k: clue }) : null);
      setLane(k === null && includes(lane, key));
    });
  };

  const syncHover = () => {
    const { hover } = state;
    scene.hover(hover?.pan && !state.isDone ? panOf(hover.pan) : null);
    panel.highlight(hover?.button ?? null);
    scene.hint(state.isDone ? null : state.hint);
  };

  const sync = () => {
    const currentRound = round();
    scene.path.set(state.path);
    syncPans(currentRound);
    setFlags(flagsOf(currentRound));
    panel.show(panelOf(currentRound, labels, statusOf(spec, state, labels, currentRound), choosing(currentRound)));
    syncHover();
  };

  return { sync, syncHover, choosing };
}

export type View = ReturnType<typeof createView>;

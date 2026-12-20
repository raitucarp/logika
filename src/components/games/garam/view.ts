import { compact, forEach, includes, map } from "lodash-es";
import { match } from "ts-pattern";
import { lanePansNow, statusOf } from "./context";
import { keyOf, panOf } from "./order";
import { numberAt } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, panelOf } from "./text";
import type { Labels, Pan, Round, Specification, AskRound, RakeRound } from "./types";
import type { PanPiece } from "./pans";

const whenAsk = ({ flag }: AskRound) => compact([flag]);
const whenRake = ({ flags }: RakeRound) => flags ?? [];

type RoundFunction = () => Round;

/**
 * Keeps the field in step with the session state: the path cord, the salt
 * heaps and their numbers, Nurul's pencilled numbers on pans not yet
 * raked, the golden brine of the lane in work, Mas Hasan's stakes, the
 * board, and the hover and hint rings.
 */
export function createView(
  scene: Scene,
  specification: Specification,
  labels: Labels,
  state: SessionState,
  round: RoundFunction
) {
  const { field, panel, setFlags } = scene;
  const offset = specification.offset ?? 0;

  /** Choosing lanes: the board shows the lane systems until one is picked. */
  const choosing = (round: Round) => round.kind === "rake" && !!round.choose && !state.lanes;

  const flagsOf = (round: Round): Pan[] =>
    match(round).with({ kind: "ask" }, whenAsk).with({ kind: "rake" }, whenRake).exhaustive();

  const synchronizePans = (round: Round) => {
    const clues = round.kind === "rake" ? (round.clues ?? {}) : {};
    const lane = round.kind === "rake" && !state.isDone ? map(lanePansNow(specification, state, round), keyOf) : [];
    const refreshPan = ({ pan, setNumber, setClue, setLane }: PanPiece) => {
      const key = keyOf(pan);
      const tallyNumber = numberAt(state.path, offset, pan);
      setNumber(tallyNumber);
      const clue = clues[key];
      setClue(tallyNumber === null && clue !== undefined ? fill(labels.clueTag, { k: clue }) : null);
      setLane(tallyNumber === null && includes(lane, key));
    };
    forEach(field.pieces, refreshPan);
  };

  const synchronizeHover = () => {
    const { hover } = state;
    scene.hover(hover?.pan && !state.isDone ? panOf(hover.pan) : null);
    panel.highlight(hover?.button ?? null);
    scene.hint(state.isDone ? null : state.hint);
  };

  const synchronize = () => {
    const currentRound = round();
    scene.path.set(state.path);
    synchronizePans(currentRound);
    setFlags(flagsOf(currentRound));
    panel.show(
      panelOf(currentRound, labels, statusOf(specification, state, labels, currentRound), choosing(currentRound))
    );
    synchronizeHover();
  };

  return { synchronize, synchronizeHover, choosing };
}

export type View = ReturnType<typeof createView>;

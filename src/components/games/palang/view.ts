import { constant, includes, range } from "lodash-es";
import { match } from "ts-pattern";
import { createLooks } from "./looks";
import { mismatches } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Specification, Step } from "./types";
import type { Row } from "./rows";
import type { SynchronizeRowSlipInput } from "./counter-view";
import { createCounterView } from "./counter-view";

interface TickRowSlipInput {
  tick: (deltaSeconds: number, lift: number) => void;
}

interface TickPlaqueInput {
  tick: (deltaSeconds: number, isHot: boolean) => void;
}

const otherwiseLook = () => "plain" as const;
const setSlip = ({ set }: SynchronizeRowSlipInput) => set("ghost", "");

/**
 * Keeps the square in step with the session state: the tags over the
 * columns, every list's slips (seen, unseen, flashing), the claimed row, Ā
 * (or D), the glowing lane, the plaques with their sign and the hover ring.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { rows, layer, where } = scene;
  const { tags, steps } = specification;
  const { tagAt, flashed, focus, valueLook, plaqueLook, headLook } = createLooks(specification, labels);
  const step = ({ step }: SessionState): Step => steps[step] ?? steps[0];

  const synchronizeRows = (state: SessionState, step: Step) => {
    const focusedRow = focus(state, step);
    const odd = focusedRow === null || focusedRow < 0 ? [] : mismatches(state.truth, focusedRow);
    const synchronizeListRow = ({ setName, setBody, slips }: Row, index: number) => {
      const hasClaimed = state.claim === index;
      const whenClaimedLook = () => (state.isUnmasked ? "unmasked" : "claim");
      const look = match(hasClaimed).when(constant(hasClaimed), whenClaimedLook).otherwise(otherwiseLook);
      const whenClaimedName = () => (state.isUnmasked ? labels.unmaskName : labels.claimName);
      setName(
        fill(
          match(hasClaimed)
            .returnType<string>()
            .when(constant(hasClaimed), whenClaimedName)
            .otherwise(constant(labels.rowName)),
          { h: tagAt(index) }
        ),
        look
      );
      setBody(look);
      const synchronizeRowSlip = ({ set }: SynchronizeRowSlipInput, otherIndex: number) => {
        const [base, text] = valueLook(state.known[index]?.[otherIndex] ?? null, otherIndex);
        const whenRowFocused = () => (includes(odd, otherIndex) ? "differ" : "same");
        const difference = match(focusedRow)
          .when(constant(focusedRow === index && (step.kind === "coba" || otherIndex === focusedRow)), whenRowFocused)
          .otherwise(constant(null));
        set(flashed(state, index, otherIndex) ?? difference ?? base, text);
      };
      slips.forEach(synchronizeRowSlip);
    };
    rows().forEach(synchronizeListRow);
  };

  const synchronizeGhost = () => {
    const ghost = layer.board?.ghost;
    ghost?.setName(labels.dotsDown, "ghost");
    ghost?.setBody("ghost");
    ghost?.slips.forEach(setSlip);
  };
  const { synchronizeCounter, synchronizePlaques } = createCounterView({
    layer,
    focus,
    labels,
    valueLook,
    flashed,
    step,
    specification,
    plaqueLook,
  });

  const synchronizeMarkers = (state: SessionState) => {
    const { board } = layer;
    const currentStep = step(state);
    const { hover } = state;
    const at = hover && !state.isDone ? where(hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(hover?.plaque !== undefined ? (layer.plan?.plaqueWidth ?? 2) * 0.5 : 0.9);
    const hot =
      currentStep.kind === "tebak" && hover?.column !== undefined && (hover.row === hover.column || hover.row === -1)
        ? hover.column
        : null;
    board?.setLane(
      hot ??
        (currentStep.kind === "coba" || (currentStep.kind === "tuding" && (state.claim ?? -1) >= 0)
          ? state.claim
          : null)
    );
    const setHeader = (index: number) => board?.header.set(index, tagAt(index), headLook(state, index, hot));
    range(tags.length).forEach(setHeader);
    synchronizePlaques(state);
  };

  const synchronize = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    board.setRows(currentStep.kind !== "jebak");
    synchronizeRows(state, currentStep);
    synchronizeGhost();
    synchronizeCounter(state, currentStep);
    synchronizeMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const lift = (row: number, column: number) =>
      state.hover?.row === row && state.hover?.column === column && !state.isDone ? 0.08 : 0;
    const tickListRow = ({ slips }: Row, index: number) => {
      const tickRowSlip = ({ tick }: TickRowSlipInput, otherIndex: number) =>
        tick(deltaSeconds, lift(index, otherIndex));
      return slips.forEach(tickRowSlip);
    };
    board.rows.forEach(tickListRow);
    const tickCounterSlip = ({ tick }: TickRowSlipInput, index: number) => tick(deltaSeconds, lift(-1, index));
    board.counter.slips.forEach(tickCounterSlip);
    const tickPlaque = ({ tick }: TickPlaqueInput, index: number) =>
      tick(deltaSeconds, state.hover?.plaque === index && !state.isDone);
    board.plaques.plaques.forEach(tickPlaque);
  };

  return { synchronize, synchronizeMarkers, tick };
}

export type View = ReturnType<typeof createView>;

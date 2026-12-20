import { constant, includes } from "lodash-es";
import { match } from "ts-pattern";
import { positionOf } from "./rules";
import type { Row } from "./rows";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { optionText } from "./text";
import { signText } from "./sign-text";
import { counterName } from "./card-text";
import type { Labels, Specification } from "./types";
import type { PlaqueLook } from "./plaques";
import { createCardView } from "./card-view";

interface SynchronizePlaqueInput {
  set: (newText: string, look: PlaqueLook) => void;
}

interface TickCounterBarInput {
  tick: (deltaSeconds: number, lift: number) => void;
}

interface TickPlaqueInput {
  tick: (deltaSeconds: number, isHot: boolean) => void;
}
const whenInTried = () => "bad" as const;
const whenPlaqueHovered = () => "hot" as const;
const otherwiseLook = () => "plain" as const;

/**
 * Keeps the stage in step with the session state: the bars of every card
 * (face down until Rio plays them in a revealing duel), the names that say
 * which cards are beaten (≠) or survived (=), the faded row or Rio's bluff,
 * the counter-card, the glowing lane, the plaques and the hover ring.
 */
export function createView(specification: Specification, labels: Labels, scene: Scene) {
  const { rows, layer, where } = scene;
  const { steps } = specification;
  const step = ({ step }: SessionState) => steps[step] ?? steps[0];
  const { fillRow, synchronizeCards, synchronizeGhost } = createCardView({ labels, step, rows, layer });

  const synchronizeCounter = (state: SessionState) => {
    const counter = layer.board?.counter;
    if (!counter) return;
    fillRow(state, counter, state.counter, false);
    counter.setName(counterName(labels, state.book.mode), "counter");
    counter.setBody("counter");
  };

  const synchronizePlaques = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    const position = positionOf(state.book, currentStep.kind === "nilai" ? currentStep.cardNumber - 1 : state.lane);
    const synchronizePlaque = ({ set }: SynchronizePlaqueInput, index: number) => {
      const option = state.options[index];
      const isInTried = () => includes(state.tried, index);
      const isPlaqueHovered = () => state.hover?.plaque === index && !state.isDone;
      const look = match(state)
        .when(isInTried, whenInTried)
        .when(isPlaqueHovered, whenPlaqueHovered)
        .otherwise(otherwiseLook);
      set(option && !state.isDone ? optionText(labels, state.book, option, position) : "", look);
    };
    board.plaques.plaques.forEach(synchronizePlaque);
    board.plaques.setSign(signText(labels, state, currentStep));
  };

  const synchronizeMarkers = (state: SessionState) => {
    const isFlipping = step(state).kind === "balik";
    const { hover } = state;
    const at = hover && !state.isDone && (hover.plaque !== undefined || isFlipping) ? where(hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(hover?.plaque !== undefined ? (layer.plan?.plaqueWidth ?? 2) * 0.5 : 0.9);
    synchronizePlaques(state);
  };

  const synchronize = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    const isComposing = currentStep.kind === "susun" && state.lane < state.book.size && !state.isDone;
    const whenBalik = () => state.hover?.beat ?? null;
    const hot = match(isComposing)
      .when(constant(isComposing), constant(state.lane))
      .when(constant(currentStep.kind === "balik"), whenBalik)
      .otherwise(constant(null));
    board.setHeads(state.book.start, state.book.size, labels.modes[state.book.mode].corner, hot);
    board.setLane(isComposing ? state.lane : null);
    synchronizeCards(state);
    synchronizeGhost(state);
    synchronizeCounter(state);
    synchronizeMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const isFlipping = step(state).kind === "balik" && !state.isDone;
    const tickCounterBar = ({ tick }: TickCounterBarInput, index: number) =>
      tick(deltaSeconds, isFlipping && state.hover?.beat === index ? 0.08 : 0);
    board.counter.bars.forEach(tickCounterBar);
    const tickCardRow = ({ bars }: Row) => {
      const tickCardBar = ({ tick }: TickCounterBarInput) => tick(deltaSeconds, 0);
      return bars.forEach(tickCardBar);
    };
    board.rows.forEach(tickCardRow);
    const tickPlaque = ({ tick }: TickPlaqueInput, index: number) =>
      tick(deltaSeconds, state.hover?.plaque === index && !state.isDone);
    board.plaques.plaques.forEach(tickPlaque);
  };

  return { synchronize, synchronizeMarkers, tick };
}

export type View = ReturnType<typeof createView>;

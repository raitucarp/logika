import { includes } from "lodash-es";
import { P, match } from "ts-pattern";
import { laneBeaten, posOf } from "./rules";
import type { BarLook, BodyLook, NameLook, Row } from "./rows";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { cardName, cellText, counterName, fill, optionText, signText } from "./text";
import type { Labels, Mode, Spec } from "./types";

/**
 * Keeps the stage in step with the session state: the bars of every card
 * (face down until Rio plays them in a revealing duel), the names that say
 * which cards are beaten (≠) or survived (=), the faded row or Rio's bluff,
 * the counter-card, the glowing lane, the plaques and the hover ring.
 */
export function createView(spec: Spec, labels: Labels, scene: Scene) {
  const { rows, layer, where } = scene;
  const { steps } = spec;
  const step = ({ step }: SessionState) => steps[step] ?? steps[0];

  const barFor = (mode: Mode, v: number | null, p: number, isHidden: boolean): [BarLook, string] => {
    if (isHidden) return ["back", labels.backCell];
    if (v === null) return ["unknown", labels.unknownCell];
    if (mode === "fungsi") return ["num", String(v)];
    return [v === 1 ? "on" : "off", cellText(labels, mode, v, p)];
  };

  const fillRow = (state: SessionState, { bars }: Row, values: (number | null)[], isHidden: boolean) =>
    bars.forEach(({ group, set }, index) => {
      group.visible = index < state.book.size;
      const [look, t] = barFor(state.book.mode, values[index] ?? null, posOf(state.book, index), isHidden);
      set(look, t);
    });

  const syncCards = (state: SessionState) => {
    const { book } = state;
    const currentStep = step(state);
    const shouldReveal = currentStep.kind === "susun" && !!currentStep.reveal;
    rows().forEach((row, index) => {
      const { group, setName, setBody } = row;
      group.visible = index < book.size;
      if (index >= book.size) return;
      const isHidden = shouldReveal && index > state.lane;
      fillRow(state, row, book.cards[index] ?? [], isHidden);
      const name = cardName(labels, book.mode, index + 1);
      const isBeaten = laneBeaten(book, state.counter, index);
      const look = match(state)
        .returnType<NameLook>()
        .when(() => isBeaten, () => "beaten")
        .when(() => state.survived === index, () => "same")
        .when(() => state.fresh === index, () => "fresh")
        .otherwise(() => "plain");
      const text = match(look)
        .with("beaten", () => fill(labels.nameBeaten, { name }))
        .with("same", () => fill(labels.nameSame, { name }))
        .otherwise(() => name);
      setName(text, look);
      const body = match({ look, isHidden })
        .returnType<BodyLook>()
        .with({ isHidden: true }, () => "back")
        .with({ look: P.union("beaten", "same", "fresh") }, ({ look: markedLook }) => markedLook)
        .otherwise(() => "plain");
      setBody(body);
    });
  };

  const syncGhost = (state: SessionState) => {
    const ghost = layer.board?.ghost;
    if (!ghost) return;
    const currentStep = step(state);
    if (currentStep.kind === "tanya" && currentStep.bluff) {
      fillRow(state, ghost, state.counter, false);
      ghost.setName(fill(labels.bluffName, { card: cardName(labels, state.book.mode, currentStep.k) }), "same");
      return ghost.setBody("same");
    }
    ghost.bars.forEach(({ group, set }, index) => {
      group.visible = index < state.book.size;
      set("ghost", "");
    });
    ghost.setName(labels.dotsDown, "ghost");
    ghost.setBody("ghost");
  };

  const syncCounter = (state: SessionState) => {
    const counter = layer.board?.counter;
    if (!counter) return;
    fillRow(state, counter, state.counter, false);
    counter.setName(counterName(labels, state.book.mode), "counter");
    counter.setBody("counter");
  };

  const syncPlaques = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    const pos = posOf(state.book, currentStep.kind === "nilai" ? currentStep.k - 1 : state.lane);
    board.plaques.plaques.forEach(({ set }, m) => {
      const option = state.options[m];
      const look = match(state)
        .when(() => includes(state.tried, m), () => "bad" as const)
        .when(() => state.hover?.plaque === m && !state.isDone, () => "hot" as const)
        .otherwise(() => "plain" as const);
      set(option && !state.isDone ? optionText(labels, state.book, option, pos) : "", look);
    });
    board.plaques.setSign(signText(labels, state, currentStep));
  };

  const syncMarkers = (state: SessionState) => {
    const isFlipping = step(state).kind === "balik";
    const { hover } = state;
    const at = hover && !state.isDone && (hover.plaque !== undefined || isFlipping) ? where(hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(hover?.plaque !== undefined ? (layer.plan?.plaqueW ?? 2) * 0.5 : 0.9);
    syncPlaques(state);
  };

  const sync = (state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const currentStep = step(state);
    const isComposing = currentStep.kind === "susun" && state.lane < state.book.size && !state.isDone;
    const hot = match(isComposing)
      .when(() => isComposing, () => state.lane)
      .when(() => currentStep.kind === "balik", () => state.hover?.beat ?? null)
      .otherwise(() => null);
    board.setHeads(state.book.start, state.book.size, labels.modes[state.book.mode].corner, hot);
    board.setLane(isComposing ? state.lane : null);
    syncCards(state);
    syncGhost(state);
    syncCounter(state);
    syncMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) => {
    const { board } = layer;
    if (!board) return;
    const isFlipping = step(state).kind === "balik" && !state.isDone;
    board.counter.bars.forEach(({ tick }, index) => tick(deltaSeconds, isFlipping && state.hover?.beat === index ? 0.08 : 0));
    board.rows.forEach(({ bars }) => bars.forEach(({ tick }) => tick(deltaSeconds, 0)));
    board.plaques.plaques.forEach(({ tick }, m) => tick(deltaSeconds, state.hover?.plaque === m && !state.isDone));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;

import { includes } from "lodash-es";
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
  const step = (state: SessionState) => spec.steps[state.step] ?? spec.steps[0];

  const barFor = (mode: Mode, v: number | null, p: number, hidden: boolean): [BarLook, string] => {
    if (hidden) return ["back", labels.backCell];
    if (v === null) return ["unknown", labels.unknownCell];
    if (mode === "fungsi") return ["num", String(v)];
    return [v === 1 ? "on" : "off", cellText(labels, mode, v, p)];
  };

  const fillRow = (state: SessionState, row: Row, values: (number | null)[], hidden: boolean) =>
    row.bars.forEach((bar, j) => {
      bar.group.visible = j < state.book.size;
      const [look, t] = barFor(state.book.mode, values[j] ?? null, posOf(state.book, j), hidden);
      bar.set(look, t);
    });

  const syncCards = (state: SessionState) => {
    const { book } = state;
    const s = step(state);
    const reveal = s.kind === "susun" && !!s.reveal;
    scene.rows().forEach((row, i) => {
      row.group.visible = i < book.size;
      if (i >= book.size) return;
      const hidden = reveal && i > state.lane;
      fillRow(state, row, book.cards[i] ?? [], hidden);
      const name = cardName(labels, book.mode, i + 1);
      const beaten = laneBeaten(book, state.counter, i);
      const look: NameLook = beaten ? "beaten" : state.survived === i ? "same" : state.fresh === i ? "fresh" : "plain";
      const text = look === "beaten" ? fill(labels.nameBeaten, { name }) : look === "same" ? fill(labels.nameSame, { name }) : name;
      row.setName(text, look);
      const body: BodyLook = hidden ? "back" : look === "beaten" || look === "same" || look === "fresh" ? look : "plain";
      row.setBody(body);
    });
  };

  const syncGhost = (state: SessionState) => {
    const ghost = scene.layer.board?.ghost;
    if (!ghost) return;
    const s = step(state);
    if (s.kind === "tanya" && s.bluff) {
      fillRow(state, ghost, state.counter, false);
      ghost.setName(fill(labels.bluffName, { card: cardName(labels, state.book.mode, s.k) }), "same");
      return ghost.setBody("same");
    }
    ghost.bars.forEach((bar, j) => {
      bar.group.visible = j < state.book.size;
      bar.set("ghost", "");
    });
    ghost.setName(labels.dotsDown, "ghost");
    ghost.setBody("ghost");
  };

  const syncCounter = (state: SessionState) => {
    const counter = scene.layer.board?.counter;
    if (!counter) return;
    fillRow(state, counter, state.counter, false);
    counter.setName(counterName(labels, state.book.mode), "counter");
    counter.setBody("counter");
  };

  const syncPlaques = (state: SessionState) => {
    const board = scene.layer.board;
    if (!board) return;
    const s = step(state);
    const p = posOf(state.book, s.kind === "nilai" ? s.k - 1 : state.lane);
    board.plaques.plaques.forEach((plaque, m) => {
      const o = state.options[m];
      const look = includes(state.tried, m) ? "bad" : state.hover?.plaque === m && !state.done ? "hot" : "plain";
      plaque.set(o && !state.done ? optionText(labels, state.book, o, p) : "", look);
    });
    board.plaques.setSign(signText(labels, state, s));
  };

  const syncMarkers = (state: SessionState) => {
    const flipping = step(state).kind === "balik";
    const h = state.hover;
    const at = h && !state.done && (h.plaque !== undefined || flipping) ? scene.where(h) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.06, at.z);
    scene.hover.scale.setScalar(h?.plaque !== undefined ? (scene.layer.plan?.plaqueW ?? 2) * 0.5 : 0.9);
    syncPlaques(state);
  };

  const sync = (state: SessionState) => {
    const board = scene.layer.board;
    if (!board) return;
    const s = step(state);
    const composing = s.kind === "susun" && state.lane < state.book.size && !state.done;
    const hot = composing ? state.lane : s.kind === "balik" ? (state.hover?.beat ?? null) : null;
    board.setHeads(state.book.start, state.book.size, labels.modes[state.book.mode].corner, hot);
    board.setLane(composing ? state.lane : null);
    syncCards(state);
    syncGhost(state);
    syncCounter(state);
    syncMarkers(state);
  };

  const tick = (dt: number, state: SessionState) => {
    const board = scene.layer.board;
    if (!board) return;
    const flipping = step(state).kind === "balik" && !state.done;
    board.counter.bars.forEach((bar, j) => bar.tick(dt, flipping && state.hover?.beat === j ? 0.08 : 0));
    board.rows.forEach((row) => row.bars.forEach((bar) => bar.tick(dt, 0)));
    board.plaques.plaques.forEach((pl, m) => pl.tick(dt, state.hover?.plaque === m && !state.done));
  };

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;

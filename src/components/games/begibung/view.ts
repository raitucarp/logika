import { includes, join, map, some } from "lodash-es";
import { match } from "ts-pattern";
import type { Labels, Step } from "./types";
import type { Scene } from "./scene";
import { ropesFor } from "./rope-list";
import { memberOf } from "./rules";
import { backward, forward, type Probe } from "./sets";
import { keyOf, type SessionState } from "./state";
import { keyText, num } from "./text";
import { wordsOf } from "./words";

/**
 * Keeps the feast in step with the session state: rings at the feet of
 * selected, lit, asked or broken items, the ↺ of repeated list entries, the
 * far slots of an endless row, the ropes, the panel (cards, key caps, the
 * glowing Hitung button while Amaq Jamil offers) and the hover ring.
 */
export function createView(labels: Labels, scene: Scene) {
  const { farAsk, crossMark, listJoin, skipMark } = labels;
  const { palette, layer, where, ropes } = scene;

  const partnerText = (probe: Probe | null, buffer: string) =>
    match(probe)
      .with(null, () => (buffer === "" ? farAsk : buffer))
      .with({ kind: "ok" }, ({ n }) => num(n))
      .with({ kind: "keluar" }, ({ n }) => `${num(n)} ${crossMark}`)
      .with({ kind: "kosong" }, () => crossMark)
      .with({ kind: "ganda" }, ({ ns }) => join(map(ns, num), listJoin))
      .exhaustive();

  /** Which number each row's far slot shows (null: hidden), and which visible items are lit. */
  const farState = ({ kind }: Step, state: SessionState) => {
    const { far } = state;
    if (kind !== "aturan" || !far) return { texts: [null, null], lit: [] };
    const asked = far.side === "top" ? 0 : 1;
    const seen = (row: number, n: number) => !!layer.rows[row]?.byId.get(String(n));
    const { probe } = far;
    const other = probe?.kind === "ok" ? probe.n : null;
    const texts = [0, 1].map((row) =>
      match(row)
        .when(() => row === asked, () => seen(row, far.n) ? null : num(far.n))
        .when(() => other !== null && seen(row, other), () => null)
        .otherwise(() => partnerText(probe, state.buffer))
    );
    return { texts, lit: [`${asked}:${far.n}`, ...(other !== null ? [`${1 - asked}:${other}`] : [])] };
  };

  /** Ring colour of an item, or null. */
  const ring = (step: Step, state: SessionState, row: number, id: string, lit: string[]) => {
    const key = `${row}:${id}`;
    if (state.flash && includes(state.flash.keys, key)) return state.flash.tone === "bad" ? palette.soga : palette.sage;
    if (state.selected && keyOf(state.selected) === key) return palette.gold;
    if (step.kind === "pasang" && state.asking !== null && (step.asks ?? [])[state.asking] === id) return palette.nila;
    if (includes(lit, key)) return palette.gold;
    const card = step.kind === "aturan" && state.card !== null ? step.cards[state.card] : null;
    if (!card || step.kind !== "aturan") return null;
    const probe = row === 0 ? forward(card.rule, step.rows[1].set, Number(id)) : backward(card.rule, step.rows[0].set, Number(id));
    return probe.kind === "ok" ? null : palette.soga;
  };

  /** ↺ on a repeated list entry whose member already has a rope through another entry. */
  const skipped = (step: Step, state: SessionState, row: number, id: string) => {
    if (step.kind === "aturan" || row !== 0) return false;
    const currentRow = step.rows[0];
    const member = memberOf(currentRow, id);
    return !!currentRow.items.find((item) => item.id === id)?.of && some(state.links, ({ up, a }) => up === 0 && a !== id && memberOf(currentRow, a) === member);
  };

  const syncMarkers = (state: SessionState) => {
    const at = state.hover && !state.isDone ? where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.05, at.z);
    layer.panel?.buttons.forEach(({ setHot, id }) => setHot(state.hover?.button === id));
    layer.panel?.keys.forEach(({ setHot, id }) => setHot(state.hover?.key === id));
    layer.panel?.cards.forEach(({ setHot }, index) => setHot(state.hover?.card === index));
  };

  const sync = (step: Step, state: SessionState) => {
    const f = farState(step, state);
    layer.rows.forEach((rv, row) => {
      rv.slots.forEach(({ setRing, id, setMark }) => {
        setRing(ring(step, state, row, id, f.lit));
        setMark(skipped(step, state, row, id) ? skipMark : null);
      });
      const text = f.texts[row] ?? null;
      if (rv.far) rv.far.group.visible = text !== null;
      if (rv.far && text !== null) rv.far.setText(text);
    });
    ropes.set(ropesFor(step, state, scene));
    const words = wordsOf(labels, step);
    const { panel } = layer;
    panel?.cards.forEach(({ setLook }, index) => {
      const look = match(state)
        .when(() => includes(state.crossed, index), () => "crossed" as const)
        .when(() => state.card === index, () => "on" as const)
        .otherwise(() => "plain" as const);
      setLook(look);
    });
    panel?.keys.forEach(({ setText, id }) => setText(keyText(labels, id, words, state.checking !== null, state.buffer)));
    panel?.button("count")?.setGlow(state.offerLeft !== null);
    syncMarkers(state);
  };

  const tick = (deltaSeconds: number, state: SessionState) =>
    layer.rows.forEach(({ slots }, row) => slots.forEach(({ pose, id }) => pose(state.hover?.item?.row === row && state.hover.item.id === id && !state.isDone, deltaSeconds)));

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;

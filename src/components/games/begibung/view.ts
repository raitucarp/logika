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
  const { palette } = scene;

  const partnerText = (p: Probe | null, buffer: string) =>
    p === null
      ? buffer === "" ? labels.farAsk : buffer
      : match(p)
          .with({ kind: "ok" }, (q) => num(q.n))
          .with({ kind: "keluar" }, (q) => `${num(q.n)} ${labels.crossMark}`)
          .with({ kind: "kosong" }, () => labels.crossMark)
          .with({ kind: "ganda" }, (q) => join(map(q.ns, num), labels.listJoin))
          .exhaustive();

  /** Which number each row's far slot shows (null: hidden), and which visible items are lit. */
  const farState = (step: Step, state: SessionState) => {
    const far = state.far;
    if (step.kind !== "aturan" || !far) return { texts: [null, null] as (string | null)[], lit: [] as string[] };
    const asked = far.side === "top" ? 0 : 1;
    const seen = (row: number, n: number) => !!scene.layer.rows[row]?.byId.get(String(n));
    const p = far.probe;
    const other = p?.kind === "ok" ? p.n : null;
    const texts = [0, 1].map((row) =>
      row === asked ? (seen(row, far.n) ? null : num(far.n)) : other !== null && seen(row, other) ? null : partnerText(p, state.buffer)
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
    const p = row === 0 ? forward(card.rule, step.rows[1].set, Number(id)) : backward(card.rule, step.rows[0].set, Number(id));
    return p.kind === "ok" ? null : palette.soga;
  };

  /** ↺ on a repeated list entry whose member already has a rope through another entry. */
  const skipped = (step: Step, state: SessionState, row: number, id: string) => {
    if (step.kind === "aturan" || row !== 0) return false;
    const r = step.rows[0];
    const m = memberOf(r, id);
    return !!r.items.find((i) => i.id === id)?.of && some(state.links, (l) => l.up === 0 && l.a !== id && memberOf(r, l.a) === m);
  };

  const syncMarkers = (state: SessionState) => {
    const at = state.hover && !state.done ? scene.where(state.hover) : null;
    scene.hover.visible = !!at;
    if (at) scene.hover.position.set(at.x, 0.05, at.z);
    scene.layer.panel?.buttons.forEach((b) => b.setHot(state.hover?.button === b.id));
    scene.layer.panel?.keys.forEach((k) => k.setHot(state.hover?.key === k.id));
    scene.layer.panel?.cards.forEach((c, i) => c.setHot(state.hover?.card === i));
  };

  const sync = (step: Step, state: SessionState) => {
    const f = farState(step, state);
    scene.layer.rows.forEach((rv, row) => {
      rv.slots.forEach((slot) => {
        slot.setRing(ring(step, state, row, slot.id, f.lit));
        slot.setMark(skipped(step, state, row, slot.id) ? labels.skipMark : null);
      });
      const text = f.texts[row] ?? null;
      if (rv.far) rv.far.group.visible = text !== null;
      if (rv.far && text !== null) rv.far.setText(text);
    });
    scene.ropes.set(ropesFor(step, state, scene));
    const words = wordsOf(labels, step) as [string, string];
    const panel = scene.layer.panel;
    panel?.cards.forEach((c, i) => c.setLook(includes(state.crossed, i) ? "crossed" : state.card === i ? "on" : "plain"));
    panel?.keys.forEach((k) => k.setText(keyText(labels, k.id, words, state.checking !== null, state.buffer)));
    panel?.button("count")?.setGlow(state.offerLeft !== null);
    syncMarkers(state);
  };

  const tick = (dt: number, state: SessionState) =>
    scene.layer.rows.forEach((rv, row) => rv.slots.forEach((s) => s.pose(state.hover?.item?.row === row && state.hover.item.id === s.id && !state.done, dt)));

  return { sync, syncMarkers, tick };
}

export type View = ReturnType<typeof createView>;

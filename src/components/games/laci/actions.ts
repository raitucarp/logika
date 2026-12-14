import { head } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { codeOf, drawerOf, gapsOf, itemAt } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, itemText, whyText } from "./text";
import type { Labels, Scheme, Spec, TataStep } from "./types";

/** The scheme the tray's cells are coded by (triples are looked up on a table of pairs). */
export const trayScheme = (scheme: Scheme): Scheme => (scheme === "tripel" ? "zigzag" : scheme);

/** What a drawer holds: what was put in it first, or on a filled rack what the rule keeps there. */
export function contentAt(spec: Spec, state: SessionState, code: number) {
  const put = head(state.placed[code] ?? []);
  if (put !== undefined) return put;
  return spec.rack === "zigzag" || spec.rack === "tutup" ? itemAt(spec.scheme, code) : null;
}

/**
 * Clicks on the rack. During a delivery the drawer receives the item (free
 * placement refuses a filled drawer: two pairs in one drawer is a
 * collision; a rule demands its own drawer). During an order the drawer is
 * opened for Bu Darmi. The page buttons move the window of drawers.
 */
export function createActions(spec: Spec, labels: Labels, state: SessionState, flow: Flow, scene: Scene) {
  const { toast, mistake, good, finish, idle, sync } = flow;
  const name = (id: string) => itemText(labels, id);
  const why = (id: string) => whyText(labels, spec.scheme, id, state.placed);

  const put = (step: TataStep, id: string, code: number, slot: number) => {
    const inside = state.placed[code] ?? [];
    state.placed = { ...state.placed, [code]: [...inside, id] };
    if (spec.scheme !== "tripel") state.cellCodes = { ...state.cellCodes, [id]: code };
    if (spec.scheme === "bebas") state.gaps = gapsOf(state.placed);
    if (inside.length > 0) toast(fill(labels.merge, { item: name(id), low: name(inside[0]), d: code }), "good");
    scene.layer.rack?.slots[slot]?.hop();
    state.item += 1;
    const flash = { drawers: [code], cells: [id], tone: "good" as const };
    if (state.item < step.items.length) return good(scene.where({ slot }), fill(labels.floatOk, { d: code }), flash);
    const gaps = spec.scheme === "bebas" && state.gaps > 0 ? fill(labels.gapsInfo, { gaps: state.gaps }) : "";
    void finish(`${labels.tataDone}${gaps ? ` ${gaps}` : ""}`, flash, scene.where({ slot }));
  };

  const place = (step: TataStep, code: number, slot: number) => {
    const id = step.items[state.item];
    if (id === undefined) return;
    const at = scene.where({ slot });
    const inside = state.placed[code] ?? [];
    if (spec.scheme === "bebas" && inside.length > 0) {
      const text = fill(labels.collide, { d: code, other: name(inside[0]), item: name(id) });
      return mistake(text, { drawers: [code], cells: [id, inside[0]], tone: "bad" }, at);
    }
    if (spec.scheme !== "bebas" && code !== codeOf(spec.scheme, id)) {
      const text = fill(labels.wrongTata, { item: name(id), d: code, why: why(id) });
      return mistake(text, { drawers: [code], cells: [id], tone: "bad" }, at);
    }
    put(step, id, code, slot);
  };

  /** Bu Darmi asked for an item: the opened drawer must hold it. */
  const open = (ask: string, code: number, slot: number) => {
    const at = scene.where({ slot });
    const target = spec.scheme === "bebas" ? drawerOf(state.placed, ask) : codeOf(spec.scheme, ask);
    if (code === target) {
      state.opened = [...state.opened, code];
      scene.layer.rack?.slots[slot]?.hop();
      const text = fill(labels.okAsk, { item: name(ask), d: code, why: why(ask) });
      return void finish(text, { drawers: [code], cells: [ask], tone: "good" }, at);
    }
    const other = contentAt(spec, state, code);
    const vars = { d: code, other: other === null ? "" : name(other), item: name(ask), why: why(ask) };
    mistake(fill(other === null ? labels.wrongAskEmpty : labels.wrongAsk, vars), { drawers: [code], cells: [], tone: "bad" }, at);
  };

  const clickSlot = (slot: number) => {
    if (!idle()) return;
    const code = state.offset + slot;
    match(flow.step())
      .with({ kind: "tata" }, (s) => place(s, code, slot))
      .with({ kind: "pesan" }, (s) => (s.ask !== undefined ? open(s.ask, code, slot) : toast(labels.drawerIdleCode, "info")))
      .with({ kind: "uji" }, () => toast(labels.drawerIdleUji, "info"))
      .exhaustive();
  };

  const page = (dir: -1 | 1) => {
    if (state.done) return;
    const w = scene.layer.plan?.W ?? 10;
    state.offset = Math.max(0, state.offset + dir * w);
    sync();
  };

  return { clickSlot, page };
}

export type Actions = ReturnType<typeof createActions>;

import { head } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { drawerOf, gapsOf } from "./rules";
import { codeOf, itemAt } from "./cabinet-codes";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill, itemText, whyText } from "./text";
import type { Labels, Scheme, Specification, TataStep, PesanStep } from "./types";
import type { StepDirection } from "../engine/types";

/** The scheme the tray's cells are coded by (triples are looked up on a table of pairs). */
export const trayScheme = (scheme: Scheme): Scheme => (scheme === "tripel" ? "zigzag" : scheme);

/** What a drawer holds: what was put in it first, or on a filled rack what the rule keeps there. */
export function contentAt(specification: Specification, state: SessionState, code: number) {
  const put = head(state.placed[code] ?? []);
  if (put !== undefined) return put;
  return specification.rack === "zigzag" || specification.rack === "tutup" ? itemAt(specification.scheme, code) : null;
}

/**
 * Clicks on the rack. During a delivery the drawer receives the item (free
 * placement refuses a filled drawer: two pairs in one drawer is a
 * collision; a rule demands its own drawer). During an order the drawer is
 * opened for Bu Darmi. The page buttons move the window of drawers.
 */
export function createActions(
  specification: Specification,
  labels: Labels,
  state: SessionState,
  flow: Flow,
  scene: Scene
) {
  const { layer, where } = scene;
  const {
    merge,
    floatOk,
    gapsInformation,
    tataDone,
    collide,
    wrongTata,
    okAsk,
    wrongAskEmpty,
    wrongAsk,
    drawerIdleCode,
    drawerIdleUji,
  } = labels;
  const { scheme } = specification;
  const { toast, mistake, good, finish, idle, synchronize } = flow;
  const name = (id: string) => itemText(labels, id);
  const why = (id: string) => whyText(labels, scheme, id, state.placed);

  const put = ({ items }: TataStep, id: string, code: number, slot: number) => {
    const inside = state.placed[code] ?? [];
    state.placed = { ...state.placed, [code]: [...inside, id] };
    if (scheme !== "tripel") state.cellCodes = { ...state.cellCodes, [id]: code };
    if (scheme === "bebas") state.gaps = gapsOf(state.placed);
    if (inside.length > 0) toast(fill(merge, { item: name(id), low: name(inside[0]), d: code }), "good");
    layer.rack?.slots[slot]?.hop();
    state.item += 1;
    const flash = { drawers: [code], cells: [id], tone: "good" as const };
    if (state.item < items.length) return good(where({ slot }), fill(floatOk, { d: code }), flash);
    const gaps = scheme === "bebas" && state.gaps > 0 ? fill(gapsInformation, { gaps: state.gaps }) : "";
    void finish(`${tataDone}${gaps ? ` ${gaps}` : ""}`, flash, where({ slot }));
  };

  const place = (step: TataStep, code: number, slot: number) => {
    const id = step.items[state.item];
    if (id === undefined) return;
    const at = where({ slot });
    const inside = state.placed[code] ?? [];
    if (scheme === "bebas" && inside.length > 0) {
      const text = fill(collide, { d: code, other: name(inside[0]), item: name(id) });
      return mistake(text, { drawers: [code], cells: [id, inside[0]], tone: "bad" }, at);
    }
    if (scheme !== "bebas" && code !== codeOf(scheme, id)) {
      const text = fill(wrongTata, { item: name(id), d: code, why: why(id) });
      return mistake(text, { drawers: [code], cells: [id], tone: "bad" }, at);
    }
    put(step, id, code, slot);
  };

  /** Bu Darmi asked for an item: the opened drawer must hold it. */
  const open = (ask: string, code: number, slot: number) => {
    const at = where({ slot });
    const target = scheme === "bebas" ? drawerOf(state.placed, ask) : codeOf(scheme, ask);
    if (code === target) {
      state.opened = [...state.opened, code];
      layer.rack?.slots[slot]?.hop();
      const text = fill(okAsk, { item: name(ask), d: code, why: why(ask) });
      return void finish(text, { drawers: [code], cells: [ask], tone: "good" }, at);
    }
    const other = contentAt(specification, state, code);
    const variables = { d: code, other: other === null ? "" : name(other), item: name(ask), why: why(ask) };
    mistake(
      fill(other === null ? wrongAskEmpty : wrongAsk, variables),
      { drawers: [code], cells: [], tone: "bad" },
      at
    );
  };

  const clickSlot = (slot: number) => {
    if (!idle()) return;
    const code = state.offset + slot;
    const whenTata = (tataStep: TataStep) => place(tataStep, code, slot);
    const whenPesan = ({ ask }: PesanStep) =>
      ask !== undefined ? open(ask, code, slot) : toast(drawerIdleCode, "info");
    const whenUji = () => toast(drawerIdleUji, "info");
    match(flow.step())
      .with({ kind: "tata" }, whenTata)
      .with({ kind: "pesan" }, whenPesan)
      .with({ kind: "uji" }, whenUji)
      .exhaustive();
  };

  const page = (direction: StepDirection) => {
    if (state.isDone) return;
    const width = layer.plan?.visibleDrawers ?? 10;
    state.offset = Math.max(0, state.offset + direction * width);
    synchronize();
  };

  return { clickSlot, page };
}

export type Actions = ReturnType<typeof createActions>;

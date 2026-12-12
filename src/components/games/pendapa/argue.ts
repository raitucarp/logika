import { find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { burst } from "../engine";
import { SLOTS } from "./layout";
import type { Ctx, Outcome } from "./outcome";
import { judgeSentence, sentenceKey } from "./rules";
import type { Tasks } from "./tasks";
import { fill } from "./text";

/**
 * Spoken sentences: lay three tiles in the lontar slots and strike the gong.
 * A row of names says nothing; a predicate tile is what turns names into a
 * statement, which the elders then weigh as an answer.
 */
export function createArgue(ctx: Ctx, out: Outcome, tasks: Tasks) {
  const { spec, labels, state, stage, scene } = ctx;
  const tiles = spec.tiles ?? [];
  const idle = () => !state.busy && !state.done && tasks.current()?.kind === "argue";
  const textOf = (id: string | null) => find(tiles, { id: id ?? "" })?.text ?? "";

  const tapTile = (id: string) => {
    if (!idle()) return;
    const at = state.slots.indexOf(id);
    const free = state.slots.indexOf(null);
    if (at < 0 && free < 0) return out.toast(labels.toastSlotsFull);
    state.slots = map(state.slots, (s, i) => (i === at ? null : at < 0 && i === free ? id : s));
    tasks.placeTiles();
  };

  const tapSlot = (i: number) => {
    if (!idle() || !state.slots[i]) return;
    state.slots = map(state.slots, (s, j) => (j === i ? null : s));
    tasks.placeTiles();
  };

  const tapGong = () => {
    const t = tasks.current();
    if (state.busy || state.done) return;
    if (t?.kind !== "argue") return out.toast(labels.toastNotNow);
    scene.gong?.strike();
    const said = join(map(state.slots, textOf), "  ");
    const verdict = judgeSentence(tiles, state.slots, t.accept);
    const why = t.why?.[sentenceKey(state.slots)];
    match(verdict)
      .with("short", () => out.toast(labels.argueShort))
      .with("noPred", () => void out.mistake(fill(labels.argueNoPred, { said })))
      .with("manyPred", () => void out.mistake(fill(labels.argueManyPred, { said })))
      .with("wrong", () => void out.mistake(why ?? fill(labels.argueWrong, { said })))
      .with("ok", () => {
        out.cheer(t.ok, SLOTS[1].clone().setY(0.6));
        SLOTS.forEach((p) => burst(stage, p.clone().setY(0.4), stage.palette.sage, 8));
        void tasks.advance();
      })
      .exhaustive();
  };

  /** Hover help for a tile: its own note, or what names and predicates do. */
  const tileNote = (id: string) => {
    const tile = find(tiles, { id });
    if (!tile) return "";
    return tile.note ?? (tile.kind === "pred" ? labels.hoverPred : labels.hoverName);
  };

  return { tapTile, tapSlot, tapGong, tileNote };
}

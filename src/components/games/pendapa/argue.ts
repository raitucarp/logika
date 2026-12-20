import { constant, find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { burst } from "../engine";
import type { Context, Outcome } from "./outcome";
import { judgeSentence, sentenceKey } from "./rules";
import type { Tasks } from "./tasks";
import { fill } from "./text";
import type * as THREE from "three";

/**
 * Spoken sentences: lay three tiles in the lontar slots and strike the gong.
 * A row of names says nothing; a predicate tile is what turns names into a
 * statement, which the elders then weigh as an answer.
 */
export function createArgue(context: Context, out: Outcome, tasks: Tasks) {
  const { current, placeTiles, advance } = tasks;
  const { toast, mistake, cheer } = out;
  const { specification, labels, state, stage, scene } = context;
  const tiles = specification.tiles ?? [];
  const idle = () => !state.isBusy && !state.isDone && current()?.kind === "argue";
  const textOf = (id: string | null) => find(tiles, { id: id ?? "" })?.text ?? "";

  const tapTile = (id: string) => {
    if (!idle()) return;
    const at = state.slots.indexOf(id);
    const free = state.slots.indexOf(null);
    if (at < 0 && free < 0) return toast(labels.toastSlotsFull);
    const placeTileInSlot = (slot: string | null, index: number) =>
      match(index)
        .when(constant(index === at), constant(null))
        .when(constant(at < 0 && index === free), constant(id))
        .otherwise(constant(slot));
    state.slots = map(state.slots, placeTileInSlot);
    placeTiles();
  };

  const tapSlot = (index: number) => {
    if (!idle() || !state.slots[index]) return;
    const clearTappedSlot = (slot: string | null, slotIndex: number) => (slotIndex === index ? null : slot);
    state.slots = map(state.slots, clearTappedSlot);
    placeTiles();
  };

  const tapGong = () => {
    const task = current();
    if (state.isBusy || state.isDone) return;
    if (task?.kind !== "argue") return toast(labels.toastNotNow);
    scene.gong?.strike();
    const said = join(map(state.slots, textOf), "  ");
    const verdict = judgeSentence(tiles, state.slots, task.accept);
    const why = task.why?.[sentenceKey(state.slots)];
    const whenShort = () => toast(labels.argueShort);
    const whenNoPredicate = () => void mistake(fill(labels.argueNoPredicate, { said }));
    const whenManyPredicates = () => void mistake(fill(labels.argueManyPredicates, { said }));
    const whenWrong = () => void mistake(why ?? fill(labels.argueWrong, { said }));
    const whenOk = () => {
      cheer(task.ok, scene.spots.slots[1].clone().setY(0.6));
      const celebrateSlot = (slot: THREE.Vector3) => burst(stage, slot.clone().setY(0.4), stage.palette.sage, 8);
      scene.spots.slots.forEach(celebrateSlot);
      void advance();
    };
    match(verdict)
      .with("short", whenShort)
      .with("noPred", whenNoPredicate)
      .with("manyPred", whenManyPredicates)
      .with("wrong", whenWrong)
      .with("ok", whenOk)
      .exhaustive();
  };

  /** Hover help for a tile: its own note, or what names and predicates do. */
  const tileNote = (id: string) => {
    const tile = find(tiles, { id });
    if (!tile) return "";
    return tile.note ?? (tile.kind === "pred" ? labels.hoverPredicate : labels.hoverName);
  };

  return { tapTile, tapSlot, tapGong, tileNote };
}

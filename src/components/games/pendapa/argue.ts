import { find, join, map } from "lodash-es";
import { match } from "ts-pattern";
import { burst } from "../engine";
import type { Ctx, Outcome } from "./outcome";
import { judgeSentence, sentenceKey } from "./rules";
import type { Tasks } from "./tasks";
import { fill } from "./text";

/**
 * Spoken sentences: lay three tiles in the lontar slots and strike the gong.
 * A row of names says nothing; a predicate tile is what turns names into a
 * statement, which the elders then weigh as an answer.
 */
export function createArgue(context: Ctx, out: Outcome, tasks: Tasks) {
  const { current, placeTiles, advance } = tasks;
  const { toast, mistake, cheer } = out;
  const { spec, labels, state, stage, scene } = context;
  const tiles = spec.tiles ?? [];
  const idle = () => !state.isBusy && !state.isDone && current()?.kind === "argue";
  const textOf = (id: string | null) => find(tiles, { id: id ?? "" })?.text ?? "";

  const tapTile = (id: string) => {
    if (!idle()) return;
    const at = state.slots.indexOf(id);
    const free = state.slots.indexOf(null);
    if (at < 0 && free < 0) return toast(labels.toastSlotsFull);
    state.slots = map(state.slots, (slot, index) => match(index)
      .when(() => index === at, () => null)
      .when(() => at < 0 && index === free, () => id)
      .otherwise(() => slot));
    placeTiles();
  };

  const tapSlot = (index: number) => {
    if (!idle() || !state.slots[index]) return;
    state.slots = map(state.slots, (slot, slotIndex) => (slotIndex === index ? null : slot));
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
    match(verdict)
      .with("short", () => toast(labels.argueShort))
      .with("noPred", () => void mistake(fill(labels.argueNoPred, { said })))
      .with("manyPred", () => void mistake(fill(labels.argueManyPred, { said })))
      .with("wrong", () => void mistake(why ?? fill(labels.argueWrong, { said })))
      .with("ok", () => {
        cheer(task.ok, scene.spots.slots[1].clone().setY(0.6));
        scene.spots.slots.forEach((slot) => burst(stage, slot.clone().setY(0.4), stage.palette.sage, 8));
        void advance();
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

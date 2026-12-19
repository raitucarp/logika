import { flatMap, last, map, some, take } from "lodash-es";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { membersOf } from "./rules";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels } from "./types";

/**
 * Amaq Jamil's temptation, the Hitung button. On finite rows he counts
 * every item aloud (the count is right but proves nothing the ropes did
 * not); on an endless row he counts 1, 2, 3, … and never finishes, which
 * costs Inaq Sinah's patience. Either way it is a count given in to.
 */
export function createCount(labels: Labels, state: SessionState, flow: Flow, scene: Scene, tween: Tweener) {
  const { wait } = tween;
  const { layer, palette } = scene;
  const { idle, sync, floatAt, mistake, toast } = flow;
  const { dots, countEndless, countFinite } = labels;
  const press = async () => {
    if (!idle()) return;
    const step = flow.step();
    const isEndless = step.kind === "aturan" || some(step.rows, (row) => "endless" in row && !!row.endless);
    Object.assign(state, { isBusy: true, yielded: state.yielded + 1, offerLeft: null, selected: null });
    layer.panel?.button("count")?.press();
    sync();
    const { rows } = layer;
    const slots = isEndless ? take(rows[0]?.slots ?? [], 4) : flatMap(rows, ({ slots }) => slots);
    const counted = map(slots, (slot, index) => ({ s: slot, n: isEndless ? index + 1 : rows.findIndex(({ slots }) => slots.includes(slot)) }));
    const tally: number[] = map(rows, () => 0);
    await counted.reduce(async (previous, { s, n }) => {
      await previous;
      if (state.isDone) return;
      const shown = isEndless ? n : (tally[n] += 1);
      floatAt(s.group.position.clone(), String(shown), palette.clay);
      await wait(0.28);
    }, Promise.resolve());
    if (isEndless) {
      floatAt((last(slots) ?? slots[0])?.group.position.clone() ?? null, dots, palette.clay);
      await wait(0.6);
    }
    if (state.isDone) return;
    state.isBusy = false;
    if (isEndless) return mistake(countEndless, null, null, true);
    const sizes = map(step.rows, (row) => membersOf(row).length);
    toast(fill(countFinite, { a: sizes[0] ?? 0, b: last(sizes) ?? 0 }), "info");
    sync();
  };
  return { press };
}

export type Count = ReturnType<typeof createCount>;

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
  const press = async () => {
    if (!flow.idle()) return;
    const step = flow.step();
    const endless = step.kind === "aturan" || some(step.rows, (r) => "endless" in r && !!r.endless);
    Object.assign(state, { busy: true, yielded: state.yielded + 1, offerLeft: null, selected: null });
    scene.layer.panel?.button("count")?.press();
    flow.sync();
    const rows = scene.layer.rows;
    const slots = endless ? take(rows[0]?.slots ?? [], 4) : flatMap(rows, (r) => r.slots);
    const counted = map(slots, (s, i) => ({ s, n: endless ? i + 1 : rows.findIndex((r) => r.slots.includes(s)) }));
    const tally: number[] = map(rows, () => 0);
    await counted.reduce(async (prev, { s, n }) => {
      await prev;
      if (state.done) return;
      const shown = endless ? n : (tally[n] += 1);
      flow.floatAt(s.group.position.clone(), String(shown), scene.palette.clay);
      await tween.wait(0.28);
    }, Promise.resolve());
    if (endless) {
      flow.floatAt((last(slots) ?? slots[0])?.group.position.clone() ?? null, labels.dots, scene.palette.clay);
      await tween.wait(0.6);
    }
    if (state.done) return;
    state.busy = false;
    if (endless) return flow.mistake(labels.countEndless, null, null, true);
    const sizes = map(step.rows, (r) => membersOf(r).length);
    flow.toast(fill(labels.countFinite, { a: sizes[0] ?? 0, b: last(sizes) ?? 0 }), "info");
    flow.sync();
  };
  return { press };
}

export type Count = ReturnType<typeof createCount>;

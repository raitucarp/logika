import { constant, flatMap, last, map, some, take } from "lodash-es";
import type { Tweener } from "../engine";
import type { Flow } from "./flow";
import { membersOf } from "./links";
import type { Scene } from "./scene";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, Row } from "./types";
import type { RowView } from "./rows";
import type * as THREE from "three";

type Toward = "up" | "down";

interface Slot {
  id: string;
  group: THREE.Group;
  anchor: (toward: Toward) => THREE.Vector3;
  setText: (text: string) => void;
  setRing: (color: string | null) => void;
  setMark: (text: string | null) => void;
  hop: () => number;
  pose: (isHot: boolean, deltaSeconds: number) => void;
}

interface NumberSlotResult {
  slot: Slot;
  number: number;
}

const isEndlessRow = (row: Row) => "endless" in row && !!row.endless;
const readSlots = ({ slots }: RowView) => slots;
const createSize = (row: Row) => membersOf(row).length;

/**
 * Amaq Jamil's temptation, the Hitung button. On finite rows he counts
 * every item aloud (the count is right but proves nothing the ropes did
 * not); on an endless row he counts 1, 2, 3, … and never finishes, which
 * costs Inaq Sinah's patience. Either way it is a count given in to.
 */
export function createCount(labels: Labels, state: SessionState, flow: Flow, scene: Scene, tween: Tweener) {
  const { wait } = tween;
  const { layer, palette } = scene;
  const { idle, synchronize, floatAt, mistake, toast } = flow;
  const { dots, countEndless, countFinite } = labels;
  const press = async () => {
    if (!idle()) return;
    const step = flow.step();
    const isEndless = step.kind === "aturan" || some(step.rows, isEndlessRow);
    Object.assign(state, { isBusy: true, yielded: state.yielded + 1, offerLeft: null, selected: null });
    layer.panel?.button("count")?.press();
    synchronize();
    const { rows } = layer;
    const slots = isEndless ? take(rows[0]?.slots ?? [], 4) : flatMap(rows, readSlots);
    const numberSlot = (slot: Slot, index: number): NumberSlotResult => {
      const isInSlots = ({ slots }: RowView): boolean => slots.includes(slot);
      return { slot, number: isEndless ? index + 1 : rows.findIndex(isInSlots) };
    };
    const counted = map(slots, numberSlot);
    const tally: number[] = map(rows, constant(0));
    const countSlotAloud = async (previous: Promise<void>, { slot, number }: NumberSlotResult) => {
      await previous;
      if (state.isDone) return;
      const shown = isEndless ? number : (tally[number] += 1);
      floatAt(slot.group.position.clone(), String(shown), palette.clay);
      await wait(0.28);
    };
    await counted.reduce(countSlotAloud, Promise.resolve());
    if (isEndless) {
      floatAt((last(slots) ?? slots[0])?.group.position.clone() ?? null, dots, palette.clay);
      await wait(0.6);
    }
    if (state.isDone) return;
    state.isBusy = false;
    if (isEndless) return mistake(countEndless, null, null, true);
    const sizes = map(step.rows, createSize);
    toast(fill(countFinite, { a: sizes[0] ?? 0, b: last(sizes) ?? 0 }), "info");
    synchronize();
  };
  return { press };
}

export type Count = ReturnType<typeof createCount>;

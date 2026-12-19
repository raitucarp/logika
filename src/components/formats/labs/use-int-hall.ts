"use client";

import { useMemo, useState } from "react";
import { clamp, countBy, filter, join, map, size as countOf } from "lodash-es";
import type { IntBoatSlip, IntHallConfig, IntSlip } from "@/data/schema/integers-lab";
import { fill } from "./inv-math";
import { balanceOf, boxText, pairText, signed, slip } from "./int-math";
import { balances } from "./int-hall-layout";
import type { HallView } from "./int-hall-motion";

interface HallState {
  /** Index of the next slip of the day's queue. */
  readonly idx: number;
  /** A slip written by hand with the steppers (it replaces the queue's slip on the table). */
  readonly draft: IntSlip | null;
  readonly filed: IntBoatSlip[];
  readonly picked: number | null;
}

const START: HallState = { idx: 0, draft: null, filed: [], picked: null };

/** The slip on the table: the hand-written one, else the queue's next one, else an empty slip. */
export function slipOnTable(config: IntHallConfig, s: Pick<HallState, "idx" | "draft">): IntBoatSlip {
  if (s.draft) return { id: `draft-${s.idx}`, boat: config.customBoat, ...s.draft };
  return config.queue[s.idx] ?? { id: `blank-${s.idx}`, boat: config.customBoat, masuk: 0, keluar: 0 };
}

/** The 3D hall's state: the slip on the table, the slips filed into Mbah Sumi's boxes, and the clicked box. */
export function useIntHall(config: IntHallConfig) {
  const [state, setState] = useState<HallState>(START);
  const current = slipOnTable(config, state);
  const counts = useMemo(() => {
    const byBox = countBy(state.filed, (s) => balanceOf(s));
    return map(balances(config.max), (d) => byBox[d] ?? 0);
  }, [state.filed, config.max]);
  const view: HallView = useMemo(
    () => ({ current: slip(current.masuk, current.keluar), counts, picked: state.picked }),
    [current.masuk, current.keluar, counts, state.picked]
  );

  const file = () =>
    setState((s) => {
      const on = slipOnTable(config, s);
      return { ...s, filed: [...s.filed, on], idx: s.draft ? s.idx : s.idx + 1, draft: null };
    });
  const setField = (field: keyof IntSlip, v: number) =>
    setState((s) => {
      const on = slipOnTable(config, s);
      return { ...s, draft: { masuk: on.masuk, keluar: on.keluar, [field]: clamp(v, 0, config.max) } };
    });
  const pick = (d: number) => setState((s) => ({ ...s, picked: s.picked === d ? null : d }));
  const reset = () => setState(START);

  const last = state.filed[countOf(state.filed) - 1];
  const filedLine = last ? fill(config.filedLine, { boat: last.boat, pair: pairText(last), box: boxText(last) }) : null;
  const pickedLine = useMemo(() => {
    if (state.picked === null) return null;
    const d = state.picked;
    const inBox = filter(state.filed, (s) => balanceOf(s) === d);
    const box = boxText(slip(Math.max(d, 0), Math.max(-d, 0)));
    if (countOf(inBox) === 0) return fill(config.pickedEmpty, { box });
    const list = join(map(inBox, (s) => `${s.boat} ${pairText(s)}`), ", ");
    return fill(config.pickedLine, { box, balance: signed(d, true), list });
  }, [state.picked, state.filed, config]);

  const isDone = !state.draft && state.idx >= countOf(config.queue);
  return { current, view, filedLine, pickedLine, isDone, file, setField, pick, reset };
}

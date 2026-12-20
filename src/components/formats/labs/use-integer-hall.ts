"use client";

import { useMemo, useState } from "react";
import { clamp, countBy, filter, join, map, size as countOf } from "lodash-es";
import type { IntegerBoatSlip, IntegerHallConfiguration, IntegerSlip } from "@/data/schema/integers-lab";
import { fill } from "./inverse-math-text";
import { balanceOf, boxText, pairText, signed, slip } from "./integer-math";
import { balances } from "./integer-hall-layout";
import type { HallView } from "./integer-hall-motion";

interface HallState {
  /** Index of the next slip of the day's queue. */
  readonly queueIndex: number;
  /** A slip written by hand with the steppers (it replaces the queue's slip on the table). */
  readonly draft: IntegerSlip | null;
  readonly filed: IntegerBoatSlip[];
  readonly picked: number | null;
}

const START: HallState = { queueIndex: 0, draft: null, filed: [], picked: null };

type HallStateChoice = Pick<HallState, "queueIndex" | "draft">;

/** The slip on the table: the hand-written one, else the queue's next one, else an empty slip. */
export function slipOnTable(configuration: IntegerHallConfiguration, hallState: HallStateChoice): IntegerBoatSlip {
  if (hallState.draft)
    return { id: `draft-${hallState.queueIndex}`, boat: configuration.customBoat, ...hallState.draft };
  return (
    configuration.queue[hallState.queueIndex] ?? {
      id: `blank-${hallState.queueIndex}`,
      boat: configuration.customBoat,
      masuk: 0,
      keluar: 0,
    }
  );
}

/** The 3D hall's state: the slip on the table, the slips filed into Mbah Sumi's boxes, and the clicked box. */
export function useIntegerHall(configuration: IntegerHallConfiguration) {
  const [state, setState] = useState<HallState>(START);
  const current = slipOnTable(configuration, state);
  const counts = useMemo(() => {
    const readBalance = (slip: IntegerBoatSlip) => balanceOf(slip);
    const byBox = countBy(state.filed, readBalance);
    const countSlipsInBox = (balance: number) => byBox[balance] ?? 0;
    return map(balances(configuration.max), countSlipsInBox);
  }, [state.filed, configuration.max]);
  const view: HallView = useMemo(
    () => ({ current: slip(current.masuk, current.keluar), counts, picked: state.picked }),
    [current.masuk, current.keluar, counts, state.picked]
  );

  const file = () => {
    const fileSlip = (previous: HallState) => {
      const on = slipOnTable(configuration, previous);
      return {
        ...previous,
        filed: [...previous.filed, on],
        queueIndex: previous.draft ? previous.queueIndex : previous.queueIndex + 1,
        draft: null,
      };
    };
    return setState(fileSlip);
  };
  const setField = (field: keyof IntegerSlip, crateCount: number) => {
    const draftSlip = (previous: HallState) => {
      const on = slipOnTable(configuration, previous);
      return {
        ...previous,
        draft: { masuk: on.masuk, keluar: on.keluar, [field]: clamp(crateCount, 0, configuration.max) },
      };
    };
    return setState(draftSlip);
  };
  const pick = (balance: number) => {
    const updatePicked = (previous: HallState) => ({
      ...previous,
      picked: previous.picked === balance ? null : balance,
    });
    return setState(updatePicked);
  };
  const reset = () => setState(START);

  const last = state.filed[countOf(state.filed) - 1];
  const filedLine = last
    ? fill(configuration.filedLine, { boat: last.boat, pair: pairText(last), box: boxText(last) })
    : null;
  const pickedLine = useMemo(() => {
    if (state.picked === null) return null;
    const picked = state.picked;
    const isInPickedBox = (slip: IntegerBoatSlip) => balanceOf(slip) === picked;
    const inBox = filter(state.filed, isInPickedBox);
    const box = boxText(slip(Math.max(picked, 0), Math.max(-picked, 0)));
    if (countOf(inBox) === 0) return fill(configuration.pickedEmpty, { box });
    const describeSlip = (slip: IntegerBoatSlip) => `${slip.boat} ${pairText(slip)}`;
    const list = join(map(inBox, describeSlip), ", ");
    return fill(configuration.pickedLine, { box, balance: signed(picked, true), list });
  }, [state.picked, state.filed, configuration]);

  const isDone = !state.draft && state.queueIndex >= countOf(configuration.queue);
  return { current, view, filedLine, pickedLine, isDone, file, setField, pick, reset };
}

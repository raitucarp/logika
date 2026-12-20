"use client";

import { useState } from "react";
import { filter, find, keys, omit, size } from "lodash-es";
import type { RedArgument, RedBinId } from "@/data/schema/reduction-lab";
import { binOf } from "./red-math";

interface BenchState {
  readonly placed: Record<string, RedBinId>;
  readonly chosen: string | null;
  readonly hot: RedBinId | null;
}

/** Wak Dolah's direction bench: which slip lies in which bin, which slip is open, and the score. */
export function useRedBench(redArguments: RedArgument[]) {
  const [state, setState] = useState<BenchState>({ placed: {}, chosen: redArguments[0]?.id ?? null, hot: null });
  const place = (id: string, bin: RedBinId) => {
    const placeSlip = ({ placed }: BenchState) => ({ placed: { ...placed, [id]: bin }, chosen: id, hot: null });
    return setState(placeSlip);
  };
  const unplace = (id: string) => {
    const updatePlacedAndChosen = (previous: BenchState) => ({
      ...previous,
      placed: omit(previous.placed, id),
      chosen: id,
    });
    return setState(updatePlacedAndChosen);
  };
  const choose = (id: string) => {
    const updateChosen = (previous: BenchState) => ({ ...previous, chosen: id });
    return setState(updateChosen);
  };
  const setHot = (hot: RedBinId | null) => {
    const highlightBin = (previous: BenchState) => (previous.hot === hot ? previous : { ...previous, hot });
    return setState(highlightBin);
  };
  const reset = () => setState({ placed: {}, chosen: redArguments[0]?.id ?? null, hot: null });

  const isRight = (argument: RedArgument) => state.placed[argument.id] === binOf(argument);
  const isPlacedArgument = ({ id }: RedArgument) => state.placed[id] !== undefined;
  const placedArguments = filter(redArguments, isPlacedArgument);
  const isUnplacedArgument = ({ id }: RedArgument) => state.placed[id] === undefined;
  return {
    state,
    tray: filter(redArguments, isUnplacedArgument),
    inBin: (bin: RedBinId) => {
      const isArgumentInBin = ({ id }: RedArgument) => state.placed[id] === bin;
      return filter(redArguments, isArgumentInBin);
    },
    chosen: find(redArguments, { id: state.chosen ?? "" }) ?? null,
    isRight,
    score: {
      right: size(filter(placedArguments, isRight)),
      placed: size(keys(state.placed)),
      total: size(redArguments),
    },
    place,
    unplace,
    choose,
    setHot,
    reset,
  };
}

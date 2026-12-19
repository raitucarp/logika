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
export function useRedBench(args: RedArgument[]) {
  const [state, setState] = useState<BenchState>({ placed: {}, chosen: args[0]?.id ?? null, hot: null });
  const place = (id: string, bin: RedBinId) => setState(({ placed }) => ({ placed: { ...placed, [id]: bin }, chosen: id, hot: null }));
  const unplace = (id: string) => setState((s) => ({ ...s, placed: omit(s.placed, id), chosen: id }));
  const choose = (id: string) => setState((s) => ({ ...s, chosen: id }));
  const setHot = (hot: RedBinId | null) => setState((s) => (s.hot === hot ? s : { ...s, hot }));
  const reset = () => setState({ placed: {}, chosen: args[0]?.id ?? null, hot: null });

  const isRight = (a: RedArgument) => state.placed[a.id] === binOf(a);
  const placedArgs = filter(args, ({ id }) => state.placed[id] !== undefined);
  return {
    state,
    tray: filter(args, ({ id }) => state.placed[id] === undefined),
    inBin: (bin: RedBinId) => filter(args, ({ id }) => state.placed[id] === bin),
    chosen: find(args, { id: state.chosen ?? "" }) ?? null,
    isRight,
    score: { right: size(filter(placedArgs, isRight)), placed: size(keys(state.placed)), total: size(args) },
    place,
    unplace,
    choose,
    setHot,
    reset,
  };
}

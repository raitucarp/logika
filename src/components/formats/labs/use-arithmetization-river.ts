"use client";

import { useMemo, useState } from "react";
import { match } from "ts-pattern";
import type { ArithmetizationRiverConfiguration } from "@/data/schema/arithmetic-reflections-lab";
import { fill } from "./inverse-math-text";
import { signed } from "./integer-math";
import type { RaftKey } from "./arithmetization-river-rafts";
import type { RiverView } from "./arithmetization-river-motion";
import { naturalNumber } from "./arithmetization-sets";
import { encodePair } from "./arithmetization-keys";
import { nodeTex } from "./arithmetization-tex";
import { constant } from "lodash-es";

interface RiverState {
  readonly crates: number;
  readonly floats: number;
  readonly picked: RaftKey | null;
  /** The last thing done was a sack and a float together. */
  readonly isPaired: boolean;
}

const START: RiverState = { crates: 0, floats: 0, picked: null, isPaired: false };

type Definition = "kuratowski" | "swapped";

/** The pair ⟨a, b⟩ of naturals as the set `def` makes of it, written out (equal members collapse). */
const pairSetTex = (definition: Definition, first: number, second: number) =>
  nodeTex(
    { kind: "set", members: encodePair(definition, naturalNumber(first), naturalNumber(second)) },
    {
      integerName: "",
      rationalName: "",
      integerClass: "",
      mirrorClass: "",
      rationalClass: "",
      realOf: "",
      realNameOf: "",
    }
  );

/**
 * The river lab: the same cargo goes on both rafts. Tukang Ulu records it as the class of ⟨sacks, floats⟩ =
 * {{sacks}, {sacks, floats}}, Tukang Ilir as the class of ‖sacks, floats‖ = {{floats}, {sacks, floats}}: other sets,
 * yet both rafts sink by the same net load.
 */
export function useArithmetizationRiver(configuration: ArithmetizationRiverConfiguration) {
  const [state, setState] = useState<RiverState>(START);
  const level = state.crates - state.floats;

  const view: RiverView = useMemo(
    () => ({
      crates: state.crates,
      floats: state.floats,
      picked: state.picked,
      tags: {
        ulu: fill(configuration.uluTag, { record: `[${state.crates}, ${state.floats}]` }),
        ilir: fill(configuration.ilirTag, { record: `‖${state.crates}, ${state.floats}‖` }),
        gauge: fill(configuration.gaugeTag, { level: signed(level, true) }),
      },
    }),
    [
      state.crates,
      state.floats,
      state.picked,
      level,
      configuration.uluTag,
      configuration.ilirTag,
      configuration.gaugeTag,
    ]
  );
  const whenOne = () => fill(configuration.sinkLine, { level });
  const whenMinusOne = () => fill(configuration.riseLine, { level: -level });

  const levelLine = match(Math.sign(level))
    .with(1, whenOne)
    .with(-1, whenMinusOne)
    .otherwise(constant(configuration.evenLine));
  const planLine = match(state.picked)
    .with("ulu", constant(configuration.uluPlan))
    .with("ilir", constant(configuration.ilirPlan))
    .otherwise(constant(null));

  const isCrateFull = state.crates >= configuration.max;
  const isFloatFull = state.floats >= configuration.max;

  const add = (crateChange: number, floatChange: number) => {
    const updateState = (previous: RiverState) => {
      const crates = previous.crates + crateChange;
      const floats = previous.floats + floatChange;
      if (crates > configuration.max || floats > configuration.max) return previous;
      return { ...previous, crates, floats, isPaired: crateChange > 0 && floatChange > 0 };
    };
    return setState(updateState);
  };

  return {
    ...state,
    view,
    isCrateFull,
    isFloatFull,
    isPairFull: isCrateFull || isFloatFull,
    uluLine: fill(configuration.uluLine, {
      a: state.crates,
      b: state.floats,
      set: pairSetTex("kuratowski", state.crates, state.floats),
    }),
    ilirLine: fill(configuration.ilirLine, {
      a: state.crates,
      b: state.floats,
      set: pairSetTex("swapped", state.crates, state.floats),
    }),
    levelLine,
    planLine,
    addCrate: () => add(1, 0),
    addFloat: () => add(0, 1),
    addPair: () => add(1, 1),
    pick: (key: RaftKey) => {
      const updatePicked = (previous: RiverState) => ({ ...previous, picked: previous.picked === key ? null : key });
      return setState(updatePicked);
    },
    reset: () => setState(START),
  };
}

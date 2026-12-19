"use client";

import { useMemo, useState } from "react";
import { match } from "ts-pattern";
import type { ArfRiverConfig } from "@/data/schema/arith-reflections-lab";
import { fill } from "./inv-math";
import { signed } from "./int-math";
import type { RaftKey } from "./arf-river-rafts";
import type { RiverView } from "./arf-river-motion";
import { encodePair, natN } from "./arf-sets";
import { nodeTex } from "./arf-tex";

interface RiverState {
  readonly crates: number;
  readonly floats: number;
  readonly picked: RaftKey | null;
  /** The last thing done was a sack and a float together. */
  readonly isPaired: boolean;
}

const START: RiverState = { crates: 0, floats: 0, picked: null, isPaired: false };

/** The pair ⟨a, b⟩ of naturals as the set `def` makes of it, written out (equal members collapse). */
const pairSetTex = (def: "kuratowski" | "swapped", a: number, b: number) =>
  nodeTex({ kind: "set", members: encodePair(def, natN(a), natN(b)) }, { intName: "", ratName: "", intClass: "", mirrorClass: "", ratClass: "", realOf: "", realNameOf: "" });

/**
 * The river lab: the same cargo goes on both rafts. Tukang Ulu records it as the class of ⟨sacks, floats⟩ =
 * {{sacks}, {sacks, floats}}, Tukang Ilir as the class of ‖sacks, floats‖ = {{floats}, {sacks, floats}}: other sets,
 * yet both rafts sink by the same net load.
 */
export function useArfRiver(config: ArfRiverConfig) {
  const [s, setS] = useState<RiverState>(START);
  const level = s.crates - s.floats;

  const view: RiverView = useMemo(
    () => ({
      crates: s.crates,
      floats: s.floats,
      picked: s.picked,
      tags: {
        ulu: fill(config.uluTag, { record: `[${s.crates}, ${s.floats}]` }),
        ilir: fill(config.ilirTag, { record: `‖${s.crates}, ${s.floats}‖` }),
        gauge: fill(config.gaugeTag, { level: signed(level, true) }),
      },
    }),
    [s.crates, s.floats, s.picked, level, config.uluTag, config.ilirTag, config.gaugeTag]
  );

  const levelLine = match(Math.sign(level))
    .with(1, () => fill(config.sinkLine, { level }))
    .with(-1, () => fill(config.riseLine, { level: -level }))
    .otherwise(() => config.evenLine);
  const planLine = match(s.picked)
    .with("ulu", () => config.uluPlan)
    .with("ilir", () => config.ilirPlan)
    .otherwise(() => null);

  const isCrateFull = s.crates >= config.max;
  const isFloatFull = s.floats >= config.max;

  const add = (dc: number, df: number) =>
    setS((p) => {
      const crates = p.crates + dc;
      const floats = p.floats + df;
      if (crates > config.max || floats > config.max) return p;
      return { ...p, crates, floats, isPaired: dc > 0 && df > 0 };
    });

  return {
    ...s,
    view,
    isCrateFull,
    isFloatFull,
    isPairFull: isCrateFull || isFloatFull,
    uluLine: fill(config.uluLine, { a: s.crates, b: s.floats, set: pairSetTex("kuratowski", s.crates, s.floats) }),
    ilirLine: fill(config.ilirLine, { a: s.crates, b: s.floats, set: pairSetTex("swapped", s.crates, s.floats) }),
    levelLine,
    planLine,
    addCrate: () => add(1, 0),
    addFloat: () => add(0, 1),
    addPair: () => add(1, 1),
    pick: (k: RaftKey) => setS((p) => ({ ...p, picked: p.picked === k ? null : k })),
    reset: () => setS(START),
  };
}

"use client";

import { useMemo, useState } from "react";
import { find } from "lodash-es";
import { match } from "ts-pattern";
import type { CutCheckConfig } from "@/data/schema/cuts-lab";
import { checkCut, ruleSet } from "./cut-check";
import { parseFrac } from "./cut-frac";
import { bigger, member } from "./cut-set";

export type CutFocus = "one" | "two" | "three";

/** The checker's state: which proposed set, which test's witnesses are drawn, and the fraction typed in the probe. */
export function useCutCheck(config: CutCheckConfig) {
  const [ruleId, setRuleId] = useState(config.rules[0]?.id ?? "");
  const [picked, setPicked] = useState<CutFocus | null>(null);
  const [probeText, setProbeText] = useState("");
  const rule = find(config.rules, { id: ruleId }) ?? config.rules[0];
  const set = useMemo(() => (rule ? ruleSet(rule) : []), [rule]);
  const result = useMemo(() => checkCut(set), [set]);
  /** Until a test is clicked, the first failing test (or the third) shows its witnesses. */
  const focus: CutFocus =
    picked ??
    match(result)
      .when(({ one }) => !one.isOk, () => "one" as const)
      .when(({ two }) => !two.isOk, () => "two" as const)
      .otherwise(() => "three" as const);
  const probe = parseFrac(probeText);
  const probeState = match({ probe, hasText: probeText.trim() !== "" })
    .with({ hasText: false }, () => null)
    .with({ probe: null }, () => ({ kind: "bad" as const, q: null, up: null }))
    .otherwise(({ probe: q }) => {
      if (!q) return null;
      if (!member(set, q)) return { kind: "out" as const, q, up: null };
      const up = bigger(set, q);
      return up ? { kind: "in" as const, q, up } : { kind: "top" as const, q, up: null };
    });

  return {
    rule,
    set,
    result,
    focus,
    probeText,
    probeState,
    pickRule: (id: string) => {
      setRuleId(id);
      setPicked(null);
    },
    setFocus: setPicked,
    typeProbe: setProbeText,
  };
}

"use client";

import { useMemo, useState } from "react";
import { constant, find } from "lodash-es";
import { match } from "ts-pattern";
import type { CutCheckConfiguration } from "@/data/schema/cuts-lab";
import { checkCut, ruleSet } from "./cut-check";
import { parseFraction } from "./cut-fraction";
import { bigger, member } from "./cut-set";
import type { Fraction } from "./cut-fraction";

type CheckCut = ReturnType<typeof checkCut>;

interface OtherwiseProbeStateInput {
  probe: Fraction | null;
}

export type CutFocus = "one" | "two" | "three";

const isFirstTestFailing = ({ one }: CheckCut) => !one.isOk;
const whenFirstTestFails = () => "one" as const;
const isSecondTestFailing = ({ two }: CheckCut) => !two.isOk;
const whenSecondTestFails = () => "two" as const;
const otherwiseThirdTest = () => "three" as const;
const whenWithoutProbe = () => ({ kind: "bad" as const, fraction: null, up: null });

/** The checker's state: which proposed set, which test's witnesses are drawn, and the fraction typed in the probe. */
export function useCutCheck(configuration: CutCheckConfiguration) {
  const [ruleId, setRuleId] = useState(configuration.rules[0]?.id ?? "");
  const [picked, setPicked] = useState<CutFocus | null>(null);
  const [probeText, setProbeText] = useState("");
  const rule = find(configuration.rules, { id: ruleId }) ?? configuration.rules[0];
  const set = useMemo(() => (rule ? ruleSet(rule) : []), [rule]);
  const result = useMemo(() => checkCut(set), [set]);
  /** Until a test is clicked, the first failing test (or the third) shows its witnesses. */
  const focus: CutFocus =
    picked ??
    match(result)
      .when(isFirstTestFailing, whenFirstTestFails)
      .when(isSecondTestFailing, whenSecondTestFails)
      .otherwise(otherwiseThirdTest);
  const probe = parseFraction(probeText);
  const otherwiseProbeState = ({ probe: fraction }: OtherwiseProbeStateInput) => {
    if (!fraction) return null;
    if (!member(set, fraction)) return { kind: "out" as const, fraction, up: null };
    const up = bigger(set, fraction);
    return up ? { kind: "in" as const, fraction, up } : { kind: "top" as const, fraction, up: null };
  };
  const probeState = match({ probe, hasText: probeText.trim() !== "" })
    .with({ hasText: false }, constant(null))
    .with({ probe: null }, whenWithoutProbe)
    .otherwise(otherwiseProbeState);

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

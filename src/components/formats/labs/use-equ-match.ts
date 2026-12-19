"use client";

import { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { EquLink, EquMatchConfig } from "@/data/schema/equinumerosity-lab";
import { judgeLinks, judgeRule, layInOrder, toggleLink, type MatchReport, type RuleReport } from "./equ-math";

export type MatchMode = "finite" | "infinite";

interface MatchState {
  readonly mode: MatchMode;
  readonly finiteId: string;
  readonly infiniteId: string;
  readonly ruleId: string;
  readonly links: EquLink[];
  readonly chosen: string | null;
}

/** The matching bench: hand-laid links between finite rows, or a chosen rule between endless rows. */
export function useEquMatch(config: EquMatchConfig) {
  const [state, setState] = useState<MatchState>(() => ({
    mode: "finite",
    finiteId: config.finite[0]?.id ?? "",
    infiniteId: config.infinite[0]?.id ?? "",
    ruleId: config.infinite[0]?.rules[0]?.id ?? "",
    links: config.finite[0]?.links ?? [],
    chosen: null,
  }));
  const finite = find(config.finite, { id: state.finiteId }) ?? config.finite[0];
  const infinite = find(config.infinite, { id: state.infiniteId }) ?? config.infinite[0];
  const rule = find(infinite?.rules ?? [], { id: state.ruleId }) ?? infinite?.rules[0];

  const report: MatchReport = useMemo(
    () => judgeLinks(map(finite?.left ?? [], "id"), map(finite?.right ?? [], "id"), state.links),
    [finite, state.links]
  );
  const ruleReport: RuleReport | null = useMemo(
    () => (infinite && rule ? judgeRule(infinite.from, infinite.to, rule) : null),
    [infinite, rule]
  );

  const setMode = (mode: MatchMode) => setState((s) => ({ ...s, mode, chosen: null }));
  const pickFinite = (id: string) =>
    setState((s) => ({ ...s, finiteId: id, links: find(config.finite, { id })?.links ?? [], chosen: null }));
  const pickInfinite = (id: string) =>
    setState((s) => ({ ...s, infiniteId: id, ruleId: find(config.infinite, { id })?.rules[0]?.id ?? "" }));
  const pickRule = (id: string) => setState((s) => ({ ...s, ruleId: id }));
  const chooseLeft = (id: string) => setState((s) => ({ ...s, chosen: s.chosen === id ? null : id }));
  const chooseRight = (id: string) =>
    setState((s) => (s.chosen === null ? s : { ...s, links: toggleLink(s.links, s.chosen, id) }));
  const lay = () =>
    setState((s) => ({ ...s, chosen: null, links: layInOrder(map(finite?.left ?? [], "id"), map(finite?.right ?? [], "id")) }));
  const clear = () => setState((s) => ({ ...s, links: [], chosen: null }));

  return { state, finite, infinite, rule, report, ruleReport, setMode, pickFinite, pickInfinite, pickRule, chooseLeft, chooseRight, lay, clear };
}

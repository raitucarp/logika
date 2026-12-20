"use client";

import { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { EquinumerosityLink, EquinumerosityMatchConfiguration } from "@/data/schema/equinumerosity-lab";
import { judgeRule, type RuleReport } from "./equinumerosity-math";
import { judgeLinks, layInOrder, toggleLink, type MatchReport } from "./equinumerosity-links";

export type MatchMode = "finite" | "infinite";

interface MatchState {
  readonly mode: MatchMode;
  readonly finiteId: string;
  readonly infiniteId: string;
  readonly ruleId: string;
  readonly links: EquinumerosityLink[];
  readonly chosen: string | null;
}

const updateLinksAndChosen = (previous: MatchState) => ({ ...previous, links: [], chosen: null });

/** The matching bench: hand-laid links between finite rows, or a chosen rule between endless rows. */
export function useEquinumerosityMatch(configuration: EquinumerosityMatchConfiguration) {
  const createInitialState = (): MatchState => ({
    mode: "finite",
    finiteId: configuration.finite[0]?.id ?? "",
    infiniteId: configuration.infinite[0]?.id ?? "",
    ruleId: configuration.infinite[0]?.rules[0]?.id ?? "",
    links: configuration.finite[0]?.links ?? [],
    chosen: null,
  });
  const [state, setState] = useState<MatchState>(createInitialState);
  const finite = find(configuration.finite, { id: state.finiteId }) ?? configuration.finite[0];
  const infinite = find(configuration.infinite, { id: state.infiniteId }) ?? configuration.infinite[0];
  const rule = find(infinite?.rules ?? [], { id: state.ruleId }) ?? infinite?.rules[0];

  const report: MatchReport = useMemo(
    () => judgeLinks(map(finite?.left ?? [], "id"), map(finite?.right ?? [], "id"), state.links),
    [finite, state.links]
  );
  const ruleReport: RuleReport | null = useMemo(
    () => (infinite && rule ? judgeRule(infinite.from, infinite.to, rule) : null),
    [infinite, rule]
  );

  const setMode = (mode: MatchMode) => {
    const updateModeAndChosen = (previous: MatchState) => ({ ...previous, mode, chosen: null });
    return setState(updateModeAndChosen);
  };
  const pickFinite = (id: string) => {
    const chooseFiniteRows = (previous: MatchState) => ({
      ...previous,
      finiteId: id,
      links: find(configuration.finite, { id })?.links ?? [],
      chosen: null,
    });
    return setState(chooseFiniteRows);
  };
  const pickInfinite = (id: string) => {
    const updateInfiniteIdAndRuleId = (previous: MatchState) => ({
      ...previous,
      infiniteId: id,
      ruleId: find(configuration.infinite, { id })?.rules[0]?.id ?? "",
    });
    return setState(updateInfiniteIdAndRuleId);
  };
  const pickRule = (id: string) => {
    const updateRuleId = (previous: MatchState) => ({ ...previous, ruleId: id });
    return setState(updateRuleId);
  };
  const chooseLeft = (id: string) => {
    const updateChosen = (previous: MatchState) => ({ ...previous, chosen: previous.chosen === id ? null : id });
    return setState(updateChosen);
  };
  const chooseRight = (id: string) => {
    const linkChosenMember = (previous: MatchState) =>
      previous.chosen === null ? previous : { ...previous, links: toggleLink(previous.links, previous.chosen, id) };
    return setState(linkChosenMember);
  };
  const lay = () => {
    const updateChosenAndLinks = (previous: MatchState) => ({
      ...previous,
      chosen: null,
      links: layInOrder(map(finite?.left ?? [], "id"), map(finite?.right ?? [], "id")),
    });
    return setState(updateChosenAndLinks);
  };
  const clear = () => setState(updateLinksAndChosen);

  return {
    state,
    finite,
    infinite,
    rule,
    report,
    ruleReport,
    setMode,
    pickFinite,
    pickInfinite,
    pickRule,
    chooseLeft,
    chooseRight,
    lay,
    clear,
  };
}

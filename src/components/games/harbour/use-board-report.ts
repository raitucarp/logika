import { useEffect } from "react";
import { compact, find, isEmpty, map } from "lodash-es";
import type { FormulaMember } from "@/components/game-kit/hud/FormulaMembers";
import type { FormulaRow } from "@/components/game-kit/hud/FormulaPanel";
import { nameOf } from "../dermaga/rules";
import { chosenNoteOf } from "./HarbourTags";
import type { Labels, Where } from "../dermaga/types";
import type { HarbourRules, HarbourState, HarbourWarehouse } from "./play/harbour-types";

/** What the formula panel beside the board shows: every warehouse's set, and what the chosen crate holds. */
export interface BoardReport {
  readonly rows: readonly FormulaRow[];
  readonly chosen: readonly FormulaMember[] | null;
  /** What the chosen crate holds and what to do with it, in words. */
  readonly chosenNote: string | null;
}

export type BoardReader = (report: BoardReport) => void;

export const membersIn = (labels: Labels) => (items: readonly string[]) => {
  const named = nameOf(labels);
  const memberOf = (id: string): FormulaMember => ({ id, name: named(id) });
  return map(items, memberOf);
};

export const propertiesOf = (where: Where | undefined): readonly string[] => {
  if (!where) return [];
  return where.tags ?? compact([where.number]);
};

/** Reports the board to the panel outside the canvas whenever what it would show changes. */
export function useBoardReport(rules: HarbourRules, shown: HarbourState, onBoard: BoardReader) {
  const { signLines, selected, crates } = shown;
  const report = () => {
    const { labels, warehouses } = rules;
    const membersOf = membersIn(labels);
    const rowOf = ({ sign, set, specification: { where } }: HarbourWarehouse, index: number): FormulaRow => ({
      number: index + 1,
      members: where ? null : membersOf(set),
      formula: sign,
      properties: propertiesOf(where),
      isClosed: isEmpty(signLines[index]),
    });
    const chosenCrate = find(crates, { id: selected ?? -1 });
    const chosen = chosenCrate ? membersOf(chosenCrate.items) : null;
    const chosenNote = chosen ? chosenNoteOf(chosen) : null;
    onBoard({ rows: map(warehouses, rowOf), chosen, chosenNote });
  };
  useEffect(report, [rules, signLines, selected, crates, onBoard]);
}

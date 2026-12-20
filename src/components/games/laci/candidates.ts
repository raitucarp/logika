import { constant, filter, flatMap, groupBy, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { trayRows } from "./rules";
import { numbers, pairCode } from "./cabinet-codes";
import type { RuleKey, TraySpecification } from "./types";

interface CellGroup {
  id: string;
  code: number;
}

/**
 * The candidate rules Mei tests on the practice rack: n + m and n × m put
 * two pairs in one drawer, 2ⁿ × 3ᵐ never does (each number splits into
 * factors 2 and 3 in one way only) but leaves gaps, and the zig-zag code
 * fills every drawer exactly once.
 */

/** The drawer a candidate rule sends ⟨n, m⟩ to. */
export const ruleCode = (rule: RuleKey, row: number, column: number) => {
  const whenZigzag = () => pairCode(row, column);
  return match(rule)
    .with("jumlah", constant(row + column))
    .with("kali", constant(row * column))
    .with("duatiga", constant(2 ** row * 3 ** column))
    .with("zigzag", whenZigzag)
    .exhaustive();
};

/** Rules that never put two pairs in one drawer (injective on all of ℕ × ℕ, not only on the tray). */
export const RULE_SAFE: Record<RuleKey, boolean> = { jumlah: false, kali: false, duatiga: true, zigzag: true };

const isLengthAboveOne = (cellGroup: CellGroup[]) => cellGroup.length > 1;
const readGroupCode = (group: CellGroup[]) => group[0].code;

/** Two pairs of the tray that the rule sends to one drawer (the smallest such drawer), or null. */
export function witness(
  rule: RuleKey,
  tray: TraySpecification
): { firstPair: string; secondPair: string; code: number } | null {
  const createCell = (row: string[]) => {
    const createCodedCell = (id: string) => {
      const [rowNumber, columnNumber] = numbers(id);
      return { id, code: ruleCode(rule, rowNumber, columnNumber) };
    };
    return map(row, createCodedCell);
  };
  const cells = flatMap(trayRows(tray), createCell);
  const groups = filter(groupBy(cells, "code"), isLengthAboveOne);
  const first = sortBy(groups, readGroupCode)[0];
  return first ? { firstPair: first[0].id, secondPair: first[1].id, code: first[0].code } : null;
}

import { filter, flatMap, groupBy, map, sortBy } from "lodash-es";
import { match } from "ts-pattern";
import { nums, pairCode, trayRows } from "./rules";
import type { RuleKey, TraySpec } from "./types";

/**
 * The candidate rules Mei tests on the practice rack: n + m and n × m put
 * two pairs in one drawer, 2ⁿ × 3ᵐ never does (each number splits into
 * factors 2 and 3 in one way only) but leaves gaps, and the zig-zag code
 * fills every drawer exactly once.
 */

/** The drawer a candidate rule sends ⟨n, m⟩ to. */
export const ruleCode = (rule: RuleKey, n: number, m: number) =>
  match(rule)
    .with("jumlah", () => n + m)
    .with("kali", () => n * m)
    .with("duatiga", () => 2 ** n * 3 ** m)
    .with("zigzag", () => pairCode(n, m))
    .exhaustive();

/** Rules that never put two pairs in one drawer (injective on all of ℕ × ℕ, not only on the tray). */
export const RULE_SAFE: Record<RuleKey, boolean> = { jumlah: false, kali: false, duatiga: true, zigzag: true };

/** Two pairs of the tray that the rule sends to one drawer (the smallest such drawer), or null. */
export function witness(rule: RuleKey, tray: TraySpec): { a: string; b: string; code: number } | null {
  const cells = flatMap(trayRows(tray), (row) => map(row, (id) => {
    const [n, m] = nums(id);
    return { id, code: ruleCode(rule, n, m) };
  }));
  const groups = filter(groupBy(cells, "code"), (g) => g.length > 1);
  const first = sortBy(groups, (group) => group[0].code)[0];
  return first ? { a: first[0].id, b: first[1].id, code: first[0].code } : null;
}

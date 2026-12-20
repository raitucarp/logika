import { filter } from "lodash-es";
import { match } from "ts-pattern";
import type { TreesLink } from "@/data/schema/trees-lab";
import type { LessOrEqual, TreeWitness } from "./tree-check-types";

interface WhenCycleInput {
  x: string;
  y: string;
}

interface WhenTwoAncestorsFocusInput {
  x: string;
  y: string;
  z: string;
}

const whenNoWitnessFocus = () => ({ knots: [], lines: [] });

const whenTwoRoots = ({ x, y }: WhenCycleInput) => ({ knots: [x, y], lines: [] });

/** Knots and lines that take part in a counter-example, for highlighting. */
export function witnessFocus(
  witness: TreeWitness | null,
  lessOrEqual: LessOrEqual,
  links: TreesLink[]
): { knots: string[]; lines: TreesLink[] } {
  const whenCycle = ({ x, y }: WhenCycleInput) => {
    const sameLoop = (knot: string) => lessOrEqual(x, knot) && lessOrEqual(knot, x);
    const liesOnLoop = ({ from, to }: TreesLink) => sameLoop(from) && sameLoop(to);
    return { knots: [x, y], lines: filter(links, liesOnLoop) };
  };
  const whenTwoAncestorsFocus = ({ x, y, z }: WhenTwoAncestorsFocusInput) => {
    const leadsFromAncestor = ({ from, to }: TreesLink) =>
      (lessOrEqual(y, from) || lessOrEqual(z, from)) && lessOrEqual(to, x);
    return {
      knots: [x, y, z],
      lines: filter(links, leadsFromAncestor),
    };
  };
  return match(witness)
    .with(null, whenNoWitnessFocus)
    .with({ kind: "cycle" }, whenCycle)
    .with({ kind: "twoRoots" }, whenTwoRoots)
    .with({ kind: "twoAncestors" }, whenTwoAncestorsFocus)
    .exhaustive();
}

const whenNoWitnessSlots = () => ({});

const whenTwoAncestorsSlots = ({ x, y, z }: WhenTwoAncestorsFocusInput) => ({ x, y, z });

const otherwisePairSlots = ({ x, y }: WhenCycleInput) => ({ x, y });

/** The knots named by a witness, for the `{{x}}` / `{{y}}` / `{{z}}` slots. */
export const witnessSlots = (witness: TreeWitness | null): Record<string, string> =>
  match(witness)
    .with(null, whenNoWitnessSlots)
    .with({ kind: "twoAncestors" }, whenTwoAncestorsSlots)
    .otherwise(otherwisePairSlots);

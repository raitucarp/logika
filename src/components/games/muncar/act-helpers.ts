import { constant } from "lodash-es";
import { match } from "ts-pattern";
import { type Outcome } from "./rules-outcomes";
import type { Slip } from "./types";
import type { WhenFarNoneOrFarInkedOrEarlyInput, WhenSeaOrStuckInput } from "./act-types";

const whenFarNoneOrFarInkedOrEarly = ({ crate }: WhenFarNoneOrFarInkedOrEarlyInput) => crate.at;

/** Where a refused or failed step is shown. */
export const spotOf = (outcome: Outcome): Slip | null => {
  const whenSeaOrStuck = ({ to }: WhenSeaOrStuckInput) => to;
  return match(outcome)
    .with({ kind: "sea" }, { kind: "stuck" }, whenSeaOrStuck)
    .with({ kind: "farNone" }, { kind: "farInked" }, { kind: "early" }, whenFarNoneOrFarInkedOrEarly)
    .otherwise(constant(null));
};

import { find } from "lodash-es";
import { P, match } from "ts-pattern";
import type { OrdersHasseConfiguration } from "@/data/schema/orders-lab";
import { compare, fillTemplate } from "./order-poset-math";
import { type Poset } from "./order-poset-families";

type Comparison = "below" | "above";

type Tone = "idle" | "comparable" | "incomparable" | "same";

interface Reading {
  readonly tone: Tone;
  readonly tag?: string;
  readonly note: string;
  readonly formula?: string;
}

/** What the two picks say about each other, in the current (strict or non-strict) mode. */
export function readPicks(
  configuration: OrdersHasseConfiguration,
  poset: Poset,
  posetConfiguration: OrdersHasseConfiguration["posets"][number],
  isStrict: boolean,
  picks: string[]
): Reading {
  const texOf = (id: string) => find(poset.nodes, { id })?.tex ?? id;
  const slots = (x: string, y: string) => ({ x: texOf(x), y: texOf(y) });
  const whenNothingPicked = () => ({ tone: "idle" as const, note: configuration.pickPrompt });
  const whenOnePicked = () => ({ tone: "idle" as const, note: configuration.pickSecondPrompt });
  const whenStringAndString = ([x, y]: [string, string]) => {
    const whenSame = () => ({
      tone: "same" as const,
      tag: configuration.sameTag,
      note: fillTemplate(isStrict ? configuration.sameStrictNote : configuration.sameNonStrictNote, slots(x, x)),
      formula: isStrict ? undefined : fillTemplate(posetConfiguration.holdsTex, slots(x, x)),
    });
    const whenIncomparable = () => ({
      tone: "incomparable" as const,
      tag: configuration.incomparableTag,
      note: fillTemplate(configuration.incomparableNote, slots(x, y)),
      formula: `${fillTemplate(posetConfiguration.failsTex, slots(x, y))} \\qquad ${fillTemplate(posetConfiguration.failsTex, slots(y, x))}`,
    });
    const otherwiseComparable = (comparison: Comparison) => {
      const [low, high] = comparison === "below" ? [x, y] : [y, x];
      return {
        tone: "comparable" as const,
        tag: configuration.comparableTag,
        note: fillTemplate(configuration.comparableNote, slots(low, high)),
        formula: fillTemplate(
          isStrict ? posetConfiguration.strictHoldsTex : posetConfiguration.holdsTex,
          slots(low, high)
        ),
      };
    };
    return match(compare(poset, x, y))
      .with("same", whenSame)
      .with("incomparable", whenIncomparable)
      .otherwise(otherwiseComparable);
  };
  return match(picks)
    .with([], whenNothingPicked)
    .with([P.string], whenOnePicked)
    .with([P.string, P.string], whenStringAndString)
    .otherwise(whenNothingPicked);
}

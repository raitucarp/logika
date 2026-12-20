"use client";

import { useMemo, useState } from "react";
import { constant, find, last, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type {
  ArithmetizationPairDefinition,
  ArithmetizationStart,
  ArithmetizationUnwrapConfiguration,
  ArithmetizationFraction,
} from "@/data/schema/arithmetic-reflections-lab";
import {
  childrenOf,
  depthOf,
  firstPath,
  integerNumber,
  kindOf,
  naturalNumber,
  rationalNumber,
  walk,
} from "./arithmetization-sets";
import { mirroredRational, nodeKey, number } from "./arithmetization-keys";
import { type ArithmetizationNode, type ArithmetizationNumber } from "./arithmetization-set-types";

interface WhenIntegerMirroredInput {
  integer: number;
}

interface WhenRationalMirroredInput {
  numerator: number;
  denominator: number;
}

interface WhenNaturalInput {
  value: number;
}

interface WhenRealInput {
  id: string;
  nameTex: string;
  ruleTex: string;
  samples: ArithmetizationFraction[];
}

/** How the number under `def` compares with the same number under the ordinary pairs. */
export type ArithmetizationCompare =
  { kind: "base" } | { kind: "same" } | { kind: "alias"; alias: ArithmetizationNumber } | { kind: "differ" };

const whenIntegerMirrored = ({ integer }: WhenIntegerMirroredInput) => integerNumber(-integer + 0);
const whenRationalMirrored = ({ numerator, denominator }: WhenRationalMirroredInput) => {
  const mirrored = mirroredRational(numerator, denominator);
  return mirrored ? rationalNumber(mirrored.numerator, mirrored.denominator) : null;
};

/** The ordinary-pair number that is the very same set as the mirrored one (‖x, y‖ = ⟨y, x⟩), if there is one. */
const mirrorAlias = (number: ArithmetizationNumber): ArithmetizationNumber | null =>
  match(number)
    .with({ kind: "integer" }, whenIntegerMirrored)
    .with({ kind: "rational" }, whenRationalMirrored)
    .otherwise(constant(null));

/** Compares by extensionality (equal keys), never by name. */
export function compareWithOrdinary(
  root: ArithmetizationNode,
  definition: ArithmetizationPairDefinition
): ArithmetizationCompare {
  if (definition === "kuratowski") return { kind: "base" };
  const key = nodeKey(root, definition);
  if (key === nodeKey(root, "kuratowski")) return { kind: "same" };
  const alias = definition === "swapped" && root.kind === "num" ? mirrorAlias(root.number) : null;
  return alias && nodeKey(number(alias), "kuratowski") === key ? { kind: "alias", alias } : { kind: "differ" };
}

const whenNatural = ({ value }: WhenNaturalInput) => number(naturalNumber(value));
const whenIntegerStart = ({ value }: WhenNaturalInput) => number(integerNumber(value));
const whenRationalStart = ({ numerator, denominator }: WhenRationalMirroredInput) =>
  number(rationalNumber(numerator, denominator));
const whenReal = ({ id, nameTex, ruleTex, samples }: WhenRealInput) =>
  number({ kind: "real", id, nameTex, ruleTex, samples });

/** The number a start button picks, as the top node of the walk (√2 carries the cut's sample members). */
export const startNode = (start: ArithmetizationStart): ArithmetizationNode =>
  match(start)
    .with({ kind: "natural" }, whenNatural)
    .with({ kind: "integer" }, whenIntegerStart)
    .with({ kind: "rational" }, whenRationalStart)
    .with({ kind: "real" }, whenReal)
    .exhaustive();

interface UnwrapState {
  readonly startId: string;
  readonly definition: ArithmetizationPairDefinition;
  /** Which member was opened at each layer. */
  readonly path: number[];
}

const closeEveryLayer = (previous: UnwrapState) => ({ ...previous, path: [] });

/** The unwrapping lab: the chosen number, the pair definition, and the members opened layer by layer. */
export function useArithmetizationUnwrap(configuration: ArithmetizationUnwrapConfiguration) {
  const [state, setState] = useState<UnwrapState>({
    startId: configuration.starts[0]?.id ?? "",
    definition: "kuratowski",
    path: [],
  });
  const start = find(configuration.starts, { id: state.startId }) ?? configuration.starts[0];
  const root = useMemo(() => startNode(start), [start]);

  const layers = useMemo(() => {
    const describeLayer = (node: ArithmetizationNode, index: number) => ({
      node,
      kind: kindOf(node),
      depth: depthOf(node, state.definition),
      kids: childrenOf(node, state.definition),
      opened: state.path[index] ?? null,
    });
    return map(walk(root, state.path, state.definition), describeLayer);
  }, [root, state.path, state.definition]);
  const depth = useMemo(() => depthOf(root, state.definition), [root, state.definition]);
  const compare = useMemo(() => compareWithOrdinary(root, state.definition), [root, state.definition]);

  const choose = (startId: string) => {
    const updateStartIdAndPath = (previous: UnwrapState) => ({ ...previous, startId, path: [] });
    return setState(updateStartIdAndPath);
  };
  const setDefinition = (definition: ArithmetizationPairDefinition) => {
    const updateDefinitionAndPath = (previous: UnwrapState) => ({ ...previous, definition, path: [] });
    return setState(updateDefinitionAndPath);
  };
  /** Opening member i at layer k forgets whatever was opened below it. */
  const open = (layer: number, index: number) => {
    const openMember = (previous: UnwrapState) => ({ ...previous, path: [...take(previous.path, layer), index] });
    return setState(openMember);
  };
  /** Keeps what was opened and goes on through first members down to the bottom. */
  const deep = () => {
    const updateState = (previous: UnwrapState) => {
      const done = walk(root, previous.path, previous.definition);
      const tail = firstPath(last(done) ?? root, previous.definition);
      return { ...previous, path: [...take(previous.path, done.length - 1), ...tail] };
    };
    return setState(updateState);
  };
  const reset = () => setState(closeEveryLayer);

  return { start, definition: state.definition, layers, depth, compare, choose, setDefinition, open, deep, reset };
}

"use client";

import { useMemo, useState } from "react";
import { find, last, map, take } from "lodash-es";
import { match } from "ts-pattern";
import type { ArfPairDef, ArfStart, ArfUnwrapConfig } from "@/data/schema/arith-reflections-lab";
import { childrenOf, depthOf, firstPath, intN, kindOf, mirroredRat, natN, nodeKey, num, ratN, walk, type ArfNode, type ArfNum } from "./arf-sets";

/** How the number under `def` compares with the same number under the ordinary pairs. */
export type ArfCompare = { kind: "base" } | { kind: "same" } | { kind: "alias"; alias: ArfNum } | { kind: "differ" };

/** The ordinary-pair number that is the very same set as the mirrored one (‖x, y‖ = ⟨y, x⟩), if there is one. */
const mirrorAlias = (n: ArfNum): ArfNum | null =>
  match(n)
    .with({ kind: "int" }, (x) => intN(-x.v + 0))
    .with({ kind: "rat" }, (x) => {
      const m = mirroredRat(x.p, x.q);
      return m ? ratN(m.p, m.q) : null;
    })
    .otherwise(() => null);

/** Compares by extensionality (equal keys), never by name. */
export function compareWithOrdinary(root: ArfNode, def: ArfPairDef): ArfCompare {
  if (def === "kuratowski") return { kind: "base" };
  const key = nodeKey(root, def);
  if (key === nodeKey(root, "kuratowski")) return { kind: "same" };
  const alias = def === "swapped" && root.kind === "num" ? mirrorAlias(root.num) : null;
  return alias && nodeKey(num(alias), "kuratowski") === key ? { kind: "alias", alias } : { kind: "differ" };
}

/** The number a start button picks, as the top node of the walk (√2 carries the cut's sample members). */
export const startNode = (s: ArfStart): ArfNode =>
  match(s)
    .with({ kind: "nat" }, (x) => num(natN(x.value)))
    .with({ kind: "int" }, (x) => num(intN(x.value)))
    .with({ kind: "rat" }, (x) => num(ratN(x.p, x.q)))
    .with({ kind: "real" }, (x) => num({ kind: "real", id: x.id, nameTex: x.nameTex, ruleTex: x.ruleTex, samples: x.samples }))
    .exhaustive();

interface UnwrapState {
  startId: string;
  def: ArfPairDef;
  /** Which member was opened at each layer. */
  path: number[];
}

/** The unwrapping lab: the chosen number, the pair definition, and the members opened layer by layer. */
export function useArfUnwrap(config: ArfUnwrapConfig) {
  const [state, setState] = useState<UnwrapState>({ startId: config.starts[0]?.id ?? "", def: "kuratowski", path: [] });
  const start = find(config.starts, { id: state.startId }) ?? config.starts[0];
  const root = useMemo(() => startNode(start), [start]);

  const layers = useMemo(
    () =>
      map(walk(root, state.path, state.def), (node, k) => ({
        node,
        kind: kindOf(node),
        depth: depthOf(node, state.def),
        kids: childrenOf(node, state.def),
        opened: state.path[k] ?? null,
      })),
    [root, state.path, state.def]
  );
  const depth = useMemo(() => depthOf(root, state.def), [root, state.def]);
  const compare = useMemo(() => compareWithOrdinary(root, state.def), [root, state.def]);

  const choose = (startId: string) => setState((s) => ({ ...s, startId, path: [] }));
  const setDef = (def: ArfPairDef) => setState((s) => ({ ...s, def, path: [] }));
  /** Opening member i at layer k forgets whatever was opened below it. */
  const open = (k: number, i: number) => setState((s) => ({ ...s, path: [...take(s.path, k), i] }));
  /** Keeps what was opened and goes on through first members down to the bottom. */
  const deep = () =>
    setState((s) => {
      const done = walk(root, s.path, s.def);
      const tail = firstPath(last(done) ?? root, s.def);
      return { ...s, path: [...take(s.path, done.length - 1), ...tail] };
    });
  const reset = () => setState((s) => ({ ...s, path: [] }));

  return { start, def: state.def, layers, depth, compare, choose, setDef, open, deep, reset };
}

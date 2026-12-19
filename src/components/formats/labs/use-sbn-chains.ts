"use client";

import { useMemo, useState } from "react";
import { map } from "lodash-es";
import type { SbnChainsConfig, SbnNames } from "@/data/schema/schroder-lab";
import { hBack, hOf, kindsOf, traceBack, type SbnNode, type SbnSide } from "./sbn-chains";
import { displayed, inView } from "./sbn-math";
import { linkOf, routeById } from "./sbn-presets";

interface ChainsState {
  readonly routeId: string;
  readonly picked: { side: SbnSide; i: number } | null;
}

/** The chain explorer: a route (two fleets, f and g), the kind of every boat's chain, the berthing h, and the picked boat's chain. */
export function useSbnChains(config: SbnChainsConfig, names: SbnNames) {
  const [state, setState] = useState<ChainsState>({ routeId: config.startRoute, picked: null });
  const route = routeById(names, state.routeId);
  const { pair, link } = useMemo(() => linkOf(names, route), [names, route]);
  const depth = config.depth;

  const boats = useMemo(() => ({ ternate: displayed(pair.ternate, pair.window), tidore: displayed(pair.tidore, pair.window) }), [pair]);
  const kinds = useMemo(
    () => ({ ternate: kindsOf(link, "ternate", boats.ternate, depth), tidore: kindsOf(link, "tidore", boats.tidore, depth) }),
    [link, boats, depth]
  );
  const h = useMemo(() => map(boats.ternate, (a) => hOf(link, a, depth)), [link, boats, depth]);
  const back = useMemo(
    () => map(boats.tidore, (b) => {
      const a = hBack(link, b, depth);
      return { b, a, isSeen: inView(pair.ternate, pair.window, a) };
    }),
    [link, boats, depth, pair]
  );

  const { pickedNode, trace } = useMemo(() => {
    if (!state.picked) return { pickedNode: null, trace: null };
    const node: SbnNode = { side: state.picked.side, e: boats[state.picked.side][state.picked.i] };
    return { pickedNode: node, trace: traceBack(link, node, depth) };
  }, [link, boats, state.picked, depth]);

  const chooseRoute = (id: string) => setState({ routeId: id, picked: null });
  const pick = (side: SbnSide, i: number) =>
    setState((s) => ({ ...s, picked: s.picked?.side === side && s.picked.i === i ? null : { side, i } }));

  return { route, pair, link, boats, kinds, h, back, picked: state.picked, pickedNode, trace, chooseRoute, pick };
}

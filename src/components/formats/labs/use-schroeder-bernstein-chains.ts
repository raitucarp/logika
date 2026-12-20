"use client";

import { useMemo, useState } from "react";
import { map } from "lodash-es";
import type { SchroederBernsteinChainsConfiguration, SchroederBernsteinNames } from "@/data/schema/schroder-lab";
import {
  heightBack,
  heightOf,
  kindsOf,
  traceBack,
  type SchroederBernsteinNode,
  type SchroederBernsteinSide,
} from "./schroeder-bernstein-chains";
import { displayed, inView } from "./schroeder-bernstein-math";
import { linkOf, routeById } from "./schroeder-bernstein-presets";
import type { Element } from "./schroeder-bernstein-math";

interface ChainsState {
  readonly routeId: string;
  readonly picked: { side: SchroederBernsteinSide; index: number } | null;
}

/** The chain explorer: a route (two fleets, f and g), the kind of every boat's chain, the berthing h, and the picked boat's chain. */
export function useSchroederBernsteinChains(
  configuration: SchroederBernsteinChainsConfiguration,
  names: SchroederBernsteinNames
) {
  const [state, setState] = useState<ChainsState>({ routeId: configuration.startRoute, picked: null });
  const route = routeById(names, state.routeId);
  const { pair, link } = useMemo(() => linkOf(names, route), [names, route]);
  const depth = configuration.depth;

  const boats = useMemo(
    () => ({ ternate: displayed(pair.ternate, pair.window), tidore: displayed(pair.tidore, pair.window) }),
    [pair]
  );
  const kinds = useMemo(
    () => ({
      ternate: kindsOf(link, "ternate", boats.ternate, depth),
      tidore: kindsOf(link, "tidore", boats.tidore, depth),
    }),
    [link, boats, depth]
  );
  const berthings = useMemo(() => {
    const readHeight = (element: Element) => heightOf(link, element, depth);
    return map(boats.ternate, readHeight);
  }, [link, boats, depth]);
  const back = useMemo(() => {
    const describeBoatChain = (boat: Element) => {
      const chainHeight = heightBack(link, boat, depth);
      return { secondElement: boat, firstElement: chainHeight, isSeen: inView(pair.ternate, pair.window, chainHeight) };
    };
    return map(boats.tidore, describeBoatChain);
  }, [link, boats, depth, pair]);

  const { pickedNode, trace } = useMemo(() => {
    if (!state.picked) return { pickedNode: null, trace: null };
    const node: SchroederBernsteinNode = {
      side: state.picked.side,
      element: boats[state.picked.side][state.picked.index],
    };
    return { pickedNode: node, trace: traceBack(link, node, depth) };
  }, [link, boats, state.picked, depth]);

  const chooseRoute = (id: string) => setState({ routeId: id, picked: null });
  const pick = (side: SchroederBernsteinSide, index: number) => {
    const updatePicked = (previous: ChainsState) => ({
      ...previous,
      picked: previous.picked?.side === side && previous.picked.index === index ? null : { side, index },
    });
    return setState(updatePicked);
  };

  return {
    route,
    pair,
    link,
    boats,
    kinds,
    berthings,
    back,
    picked: state.picked,
    pickedNode,
    trace,
    chooseRoute,
    pick,
  };
}

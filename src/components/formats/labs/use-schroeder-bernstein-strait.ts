"use client";

import { useMemo, useState } from "react";
import { constant, find, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import type { SchroederBernsteinNames, SchroederBernsteinStraitConfiguration } from "@/data/schema/schroder-lab";
import { fill } from "./inverse-math-text";
import { nameOf } from "./schroeder-bernstein-math";
import { crossingView, type SchroederBernsteinCrossingView } from "./schroeder-bernstein-plan";
import { linkOf, routeById } from "./schroeder-bernstein-presets";
import { straitLayout, type StraitLayout } from "./schroeder-bernstein-strait-layout";
import { berthKey } from "./schroeder-bernstein-strait-scene";
import type { StraitView } from "./schroeder-bernstein-strait-motion";
import type { StraitBerthSpot, StraitBoatPlan } from "./schroeder-bernstein-strait-layout";
import type { SchroederBernsteinBerth } from "./schroeder-bernstein-plan";

interface StraitState {
  readonly routeId: string;
  readonly hasSailed: boolean;
  readonly picked: string | null;
}

interface TagArguments {
  readonly key: string;
  readonly hasSailed: boolean;
  readonly layout: StraitLayout;
  readonly forthView: SchroederBernsteinCrossingView;
  readonly backView: SchroederBernsteinCrossingView;
  readonly configuration: SchroederBernsteinStraitConfiguration;
  readonly names: SchroederBernsteinNames;
}

/** The words of the floating tag of a clicked berth: whose boat lies there, or that it is empty. */
function tagOf({ key, hasSailed, layout, forthView, backView, configuration, names }: TagArguments) {
  const isBerthKeyOfKey = ({ side, slot: at }: StraitBerthSpot) => berthKey(side, at) === key;
  const spot = find(layout.berths, isBerthKeyOfKey);
  if (!spot) return null;
  const { side, slot } = spot;
  const own = side === "ternate" ? names.ternate : names.tidore;
  const far = side === "ternate" ? names.tidore : names.ternate;
  const berth = spot.isBeyond ? undefined : (side === "ternate" ? backView : forthView).berths[slot];
  const isSideAndSlot = ({ target }: StraitBoatPlan) => target.side === side && target.slot === slot;
  const visitor = find(layout.boats, isSideAndSlot);
  const whenNotSailed = () => fill(configuration.pickedHome, { side: own, boat: spot.name });
  const whenVisitor = () => fill(configuration.pickedBoat, { side: far, boat: visitor?.name ?? "" });
  const whenBeyond = () => fill(configuration.pickedBeyond, { side: far, boat: berth ? nameOf(berth.boats[0]) : "" });
  const detail = match({ hasSailed, hasVisitor: visitor !== undefined, isBeyond: berth?.state === "beyond" })
    .with({ hasSailed: false }, whenNotSailed)
    .with({ hasVisitor: true }, whenVisitor)
    .with({ isBeyond: true }, whenBeyond)
    .otherwise(constant(configuration.pickedEmpty));
  return `${fill(configuration.pickedBerth, { harbour: own, berth: spot.name })} · ${detail}`;
}

const toTernateBerthEntry = ({ state }: SchroederBernsteinBerth, index: number) => [berthKey("ternate", index), state];
const toTidoreBerthEntry = ({ state }: SchroederBernsteinBerth, index: number) => [berthKey("tidore", index), state];
const sailFleets = (previous: StraitState) => ({ ...previous, hasSailed: true });
const returnFleetsHome = (previous: StraitState) => ({ ...previous, hasSailed: false });

/** The 3D strait's state: the route, whether the fleets have crossed, and the clicked berth; plus the layout and the berth states. */
export function useSchroederBernsteinStrait(
  configuration: SchroederBernsteinStraitConfiguration,
  names: SchroederBernsteinNames
) {
  const [state, setState] = useState<StraitState>({
    routeId: configuration.startRoute,
    hasSailed: false,
    picked: null,
  });
  const route = routeById(names, state.routeId);
  const { pair, link } = useMemo(() => linkOf(names, route), [names, route]);
  const forthView = useMemo(
    () => crossingView({ from: pair.ternate, to: pair.tidore, rule: link.forthRule }, configuration.window),
    [pair, link, configuration.window]
  );
  const backView = useMemo(
    () => crossingView({ from: pair.tidore, to: pair.ternate, rule: link.backRule }, configuration.window),
    [pair, link, configuration.window]
  );
  const layout = useMemo(
    () =>
      straitLayout(forthView, backView, {
        ternate: pair.ternate.kind !== "finite",
        tidore: pair.tidore.kind !== "finite",
      }),
    [forthView, backView, pair]
  );
  const states = useMemo(
    () => fromPairs([...map(backView.berths, toTernateBerthEntry), ...map(forthView.berths, toTidoreBerthEntry)]),
    [forthView, backView]
  );

  const tag = useMemo(
    () =>
      state.picked === null
        ? null
        : tagOf({ key: state.picked, hasSailed: state.hasSailed, layout, forthView, backView, configuration, names }),
    [state.picked, state.hasSailed, layout, forthView, backView, configuration, names]
  );

  const view: StraitView = useMemo(
    () => ({ hasSailed: state.hasSailed, picked: state.picked }),
    [state.hasSailed, state.picked]
  );
  const chooseRoute = (id: string) => setState({ routeId: id, hasSailed: false, picked: null });
  const sail = () => setState(sailFleets);
  const home = () => setState(returnFleetsHome);
  const pick = (key: string) => {
    const updatePicked = (previous: StraitState) => ({ ...previous, picked: previous.picked === key ? null : key });
    return setState(updatePicked);
  };

  return {
    route,
    pair,
    forthView,
    backView,
    layout,
    states,
    view,
    tag,
    hasSailed: state.hasSailed,
    chooseRoute,
    sail,
    home,
    pick,
  };
}

"use client";

import { useMemo, useState } from "react";
import { find, fromPairs, map } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnNames, SbnStraitConfig } from "@/data/schema/schroder-lab";
import { fill } from "./inv-math";
import { nameOf } from "./sbn-math";
import { crossingView, type SbnCrossingView } from "./sbn-plan";
import { linkOf, routeById } from "./sbn-presets";
import { straitLayout, type StraitLayout } from "./sbn-strait-layout";
import { berthKey } from "./sbn-strait-scene";
import type { StraitView } from "./sbn-strait-motion";

interface StraitState {
  readonly routeId: string;
  readonly hasSailed: boolean;
  readonly picked: string | null;
}

interface TagArgs {
  readonly key: string;
  readonly hasSailed: boolean;
  readonly layout: StraitLayout;
  readonly fView: SbnCrossingView;
  readonly gView: SbnCrossingView;
  readonly config: SbnStraitConfig;
  readonly names: SbnNames;
}

/** The words of the floating tag of a clicked berth: whose boat lies there, or that it is empty. */
function tagOf({ key, hasSailed, layout, fView, gView, config, names }: TagArgs) {
  const spot = find(layout.berths, ({ side: s, slot: at }) => berthKey(s, at) === key);
  if (!spot) return null;
  const { side, slot } = spot;
  const own = side === "ternate" ? names.ternate : names.tidore;
  const far = side === "ternate" ? names.tidore : names.ternate;
  const berth = spot.isBeyond ? undefined : (side === "ternate" ? gView : fView).berths[slot];
  const visitor = find(layout.boats, ({ target }) => target.side === side && target.slot === slot);
  const detail = match({ hasSailed, hasVisitor: visitor !== undefined, isBeyond: berth?.state === "beyond" })
    .with({ hasSailed: false }, () => fill(config.pickedHome, { side: own, boat: spot.name }))
    .with({ hasVisitor: true }, () => fill(config.pickedBoat, { side: far, boat: visitor?.name ?? "" }))
    .with({ isBeyond: true }, () => fill(config.pickedBeyond, { side: far, boat: berth ? nameOf(berth.boats[0]) : "" }))
    .otherwise(() => config.pickedEmpty);
  return `${fill(config.pickedBerth, { harbour: own, berth: spot.name })} · ${detail}`;
}

/** The 3D strait's state: the route, whether the fleets have crossed, and the clicked berth; plus the layout and the berth states. */
export function useSbnStrait(config: SbnStraitConfig, names: SbnNames) {
  const [state, setState] = useState<StraitState>({ routeId: config.startRoute, hasSailed: false, picked: null });
  const route = routeById(names, state.routeId);
  const { pair, link } = useMemo(() => linkOf(names, route), [names, route]);
  const fView = useMemo(() => crossingView({ from: pair.ternate, to: pair.tidore, rule: link.f }, config.window), [pair, link, config.window]);
  const gView = useMemo(() => crossingView({ from: pair.tidore, to: pair.ternate, rule: link.g }, config.window), [pair, link, config.window]);
  const layout = useMemo(
    () => straitLayout(fView, gView, { ternate: pair.ternate.kind !== "finite", tidore: pair.tidore.kind !== "finite" }),
    [fView, gView, pair]
  );
  const states = useMemo(
    () => fromPairs([...map(gView.berths, ({ state }, i) => [berthKey("ternate", i), state]), ...map(fView.berths, ({ state }, i) => [berthKey("tidore", i), state])]),
    [fView, gView]
  );

  const tag = useMemo(
    () => (state.picked === null ? null : tagOf({ key: state.picked, hasSailed: state.hasSailed, layout, fView, gView, config, names })),
    [state.picked, state.hasSailed, layout, fView, gView, config, names]
  );

  const view: StraitView = useMemo(() => ({ hasSailed: state.hasSailed, picked: state.picked }), [state.hasSailed, state.picked]);
  const chooseRoute = (id: string) => setState({ routeId: id, hasSailed: false, picked: null });
  const sail = () => setState((s) => ({ ...s, hasSailed: true }));
  const home = () => setState((s) => ({ ...s, hasSailed: false }));
  const pick = (key: string) => setState((s) => ({ ...s, picked: s.picked === key ? null : key }));

  return { route, pair, fView, gView, layout, states, view, tag, hasSailed: state.hasSailed, chooseRoute, sail, home, pick };
}

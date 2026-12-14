"use client";

import { useMemo, useState } from "react";
import { find, fromPairs, map, split, toNumber } from "lodash-es";
import { match } from "ts-pattern";
import type { SbnNames, SbnStraitConfig } from "@/data/schema/schroder-lab";
import { fill } from "./inv-math";
import { nameOf } from "./sbn-math";
import { crossingView, type SbnCrossingView } from "./sbn-plan";
import { linkOf, routeById } from "./sbn-presets";
import { straitLayout, type StraitLayout, type StraitSide } from "./sbn-strait-layout";
import { berthKey } from "./sbn-strait-scene";
import type { StraitView } from "./sbn-strait-motion";

interface StraitState {
  routeId: string;
  sailed: boolean;
  picked: string | null;
}

interface TagArgs {
  key: string;
  sailed: boolean;
  layout: StraitLayout;
  fView: SbnCrossingView;
  gView: SbnCrossingView;
  config: SbnStraitConfig;
  names: SbnNames;
}

/** The words of the floating tag of a clicked berth: whose boat lies there, or that it is empty. */
function tagOf({ key, sailed, layout, fView, gView, config, names }: TagArgs) {
  const [side, slotText] = split(key, ":") as [StraitSide, string];
  const slot = toNumber(slotText);
  const spot = find(layout.berths, { side, slot });
  if (!spot) return null;
  const own = side === "ternate" ? names.ternate : names.tidore;
  const far = side === "ternate" ? names.tidore : names.ternate;
  const berth = spot.beyond ? undefined : (side === "ternate" ? gView : fView).berths[slot];
  const visitor = find(layout.boats, (b) => b.target.side === side && b.target.slot === slot);
  const detail = match({ sailed, visitor: visitor !== undefined, beyond: berth?.state === "beyond" })
    .with({ sailed: false }, () => fill(config.pickedHome, { side: own, boat: spot.name }))
    .with({ visitor: true }, () => fill(config.pickedBoat, { side: far, boat: visitor?.name ?? "" }))
    .with({ beyond: true }, () => fill(config.pickedBeyond, { side: far, boat: berth ? nameOf(berth.boats[0]) : "" }))
    .otherwise(() => config.pickedEmpty);
  return `${fill(config.pickedBerth, { harbour: own, berth: spot.name })} · ${detail}`;
}

/** The 3D strait's state: the route, whether the fleets have crossed, and the clicked berth; plus the layout and the berth states. */
export function useSbnStrait(config: SbnStraitConfig, names: SbnNames) {
  const [state, setState] = useState<StraitState>({ routeId: config.startRoute, sailed: false, picked: null });
  const route = routeById(names, state.routeId);
  const { pair, link } = useMemo(() => linkOf(names, route), [names, route]);
  const fView = useMemo(() => crossingView({ from: pair.ternate, to: pair.tidore, rule: link.f }, config.window), [pair, link, config.window]);
  const gView = useMemo(() => crossingView({ from: pair.tidore, to: pair.ternate, rule: link.g }, config.window), [pair, link, config.window]);
  const layout = useMemo(
    () => straitLayout(fView, gView, { ternate: pair.ternate.kind !== "finite", tidore: pair.tidore.kind !== "finite" }),
    [fView, gView, pair]
  );
  const states = useMemo(
    () => fromPairs([...map(gView.berths, (b, i) => [berthKey("ternate", i), b.state]), ...map(fView.berths, (b, i) => [berthKey("tidore", i), b.state])]),
    [fView, gView]
  );

  const tag = useMemo(
    () => (state.picked === null ? null : tagOf({ key: state.picked, sailed: state.sailed, layout, fView, gView, config, names })),
    [state.picked, state.sailed, layout, fView, gView, config, names]
  );

  const view: StraitView = useMemo(() => ({ sailed: state.sailed, picked: state.picked }), [state.sailed, state.picked]);
  const chooseRoute = (id: string) => setState({ routeId: id, sailed: false, picked: null });
  const sail = () => setState((s) => ({ ...s, sailed: true }));
  const home = () => setState((s) => ({ ...s, sailed: false }));
  const pick = (key: string) => setState((s) => ({ ...s, picked: s.picked === key ? null : key }));

  return { route, pair, fView, gView, layout, states, view, tag, sailed: state.sailed, chooseRoute, sail, home, pick };
}

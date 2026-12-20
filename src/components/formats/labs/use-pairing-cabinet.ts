"use client";

import { useMemo, useState } from "react";
import { clamp, map, range, split, uniq } from "lodash-es";
import type { PairingCabinetConfiguration, PairingDrawer } from "@/data/schema/pairing-lab";
import type { CabinetView } from "./pairing-cabinet-motion";
import { decode, keyOf, tripleCode, zigzag } from "./pairing-math";

interface CabinetState {
  readonly code: number;
  /** Key of the open drawer. */
  readonly open: string | null;
  readonly seen: string[];
  readonly shouldShowAll: boolean;
  readonly isTriple: boolean;
  readonly compartment: number;
  /** The last code asked for belongs to a drawer outside this cabinet. */
  readonly isOutside: boolean;
}

const drawerOf = (key: string): PairingDrawer => {
  const [first, second] = map(split(key, ":"), Number);
  return { first, second };
};

const closeAllDrawers = (previous: CabinetState) => ({ ...previous, open: null, seen: [], isOutside: false });
const updateShouldShowAll = (previous: CabinetState) => ({ ...previous, shouldShowAll: !previous.shouldShowAll });
const updateIsTriple = (previous: CabinetState) => ({ ...previous, isTriple: !previous.isTriple });

/** The 3D cabinet's state: which drawer is open, which were opened before, and the ℕ³ compartments. */
export function usePairingCabinet(configuration: PairingCabinetConfiguration) {
  const [state, setState] = useState<CabinetState>({
    code: 0,
    open: null,
    seen: [],
    shouldShowAll: false,
    isTriple: false,
    compartment: 0,
    isOutside: false,
  });
  const openAt =
    (drawer: PairingDrawer) =>
    (previousState: CabinetState): CabinetState => ({
      ...previousState,
      open: keyOf(drawer),
      seen: uniq([...previousState.seen, keyOf(drawer)]),
      code: zigzag(drawer),
      isOutside: false,
    });

  const setCode = (code: number) => {
    const updateCodeAndIsOutside = (previous: CabinetState) => ({
      ...previous,
      code: clamp(code, 0, configuration.maxCode),
      isOutside: false,
    });
    return setState(updateCodeAndIsOutside);
  };
  const openCode = () => {
    const openDecodedDrawer = (previous: CabinetState) => {
      const drawer = decode(previous.code);
      const isInside = drawer.first < configuration.size && drawer.second < configuration.size;
      return isInside ? openAt(drawer)(previous) : { ...previous, open: null, isOutside: true };
    };
    return setState(openDecodedDrawer);
  };
  const pick = (key: string) => {
    const toggleDrawer = (previous: CabinetState) =>
      previous.open === key ? { ...previous, open: null } : openAt(drawerOf(key))(previous);
    return setState(toggleDrawer);
  };
  const closeAll = () => setState(closeAllDrawers);
  const toggleAll = () => setState(updateShouldShowAll);
  const toggleTriple = () => setState(updateIsTriple);
  const setCompartment = (compartment: number) => {
    const updateCompartment = (previous: CabinetState) => ({ ...previous, compartment });
    return setState(updateCompartment);
  };

  const open = state.open;
  const openDrawer = open === null ? null : drawerOf(open);
  const componentCodes = useMemo(() => {
    if (open === null) return [];
    const toTripleCode = (compartmentIndex: number) => tripleCode(drawerOf(open), compartmentIndex);
    return map(range(configuration.compartments), toTripleCode);
  }, [open, configuration.compartments]);
  const view: CabinetView = useMemo(
    () => ({
      open: state.open,
      seen: new Set(state.seen),
      shouldShowAll: state.shouldShowAll,
      isTriple: state.isTriple,
      compartment: state.compartment,
      compartmentCodes: componentCodes,
    }),
    [state.open, state.seen, state.shouldShowAll, state.isTriple, state.compartment, componentCodes]
  );

  return {
    state,
    view,
    openDrawer,
    componentCodes,
    setCode,
    openCode,
    pick,
    closeAll,
    toggleAll,
    toggleTriple,
    setCompartment,
  };
}

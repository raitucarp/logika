"use client";

import { useMemo, useState } from "react";
import { clamp, map, range, split, uniq } from "lodash-es";
import type { PaiCabinetConfig, PaiDrawer } from "@/data/schema/pairing-lab";
import type { CabinetView } from "./pai-cabinet-motion";
import { decode, keyOf, tripleCode, zigzag } from "./pai-math";

interface CabinetState {
  readonly code: number;
  /** Key of the open drawer. */
  readonly open: string | null;
  readonly seen: string[];
  readonly shouldShowAll: boolean;
  readonly isTriple: boolean;
  readonly k: number;
  /** The last code asked for belongs to a drawer outside this cabinet. */
  readonly isOutside: boolean;
}

const drawerOf = (key: string): PaiDrawer => {
  const [n, m] = map(split(key, ":"), Number);
  return { n, m };
};

/** The 3D cabinet's state: which drawer is open, which were opened before, and the ℕ³ compartments. */
export function usePaiCabinet(config: PaiCabinetConfig) {
  const [state, setState] = useState<CabinetState>({ code: 0, open: null, seen: [], shouldShowAll: false, isTriple: false, k: 0, isOutside: false });
  const openAt = (p: PaiDrawer) => (s: CabinetState): CabinetState => ({
    ...s,
    open: keyOf(p),
    seen: uniq([...s.seen, keyOf(p)]),
    code: zigzag(p),
    isOutside: false,
  });

  const setCode = (code: number) => setState((s) => ({ ...s, code: clamp(code, 0, config.maxCode), isOutside: false }));
  const openCode = () =>
    setState((s) => {
      const p = decode(s.code);
      const isInside = p.n < config.size && p.m < config.size;
      return isInside ? openAt(p)(s) : { ...s, open: null, isOutside: true };
    });
  const pick = (key: string) => setState((s) => (s.open === key ? { ...s, open: null } : openAt(drawerOf(key))(s)));
  const closeAll = () => setState((s) => ({ ...s, open: null, seen: [], isOutside: false }));
  const toggleAll = () => setState((s) => ({ ...s, shouldShowAll: !s.shouldShowAll }));
  const toggleTriple = () => setState((s) => ({ ...s, isTriple: !s.isTriple }));
  const setK = (k: number) => setState((s) => ({ ...s, k }));

  const open = state.open;
  const openDrawer = open === null ? null : drawerOf(open);
  const compCodes = useMemo(
    () => (open === null ? [] : map(range(config.compartments), (k) => tripleCode(drawerOf(open), k))),
    [open, config.compartments]
  );
  const view: CabinetView = useMemo(
    () => ({ open: state.open, seen: new Set(state.seen), shouldShowAll: state.shouldShowAll, isTriple: state.isTriple, k: state.k, compCodes }),
    [state.open, state.seen, state.shouldShowAll, state.isTriple, state.k, compCodes]
  );

  return { state, view, openDrawer, compCodes, setCode, openCode, pick, closeAll, toggleAll, toggleTriple, setK };
}

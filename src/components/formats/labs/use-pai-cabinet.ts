"use client";

import { useMemo, useState } from "react";
import { clamp, map, range, split, uniq } from "lodash-es";
import type { PaiCabinetConfig, PaiDrawer } from "@/data/schema/pairing-lab";
import type { CabinetView } from "./pai-cabinet-motion";
import { decode, keyOf, tripleCode, zigzag } from "./pai-math";

interface CabinetState {
  code: number;
  /** Key of the open drawer. */
  open: string | null;
  seen: string[];
  showAll: boolean;
  triple: boolean;
  k: number;
  /** The last code asked for belongs to a drawer outside this cabinet. */
  outside: boolean;
}

const drawerOf = (key: string): PaiDrawer => {
  const [n, m] = map(split(key, ":"), Number);
  return { n, m };
};

/** The 3D cabinet's state: which drawer is open, which were opened before, and the ℕ³ compartments. */
export function usePaiCabinet(config: PaiCabinetConfig) {
  const [state, setState] = useState<CabinetState>({ code: 0, open: null, seen: [], showAll: false, triple: false, k: 0, outside: false });
  const openAt = (p: PaiDrawer) => (s: CabinetState): CabinetState => ({
    ...s,
    open: keyOf(p),
    seen: uniq([...s.seen, keyOf(p)]),
    code: zigzag(p),
    outside: false,
  });

  const setCode = (code: number) => setState((s) => ({ ...s, code: clamp(code, 0, config.maxCode), outside: false }));
  const openCode = () =>
    setState((s) => {
      const p = decode(s.code);
      const inside = p.n < config.size && p.m < config.size;
      return inside ? openAt(p)(s) : { ...s, open: null, outside: true };
    });
  const pick = (key: string) => setState((s) => (s.open === key ? { ...s, open: null } : openAt(drawerOf(key))(s)));
  const closeAll = () => setState((s) => ({ ...s, open: null, seen: [], outside: false }));
  const toggleAll = () => setState((s) => ({ ...s, showAll: !s.showAll }));
  const toggleTriple = () => setState((s) => ({ ...s, triple: !s.triple }));
  const setK = (k: number) => setState((s) => ({ ...s, k }));

  const open = state.open;
  const openDrawer = open === null ? null : drawerOf(open);
  const compCodes = useMemo(
    () => (open === null ? [] : map(range(config.compartments), (k) => tripleCode(drawerOf(open), k))),
    [open, config.compartments]
  );
  const view: CabinetView = useMemo(
    () => ({ open: state.open, seen: new Set(state.seen), showAll: state.showAll, triple: state.triple, k: state.k, compCodes }),
    [state.open, state.seen, state.showAll, state.triple, state.k, compCodes]
  );

  return { state, view, openDrawer, compCodes, setCode, openCode, pick, closeAll, toggleAll, toggleTriple, setK };
}

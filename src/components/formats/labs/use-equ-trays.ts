"use client";

import { useState } from "react";
import type { EquLink, EquTrayTab, EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { setImage } from "./equ-tray-math";

interface TraysState {
  tab: EquTrayTab;
  /** The learner's f : A → B and g : B → C (each diner, each plate, holds one cord in the pickers). */
  f: EquLink[];
  g: EquLink[];
  flipped: boolean;
  composed: boolean;
  enumId: string;
  empty: boolean;
  sharedDiner: boolean;
  sharedPlate: boolean;
  /** Entries of the endless guest book checked so far. */
  natDone: number;
}

/** The three trays: the tab in view, the maps the learner set, and each tab's switches. */
export function useEquTrays(config: EquTraysConfig) {
  const initial = (): TraysState => ({
    tab: config.tabs[0]?.id ?? "refl",
    f: config.f,
    g: config.g,
    flipped: false,
    composed: false,
    enumId: config.enumPresets[0]?.id ?? "",
    empty: false,
    sharedDiner: false,
    sharedPlate: false,
    natDone: 0,
  });
  const [state, setState] = useState<TraysState>(initial);
  const patch = (p: Partial<TraysState>) => setState((s) => ({ ...s, ...p }));
  const total = config.nat.values.length;

  return {
    state,
    setTab: (tab: EquTrayTab) => patch({ tab }),
    setF: (from: string, to: string) => setState((s) => ({ ...s, f: setImage(s.f, from, to) })),
    setG: (from: string, to: string) => setState((s) => ({ ...s, g: setImage(s.g, from, to) })),
    resetMaps: () => patch({ f: config.f, g: config.g }),
    toggleFlip: () => setState((s) => ({ ...s, flipped: !s.flipped })),
    toggleCompose: () => setState((s) => ({ ...s, composed: !s.composed })),
    pickEnum: (enumId: string) => patch({ enumId, empty: false }),
    toggleEmpty: () => setState((s) => ({ ...s, empty: !s.empty })),
    toggleSharedDiner: () => setState((s) => ({ ...s, sharedDiner: !s.sharedDiner })),
    toggleSharedPlate: () => setState((s) => ({ ...s, sharedPlate: !s.sharedPlate })),
    natStep: () => setState((s) => ({ ...s, natDone: Math.min(total, s.natDone + 1) })),
    natRun: () => patch({ natDone: total }),
    natReset: () => patch({ natDone: 0 }),
  };
}

export type EquTraysBench = ReturnType<typeof useEquTrays>;

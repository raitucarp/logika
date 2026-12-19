"use client";

import { useState } from "react";
import type { EquLink, EquTrayTab, EquTraysConfig } from "@/data/schema/equinumerosity-lab";
import { setImage } from "./equ-tray-math";

interface TraysState {
  readonly tab: EquTrayTab;
  /** The learner's f : A → B and g : B → C (each diner, each plate, holds one cord in the pickers). */
  readonly f: EquLink[];
  readonly g: EquLink[];
  readonly isFlipped: boolean;
  readonly isComposed: boolean;
  readonly enumId: string;
  readonly isEmptyCase: boolean;
  readonly hasSharedDiner: boolean;
  readonly hasSharedPlate: boolean;
  /** Entries of the endless guest book checked so far. */
  readonly natDone: number;
}

/** The three trays: the tab in view, the maps the learner set, and each tab's switches. */
export function useEquTrays(config: EquTraysConfig) {
  const initial = (): TraysState => ({
    tab: config.tabs[0]?.id ?? "refl",
    f: config.f,
    g: config.g,
    isFlipped: false,
    isComposed: false,
    enumId: config.enumPresets[0]?.id ?? "",
    isEmptyCase: false,
    hasSharedDiner: false,
    hasSharedPlate: false,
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
    toggleFlip: () => setState((s) => ({ ...s, isFlipped: !s.isFlipped })),
    toggleCompose: () => setState((s) => ({ ...s, isComposed: !s.isComposed })),
    pickEnum: (enumId: string) => patch({ enumId, isEmptyCase: false }),
    toggleEmpty: () => setState((s) => ({ ...s, isEmptyCase: !s.isEmptyCase })),
    toggleSharedDiner: () => setState((s) => ({ ...s, hasSharedDiner: !s.hasSharedDiner })),
    toggleSharedPlate: () => setState((s) => ({ ...s, hasSharedPlate: !s.hasSharedPlate })),
    natStep: () => setState((s) => ({ ...s, natDone: Math.min(total, s.natDone + 1) })),
    natRun: () => patch({ natDone: total }),
    natReset: () => patch({ natDone: 0 }),
  };
}

export type EquTraysBench = ReturnType<typeof useEquTrays>;

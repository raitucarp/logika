"use client";

import { useState } from "react";
import type {
  EquinumerosityLink,
  EquinumerosityTrayTab,
  EquinumerosityTraysConfiguration,
} from "@/data/schema/equinumerosity-lab";
import { setImage } from "./equinumerosity-tray-math";

interface TraysState {
  readonly tab: EquinumerosityTrayTab;
  /** The learner's f : A → B and g : B → C (each diner, each plate, holds one cord in the pickers). */
  readonly firstLinks: EquinumerosityLink[];
  readonly secondLinks: EquinumerosityLink[];
  readonly isFlipped: boolean;
  readonly isComposed: boolean;
  readonly enumId: string;
  readonly isEmptyCase: boolean;
  readonly hasSharedDiner: boolean;
  readonly hasSharedPlate: boolean;
  /** Entries of the endless guest book checked so far. */
  readonly natDone: number;
}

const updateIsFlipped = (previous: TraysState) => ({ ...previous, isFlipped: !previous.isFlipped });
const updateIsComposed = (previous: TraysState) => ({ ...previous, isComposed: !previous.isComposed });
const updateIsEmptyCase = (previous: TraysState) => ({ ...previous, isEmptyCase: !previous.isEmptyCase });
const updateHasSharedDiner = (previous: TraysState) => ({ ...previous, hasSharedDiner: !previous.hasSharedDiner });
const updateHasSharedPlate = (previous: TraysState) => ({ ...previous, hasSharedPlate: !previous.hasSharedPlate });

/** The three trays: the tab in view, the maps the learner set, and each tab's switches. */
export function useEquinumerosityTrays(configuration: EquinumerosityTraysConfiguration) {
  const initial = (): TraysState => ({
    tab: configuration.tabs[0]?.id ?? "refl",
    firstLinks: configuration.firstFunction,
    secondLinks: configuration.secondFunction,
    isFlipped: false,
    isComposed: false,
    enumId: configuration.enumPresets[0]?.id ?? "",
    isEmptyCase: false,
    hasSharedDiner: false,
    hasSharedPlate: false,
    natDone: 0,
  });
  const [state, setState] = useState<TraysState>(initial);
  const patch = (changes: Partial<TraysState>) => {
    const updateState = (previous: TraysState) => ({ ...previous, ...changes });
    return setState(updateState);
  };
  const total = configuration.nat.values.length;

  return {
    state,
    setTab: (tab: EquinumerosityTrayTab) => patch({ tab }),
    setFirstLink: (from: string, to: string) => {
      const updateFirstLinks = (previous: TraysState) => ({
        ...previous,
        firstLinks: setImage(previous.firstLinks, from, to),
      });
      return setState(updateFirstLinks);
    },
    setSecondLink: (from: string, to: string) => {
      const updateSecondLinks = (previous: TraysState) => ({
        ...previous,
        secondLinks: setImage(previous.secondLinks, from, to),
      });
      return setState(updateSecondLinks);
    },
    resetMaps: () => patch({ firstLinks: configuration.firstFunction, secondLinks: configuration.secondFunction }),
    toggleFlip: () => setState(updateIsFlipped),
    toggleCompose: () => setState(updateIsComposed),
    pickEnum: (enumId: string) => patch({ enumId, isEmptyCase: false }),
    toggleEmpty: () => setState(updateIsEmptyCase),
    toggleSharedDiner: () => setState(updateHasSharedDiner),
    toggleSharedPlate: () => setState(updateHasSharedPlate),
    natStep: () => {
      const updateNatDone = (previous: TraysState) => ({ ...previous, natDone: Math.min(total, previous.natDone + 1) });
      return setState(updateNatDone);
    },
    natRun: () => patch({ natDone: total }),
    natReset: () => patch({ natDone: 0 }),
  };
}

export type EquinumerosityTraysBench = ReturnType<typeof useEquinumerosityTrays>;

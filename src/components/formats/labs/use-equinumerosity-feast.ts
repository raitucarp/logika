"use client";

import { useMemo, useState } from "react";
import { find, map, range } from "lodash-es";
import type { EquinumerosityFeastConfiguration } from "@/data/schema/equinumerosity-lab";
import type { FeastSpecification } from "./equinumerosity-feast-scene";
import { applyRule, numberText } from "./equinumerosity-math";
import { fill } from "./inverse-math-text";

/** Guests of the endless circle drawn on the stage, and how many of them carry a label. */
export const ENDLESS_DRAWN = 34;
export const ENDLESS_LABELLED = 12;

interface FeastState {
  readonly modeId: string;
  readonly laid: number;
  readonly picked: number | null;
}

const writeNumberText = (dinerNumber: number) => numberText(dinerNumber);
const updateLaidAndPicked = (previous: FeastState) => ({ ...previous, laid: 0, picked: null });

/** The feast's state: which seating, how many plates Inaq Sinah was asked to lay, which diner was clicked. */
export function useEquinumerosityFeast(configuration: EquinumerosityFeastConfiguration) {
  const [state, setState] = useState<FeastState>({ modeId: configuration.modes[0]?.id ?? "", laid: 0, picked: null });
  const mode = find(configuration.modes, { id: state.modeId }) ?? configuration.modes[0];
  const isEndless = mode?.kind === "endless";
  const rule = mode?.rule;
  const plateOf = (dinerNumber: number) => (rule ? applyRule(rule, dinerNumber) : dinerNumber);

  const specification: FeastSpecification = useMemo(() => {
    if (isEndless) {
      const shown = range(ENDLESS_LABELLED);
      const fillDinerNumber = (dinerNumber: number) =>
        fill(configuration.endlessTag, {
          n: numberText(dinerNumber),
          m: numberText(rule ? applyRule(rule, dinerNumber) : dinerNumber),
        });
      return {
        isEndless: true,
        diners: ENDLESS_DRAWN,
        plates: 0,
        before: map(shown, writeNumberText),
        after: map(shown, fillDinerNumber),
      };
    }
    const readDinerName = (dinerIndex: number) => configuration.dinerNames[dinerIndex] ?? String(dinerIndex + 1);
    const names = map(range(mode?.diners ?? 0), readDinerName);
    return { isEndless: false, diners: names.length, plates: mode?.plates ?? 0, before: names, after: names };
  }, [isEndless, mode, rule, configuration.dinerNames, configuration.endlessTag]);

  const max = isEndless ? ENDLESS_DRAWN : Math.min(specification.diners, specification.plates);
  const pickMode = (modeId: string) => setState({ modeId, laid: 0, picked: null });
  const layNext = () => {
    const layNextPlate = (previous: FeastState) => ({ ...previous, laid: Math.min(max, previous.laid + 1) });
    return setState(layNextPlate);
  };
  const layAll = () => {
    const layEveryPlate = (previous: FeastState) => ({ ...previous, laid: max });
    return setState(layEveryPlate);
  };
  const reset = () => setState(updateLaidAndPicked);
  const pick = (index: number) => {
    const updatePicked = (previous: FeastState) => ({ ...previous, picked: previous.picked === index ? null : index });
    return setState(updatePicked);
  };

  return { state, mode, isEndless, specification, max, plateOf, pickMode, layNext, layAll, reset, pick };
}

"use client";

import { useMemo, useState } from "react";
import { find, map, range } from "lodash-es";
import type { EquFeastConfig } from "@/data/schema/equinumerosity-lab";
import type { FeastSpec } from "./equ-feast-scene";
import { applyRule, numText } from "./equ-math";
import { fill } from "./inv-math";

/** Guests of the endless circle drawn on the stage, and how many of them carry a label. */
export const ENDLESS_DRAWN = 34;
export const ENDLESS_LABELLED = 12;

interface FeastState {
  readonly modeId: string;
  readonly laid: number;
  readonly picked: number | null;
}

/** The feast's state: which seating, how many plates Inaq Sinah was asked to lay, which diner was clicked. */
export function useEquFeast(config: EquFeastConfig) {
  const [state, setState] = useState<FeastState>({ modeId: config.modes[0]?.id ?? "", laid: 0, picked: null });
  const mode = find(config.modes, { id: state.modeId }) ?? config.modes[0];
  const isEndless = mode?.kind === "endless";
  const rule = mode?.rule;
  const plateOf = (n: number) => (rule ? applyRule(rule, n) : n);

  const spec: FeastSpec = useMemo(() => {
    if (isEndless) {
      const shown = range(ENDLESS_LABELLED);
      return {
        isEndless: true,
        diners: ENDLESS_DRAWN,
        plates: 0,
        before: map(shown, (n) => numText(n)),
        after: map(shown, (n) => fill(config.endlessTag, { n: numText(n), m: numText(rule ? applyRule(rule, n) : n) })),
      };
    }
    const names = map(range(mode?.diners ?? 0), (i) => config.dinerNames[i] ?? String(i + 1));
    return { isEndless: false, diners: names.length, plates: mode?.plates ?? 0, before: names, after: names };
  }, [isEndless, mode, rule, config.dinerNames, config.endlessTag]);

  const max = isEndless ? ENDLESS_DRAWN : Math.min(spec.diners, spec.plates);
  const pickMode = (modeId: string) => setState({ modeId, laid: 0, picked: null });
  const layNext = () => setState((s) => ({ ...s, laid: Math.min(max, s.laid + 1) }));
  const layAll = () => setState((s) => ({ ...s, laid: max }));
  const reset = () => setState((s) => ({ ...s, laid: 0, picked: null }));
  const pick = (i: number) => setState((s) => ({ ...s, picked: s.picked === i ? null : i }));

  return { state, mode, isEndless, spec, max, plateOf, pickMode, layNext, layAll, reset, pick };
}

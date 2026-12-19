import { useMemo, useState } from "react";
import { find, map, size } from "lodash-es";
import type { EquivalenceCloserConfig, EquivalenceHouse, EquivalencePropertyId } from "@/data/schema/equivalence-lab";
import { quotient, toArrows, verdicts, type Arrow } from "./eqv-relation-math";
import { witnessArrows } from "./eqv-format";
import { useEqvRelation } from "./use-eqv-relation";

/** The kin graph being drawn: its links, the chosen preset, what the last closing added and the groups it forms. */
export function useEqvCloser(config: EquivalenceCloserConfig, houses: EquivalenceHouse[]) {
  const domain = useMemo(() => map(houses, "id"), [houses]);
  const startRel = useMemo(() => toArrows(config.startLinks), [config.startLinks]);
  const { rel, selected, clickNode, replace } = useEqvRelation(domain, startRel);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [focused, setFocused] = useState<EquivalencePropertyId | null>(null);
  const [added, setAdded] = useState<number | null>(null);

  const report = verdicts(domain, rel);
  const isEqv = report.every(({ witness }) => witness === null);
  const classes = isEqv ? quotient(domain, rel) : null;
  const focus = witnessArrows(focused ? find(report, { id: focused })?.witness ?? null : null);

  const apply = (next: Arrow[]) => {
    setAdded(size(next) - size(rel));
    replace(next);
  };

  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
    if (!next) return;
    setPresetId(id);
    setAdded(null);
    replace(toArrows(next.links));
  };

  const clear = () => {
    setPresetId(null);
    setAdded(null);
    replace([]);
  };

  const draw = (id: string) => {
    setPresetId(null);
    setAdded(null);
    clickNode(id);
  };

  return { domain, rel, selected, presetId, focused, setFocused, added, report, isEqv, classes, focus, apply, loadPreset, clear, draw };
}

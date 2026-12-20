import { useMemo, useState } from "react";
import { find, map, size } from "lodash-es";
import type {
  EquivalenceCloserConfiguration,
  EquivalenceHouse,
  EquivalencePropertyId,
} from "@/data/schema/equivalence-lab";
import { quotient, verdicts } from "./equivalence-relation-math";
import { toArrows, type Arrow } from "./equivalence-arrows";
import { witnessArrows } from "./equivalence-format";
import { useEquivalenceRelation } from "./use-equivalence-relation";
import type { EquivalenceVerdict } from "./equivalence-relation-math";

const isMissingWitness = ({ witness }: EquivalenceVerdict) => witness === null;

/** The kin graph being drawn: its links, the chosen preset, what the last closing added and the groups it forms. */
export function useEquivalenceCloser(configuration: EquivalenceCloserConfiguration, houses: EquivalenceHouse[]) {
  const domain = useMemo(() => map(houses, "id"), [houses]);
  const startRelation = useMemo(() => toArrows(configuration.startLinks), [configuration.startLinks]);
  const { relation, selected, clickNode, replace } = useEquivalenceRelation(domain, startRelation);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [focused, setFocused] = useState<EquivalencePropertyId | null>(null);
  const [added, setAdded] = useState<number | null>(null);

  const report = verdicts(domain, relation);
  const isEquivalence = report.every(isMissingWitness);
  const classes = isEquivalence ? quotient(domain, relation) : null;
  const focus = witnessArrows(focused ? (find(report, { id: focused })?.witness ?? null) : null);

  const apply = (next: Arrow[]) => {
    setAdded(size(next) - size(relation));
    replace(next);
  };

  const loadPreset = (id: string) => {
    const next = find(configuration.presets, { id });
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

  return {
    domain,
    relation,
    selected,
    presetId,
    focused,
    setFocused,
    added,
    report,
    isEquivalence,
    classes,
    focus,
    apply,
    loadPreset,
    clear,
    draw,
  };
}

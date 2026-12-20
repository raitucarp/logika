"use client";

import { useMemo, useState } from "react";
import { find, includes, map } from "lodash-es";
import type { FunctionBasicsArrow, FunctionBasicsMapping } from "@/data/schema/function-basics-lab";
import { mapReport, sortArrows, toggleArrow } from "./function-basics-function-math";

/**
 * State of an editable mapping: the chosen preset, its arrows, and the argument picked first.
 * Click an argument, then a value: the arrow between them appears (or disappears).
 */
export function useFunctionBasicsMapping(presets: FunctionBasicsMapping[]) {
  const [presetId, setPresetId] = useState(presets[0]?.id ?? "");
  const preset = find(presets, { id: presetId }) ?? presets[0];
  const [arrows, setArrows] = useState<FunctionBasicsArrow[]>(preset?.arrows ?? []);
  const [picked, setPicked] = useState<string | null>(null);
  const [isEdited, setEdited] = useState(false);

  const domainIds = useMemo(() => map(preset?.domain ?? [], "id"), [preset]);
  const codomainIds = useMemo(() => map(preset?.codomain ?? [], "id"), [preset]);
  const sorted = useMemo(() => sortArrows(domainIds, codomainIds, arrows), [domainIds, codomainIds, arrows]);
  const report = useMemo(() => mapReport(domainIds, codomainIds, arrows), [domainIds, codomainIds, arrows]);

  const choose = (id: string) => {
    const next = find(presets, { id });
    if (!next) return;
    setPresetId(id);
    setArrows(next.arrows);
    setPicked(null);
    setEdited(false);
  };

  const clear = () => {
    setArrows([]);
    setPicked(null);
    setEdited(true);
  };

  const pickArgument = (id: string) => {
    if (includes(domainIds, id)) {
      const updatePicked = (previous: string | null) => (previous === id ? null : id);
      setPicked(updatePicked);
    }
  };

  /** Second click: toggles the arrow from the picked argument to this value. */
  const pickValue = (id: string) => {
    if (picked === null || !includes(codomainIds, id)) return;
    const updateArrows = (previous: FunctionBasicsArrow[]) => toggleArrow(previous, picked, id);
    setArrows(updateArrows);
    setEdited(true);
  };

  return { preset, presetId, arrows: sorted, report, picked, isEdited, choose, clear, pickArgument, pickValue };
}

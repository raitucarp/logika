import { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { OrderClassId, OrdersClassifierConfig, OrdersStone } from "@/data/schema/orders-lab";
import { classReport, toTuples, withDiagonal, withoutDiagonal } from "./ord-order-math";
import { usePropRelation } from "./use-prop-relation";

type Closure = "add" | "remove" | null;

/** The relation drawn on the stones, the chosen preset, and which kinds of order it currently is. */
export function useOrdClassifier(config: OrdersClassifierConfig, stones: OrdersStone[]) {
  const domain = useMemo(() => map(stones, "id"), [stones]);
  const { rel, selected, clickNode, replace } = usePropRelation(domain, toTuples(config.startArrows));
  const [focused, setFocused] = useState<OrderClassId | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [closure, setClosure] = useState<Closure>(null);

  const verdicts = classReport(domain, rel);

  const loadPreset = (id: string) => {
    const next = find(config.presets, { id });
    if (!next) return;
    setPresetId(id);
    setClosure(null);
    replace(toTuples(next.arrows));
  };

  const draw = (id: string) => {
    setPresetId(null);
    setClosure(null);
    clickNode(id);
  };

  const close = (kind: "add" | "remove") => {
    setPresetId(null);
    setClosure(kind);
    replace(kind === "add" ? withDiagonal(domain, rel) : withoutDiagonal(rel));
  };

  const clear = () => {
    setPresetId(null);
    setClosure(null);
    replace([]);
  };

  return { rel, selected, presetId, focused, setFocused, closure, verdicts, loadPreset, draw, close, clear };
}

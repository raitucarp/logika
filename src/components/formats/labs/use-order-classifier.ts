import { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { OrderClassId, OrdersClassifierConfiguration, OrdersStone } from "@/data/schema/orders-lab";
import { classReport, toTuples, withDiagonal, withoutDiagonal } from "./order-order-math";
import { usePropRelation } from "./use-prop-relation";

type Closure = "add" | "remove" | null;

type CloseKind = "add" | "remove";

/** The relation drawn on the stones, the chosen preset, and which kinds of order it currently is. */
export function useOrderClassifier(configuration: OrdersClassifierConfiguration, stones: OrdersStone[]) {
  const domain = useMemo(() => map(stones, "id"), [stones]);
  const { relation, selected, clickNode, replace } = usePropRelation(domain, toTuples(configuration.startArrows));
  const [focused, setFocused] = useState<OrderClassId | null>(null);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [closure, setClosure] = useState<Closure>(null);

  const verdicts = classReport(domain, relation);

  const loadPreset = (id: string) => {
    const next = find(configuration.presets, { id });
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

  const close = (kind: CloseKind) => {
    setPresetId(null);
    setClosure(kind);
    replace(kind === "add" ? withDiagonal(domain, relation) : withoutDiagonal(relation));
  };

  const clear = () => {
    setPresetId(null);
    setClosure(null);
    replace([]);
  };

  return { relation, selected, presetId, focused, setFocused, closure, verdicts, loadPreset, draw, close, clear };
}

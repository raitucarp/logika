import { useMemo, useState } from "react";
import { filter, find, map } from "lodash-es";
import type { RelationSetMaterialConfiguration, RelationSetMaterialRelationId } from "@/data/schema/relation-set-lab";
import { materialTest, relationKeys, subsetLabel, subsetsOf } from "./relation-set-math";

type Mode = "explore" | "exercise";
type Result = "hit" | "miss" | null;

/** The mat's relation on ℘(base set), the tiles raised so far and, in the exercise, the last try. */
export function useRelationSetMaterial(configuration: RelationSetMaterialConfiguration) {
  const [relationId, setRelationId] = useState<RelationSetMaterialRelationId>(
    configuration.relations[0]?.id ?? "subseteq"
  );
  const [mode, setMode] = useState<Mode>("explore");
  const [found, setFound] = useState<string[]>([]);
  const [missKey, setMissKey] = useState<string | null>(null);
  const [result, setResult] = useState<Result>(null);
  const [focusKey, setFocusKey] = useState<string | null>(null);

  const subsets = useMemo(() => subsetsOf(configuration.baseSet), [configuration.baseSet]);
  const labels = useMemo(() => map(subsets, subsetLabel), [subsets]);
  const relation = find(configuration.relations, { id: relationId }) ?? configuration.relations[0];
  const test = materialTest(relation.id, subsets);
  const allKeys = relationKeys(subsets.length, test);
  const isInFound = (allKey: string) => found.includes(allKey);
  const shown = mode === "explore" ? allKeys : filter(allKeys, isInFound);
  const isDone = mode === "exercise" && found.length === allKeys.length;

  const restart = () => {
    setFound([]);
    setMissKey(null);
    setResult(null);
  };
  const pickRelation = (id: RelationSetMaterialRelationId) => {
    setRelationId(id);
    restart();
  };
  const pick = (key: string) => {
    setFocusKey(key);
    if (mode === "explore") return;
    const isHit = allKeys.includes(key);
    setResult(isHit ? "hit" : "miss");
    setMissKey(isHit ? null : key);
    if (isHit && !found.includes(key)) setFound([...found, key]);
  };

  return {
    mode,
    setMode,
    found,
    setFound,
    missKey,
    result,
    focusKey,
    setFocusKey,
    subsets,
    labels,
    relation,
    test,
    allKeys,
    shown,
    isDone,
    restart,
    pickRelation,
    pick,
  };
}

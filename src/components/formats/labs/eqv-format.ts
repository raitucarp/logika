import { flatMap, get, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquivalenceHouse, EquivalenceVillageRelation } from "@/data/schema/equivalence-lab";
import { toArrows, type Arrow, type EqvWitness } from "./eqv-relation-math";

/** Fills `{{key}}` slots of a JSON template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) =>
  template.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => String(get(slots, key, whole)));

/** The houses a witness names, for the `{{x}}` / `{{y}}` / `{{z}}` slots of a break note. */
export const witnessSlots = (w: EqvWitness): Record<string, string> => ({ ...w });

/** Pairs of a counter-example: those present (`hot`) and the missing ones that would repair it (`ghosts`). */
export const witnessArrows = (w: EqvWitness | null): { hot: Arrow[]; ghosts: Arrow[] } =>
  w === null
    ? { hot: [], ghosts: [] }
    : match(w)
        .with({ kind: "missingLoop" }, ({ x }) => ({ hot: [], ghosts: [[x, x] as Arrow] }))
        .with({ kind: "oneWay" }, ({ x, y }) => ({ hot: [[x, y] as Arrow], ghosts: [[y, x] as Arrow] }))
        .with({ kind: "chain" }, ({ x, y, z }) => ({ hot: [[x, y], [y, z]] as Arrow[], ghosts: [[x, z] as Arrow] }))
        .exhaustive();

/** KaTeX listing of a relation, e.g. `R = \{ \langle a, b \rangle \}`. */
export const relationTex = (rel: Arrow[]) =>
  isEmpty(rel)
    ? "R = \\emptyset"
    : `R = \\{ ${join(map(rel, ([a, b]) => `\\langle ${a}, ${b} \\rangle`), ", ")} \\}`;

export const setTex = (members: (string | number)[]) =>
  isEmpty(members) ? "\\emptyset" : `\\{ ${join(members, ", ")} \\}`;

/** `[x]_R = \{ … \}`. */
export const classTex = (x: string | number, members: (string | number)[], sub = "R") =>
  `[${x}]_{${sub}} = ${setTex(members)}`;

/** `A/R = \{ \{…\}, \{…\} \}`. */
export const quotientTex = (classes: string[][]) =>
  `A/R = \\{ ${join(map(classes, (c) => setTex(c)), ",\\ ")} \\}`;

/** "Same trait" relation: ⟨x, y⟩ ∈ R exactly when both households share the fact. */
export const relationFromTrait = (houses: EquivalenceHouse[], trait: string): Arrow[] =>
  flatMap(houses, (x) =>
    flatMap(houses, (y): Arrow[] => (get(x.traits, trait) === get(y.traits, trait) ? [[x.id, y.id]] : []))
  );

export const villageRelation = (houses: EquivalenceHouse[], relation: EquivalenceVillageRelation): Arrow[] =>
  relation.trait ? relationFromTrait(houses, relation.trait) : toArrows(relation.links ?? []);

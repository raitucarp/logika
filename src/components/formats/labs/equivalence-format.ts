import { flatMap, get, isEmpty, join, map } from "lodash-es";
import { match } from "ts-pattern";
import type { EquivalenceHouse, EquivalenceVillageRelation } from "@/data/schema/equivalence-lab";
import { type EquivalenceWitness } from "./equivalence-relation-math";
import { toArrows, type Arrow } from "./equivalence-arrows";

interface WhenMissingLoopInput {
  x: string;
}

interface WhenOneWayInput {
  x: string;
  y: string;
}

interface WhenChainInput {
  x: string;
  y: string;
  z: string;
}

/** Fills `{{key}}` slots of a JSON template. */
export const fillSlots = (template: string, slots: Record<string, string | number>) => {
  const fillSlot = (whole: string, key: string) => String(get(slots, key, whole));
  return template.replace(/\{\{(\w+)\}\}/g, fillSlot);
};

/** The houses a witness names, for the `{{x}}` / `{{y}}` / `{{z}}` slots of a break note. */
export const witnessSlots = (witness: EquivalenceWitness): Record<string, string> => ({ ...witness });

interface HouseSpotlight {
  readonly hot: Arrow[];
  readonly ghosts: Arrow[];
}

const whenMissingLoop = ({ x }: WhenMissingLoopInput): HouseSpotlight => ({ hot: [], ghosts: [[x, x]] });
const whenOneWay = ({ x, y }: WhenOneWayInput): HouseSpotlight => ({ hot: [[x, y]], ghosts: [[y, x]] });
const whenChain = ({ x, y, z }: WhenChainInput): HouseSpotlight => ({
  hot: [
    [x, y],
    [y, z],
  ],
  ghosts: [[x, z]],
});

/** Pairs of a counter-example: those present (`hot`) and the missing ones that would repair it (`ghosts`). */
export const witnessArrows = (witness: EquivalenceWitness | null): HouseSpotlight =>
  witness === null
    ? { hot: [], ghosts: [] }
    : match(witness)
        .returnType<HouseSpotlight>()
        .with({ kind: "missingLoop" }, whenMissingLoop)
        .with({ kind: "oneWay" }, whenOneWay)
        .with({ kind: "chain" }, whenChain)
        .exhaustive();

/** KaTeX listing of a relation, e.g. `R = \{ \langle a, b \rangle \}`. */
export const relationTex = (relation: Arrow[]) => {
  const writePairTex = ([first, second]: Arrow) => `\\langle ${first}, ${second} \\rangle`;
  return isEmpty(relation) ? "R = \\emptyset" : `R = \\{ ${join(map(relation, writePairTex), ", ")} \\}`;
};

export const setTex = (members: (string | number)[]) =>
  isEmpty(members) ? "\\emptyset" : `\\{ ${join(members, ", ")} \\}`;

/** `[x]_R = \{ … \}`. */
export const classTex = (x: string | number, members: (string | number)[], sub = "R") =>
  `[${x}]_{${sub}} = ${setTex(members)}`;

const setTexClassMembers = (classMembers: string[]) => setTex(classMembers);

/** `A/R = \{ \{…\}, \{…\} \}`. */
export const quotientTex = (classes: string[][]) => `A/R = \\{ ${join(map(classes, setTexClassMembers), ",\\ ")} \\}`;

/** "Same trait" relation: ⟨x, y⟩ ∈ R exactly when both households share the fact. */
export const relationFromTrait = (houses: EquivalenceHouse[], trait: string): Arrow[] => {
  const linkHouseBySharedTrait = ({ traits, id }: EquivalenceHouse) => {
    const linkIfSameTrait = (y: EquivalenceHouse): Arrow[] =>
      get(traits, trait) === get(y.traits, trait) ? [[id, y.id]] : [];
    return flatMap(houses, linkIfSameTrait);
  };
  return flatMap(houses, linkHouseBySharedTrait);
};

export const villageRelation = (houses: EquivalenceHouse[], { trait, links }: EquivalenceVillageRelation): Arrow[] =>
  trait ? relationFromTrait(houses, trait) : toArrows(links ?? []);

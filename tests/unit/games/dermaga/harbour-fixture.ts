import { filter, flatMap, includes, map } from "lodash-es";
import game from "@/data/games/ekstensionalitas.json";
import { extensionOf, type DepotLike } from "@/components/games/dermaga/rules";
import type { DepotSpecification, Labels, NumberTest, Specification } from "@/components/games/dermaga/types";

/** A set-builder property as the JSON writes it: the number test is a plain string there. */
interface WrittenWhere {
  readonly tags?: string[];
  readonly number?: string;
  readonly min?: number;
  readonly max?: number;
}

interface WrittenDepot {
  readonly items?: string[];
  readonly where?: WrittenWhere;
  readonly sign?: string;
}

interface WrittenSpecification extends Omit<Specification, "depots"> {
  readonly depots: readonly WrittenDepot[];
}

interface WrittenLevel {
  readonly id: string;
  readonly objective: string;
  readonly specification: WrittenSpecification;
}

export interface HarbourLevel {
  readonly id: string;
  readonly objective: string;
  readonly specification: Specification;
}

const NUMBER_TESTS: readonly NumberTest[] = ["sempurna", "genap", "ganjil", "prima", "semua"];

const isNumberTest = (value: string | undefined): value is NumberTest => includes(NUMBER_TESTS, value);

const readDepot = ({ items, where, sign }: WrittenDepot): DepotSpecification => {
  if (!where) return { items, sign };
  const number = isNumberTest(where.number) ? where.number : undefined;
  return { items, sign, where: { ...where, number } };
};

const readLevel = ({ id, objective, specification }: WrittenLevel): HarbourLevel => ({
  id,
  objective,
  specification: { ...specification, depots: map(specification.depots, readDepot) },
});

const WRITTEN_LEVELS: readonly WrittenLevel[] = game.levels;

/** The ten levels of Dermaga Rempah, with their number tests read back into the game's own type. */
export const LEVELS: readonly HarbourLevel[] = map(WRITTEN_LEVELS, readLevel);

export const LABELS: Labels = game.labels;

/** Number tests written in the JSON that the game does not know (read back as no number test at all). */
export const unknownNumberTests = () => {
  const readDepots = ({ specification }: WrittenLevel) => specification.depots;
  const readNumber = ({ where }: WrittenDepot) => where?.number;
  const isUnknown = (number: string | undefined) => number !== undefined && !isNumberTest(number);
  return filter(map(flatMap(WRITTEN_LEVELS, readDepots), readNumber), isUnknown);
};

/** A warehouse of a level, joined into `host` (itself unless given). */
export const depotOf = (
  specification: DepotSpecification,
  index: number,
  universe: readonly string[] = [],
  host = index
): DepotLike => ({ index, host, specification, set: extensionOf(specification, universe) });

/** Every warehouse of a level, none of them joined yet. */
export const depotsOf = ({ depots, universe }: Specification): DepotLike[] => {
  const createDepot = (specification: DepotSpecification, index: number) =>
    depotOf(specification, index, universe ?? []);
  return depots.map(createDepot);
};

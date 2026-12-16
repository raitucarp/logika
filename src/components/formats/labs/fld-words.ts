import { find } from "lodash-es";
import type { FldLawId, FldLawWords, FldSystemId, FldSystemWords, OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";

const NO_LAW = (id: FldLawId): FldLawWords => ({ id, code: id, name: id, formula: "", failLine: "", proofIdea: "" });
const NO_SYSTEM = (id: FldSystemId): FldSystemWords => ({ id, label: id, name: id, extra: false, note: "", reasons: [] });

/** The wording of one law, falling back to its id if the JSON leaves it out. */
export const lawWords = (config: OrderedFieldsLabConfig, id: FldLawId) => find(config.laws, { id }) ?? NO_LAW(id);

/** The wording of one system, falling back to its id if the JSON leaves it out. */
export const systemWords = (config: OrderedFieldsLabConfig, id: FldSystemId) => find(config.systems, { id }) ?? NO_SYSTEM(id);

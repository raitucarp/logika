import { find } from "lodash-es";
import type {
  FieldLawId,
  FieldLawWords,
  FieldSystemId,
  FieldSystemWords,
  OrderedFieldsLabConfiguration,
} from "@/data/schema/ordered-fields-lab";

const NO_LAW = (id: FieldLawId): FieldLawWords => ({
  id,
  code: id,
  name: id,
  formula: "",
  failLine: "",
  proofIdea: "",
});
const NO_SYSTEM = (id: FieldSystemId): FieldSystemWords => ({
  id,
  label: id,
  name: id,
  extra: false,
  note: "",
  reasons: [],
});

/** The wording of one law, falling back to its id if the JSON leaves it out. */
export const lawWords = ({ laws }: OrderedFieldsLabConfiguration, id: FieldLawId) => find(laws, { id }) ?? NO_LAW(id);

/** The wording of one system, falling back to its id if the JSON leaves it out. */
export const systemWords = ({ systems }: OrderedFieldsLabConfiguration, id: FieldSystemId) =>
  find(systems, { id }) ?? NO_SYSTEM(id);

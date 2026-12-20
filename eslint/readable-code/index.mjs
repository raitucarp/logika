import { jsxDeclaredValues } from "./jsx-declared-values.mjs";
import { jsxWithoutLogic } from "./jsx-without-logic.mjs";
import { jsxShortComponents } from "./jsx-short-components.mjs";
import { namedCallbacks } from "./named-callbacks.mjs";
import { namedParameterTypes } from "./named-parameter-types.mjs";
import { unabbreviatedNames } from "./unabbreviated-names.mjs";

/** Rules that keep the code readable: full names, named types, named callbacks and declarative JSX. */
export const readableCode = {
  meta: { name: "readable-code" },
  rules: {
    "jsx-declared-values": jsxDeclaredValues,
    "jsx-short-components": jsxShortComponents,
    "jsx-without-logic": jsxWithoutLogic,
    "named-callbacks": namedCallbacks,
    "named-parameter-types": namedParameterTypes,
    "unabbreviated-names": unabbreviatedNames,
  },
};

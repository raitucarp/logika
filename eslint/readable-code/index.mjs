import { exportedComponentsCompose } from "./exported-components-compose.mjs";
import { jsxDeclaredValues } from "./jsx-declared-values.mjs";
import { jsxWithoutLogic } from "./jsx-without-logic.mjs";
import { jsxShortComponents } from "./jsx-short-components.mjs";
import { namedCallbacks } from "./named-callbacks.mjs";
import { namedParameterTypes } from "./named-parameter-types.mjs";
import { preferLodash } from "./prefer-lodash.mjs";
import { sharedClassLists } from "./shared-class-lists.mjs";
import { unabbreviatedNames } from "./unabbreviated-names.mjs";

/** Rules that keep the code readable: full names, named types, named callbacks, declarative JSX, lodash, shared looks. */
export const readableCode = {
  meta: { name: "readable-code" },
  rules: {
    "exported-components-compose": exportedComponentsCompose,
    "jsx-declared-values": jsxDeclaredValues,
    "jsx-short-components": jsxShortComponents,
    "jsx-without-logic": jsxWithoutLogic,
    "named-callbacks": namedCallbacks,
    "named-parameter-types": namedParameterTypes,
    "prefer-lodash": preferLodash,
    "shared-class-lists": sharedClassLists,
    "unabbreviated-names": unabbreviatedNames,
  },
};

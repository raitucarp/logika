"use client";

import { useMemo, useState } from "react";
import { map, some } from "lodash-es";
import type { FldLawId, FldSystemId, OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { eqF, writeFrac } from "./fld-math";
import { inspect } from "./fld-laws";
import { SYSTEMS } from "./fld-systems";
import { describeCheck } from "./fld-describe";
import { lawWords, systemWords } from "./fld-words";

interface BoardState {
  readonly systemId: FldSystemId;
  readonly law: FldLawId;
}

/** The board's state: which system and which law; the check itself is computed exactly from them. */
export function useFldBoard(config: OrderedFieldsLabConfig) {
  const [state, setState] = useState<BoardState>({ systemId: config.systems[0]?.id ?? "nat", law: "invAdd" });
  const sys = systemWords(config, state.systemId);
  const law = lawWords(config, state.law);
  const structure = SYSTEMS[sys.id];
  const check = useMemo(() => inspect(structure, state.law), [structure, state.law]);
  const description = describeCheck(config, law, sys, structure, check);

  /** The window's members, the ones the witness uses marked. */
  const w = check.witness;
  const members = map(structure.window, (x) => ({
    text: writeFrac(x),
    isMarked: w !== null && some([w.a, w.b, w.c], (y) => eqF(x, y)) && check.status !== "proved" && check.status !== "window",
  }));
  const partners = map(check.partners, ({ a, b }) => ({ a: writeFrac(a), b: b ? writeFrac(b) : null }));

  const chooseSystem = (systemId: FldSystemId) => setState((s) => ({ ...s, systemId }));
  const chooseLaw = (id: FldLawId) => setState((s) => ({ ...s, law: id }));
  return { ...state, sys, lawWords: law, check, description, members, partners, chooseSystem, chooseLaw };
}

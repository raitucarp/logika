"use client";

import { useMemo, useState } from "react";
import { map, some } from "lodash-es";
import type { FieldLawId, FieldSystemId, OrderedFieldsLabConfiguration } from "@/data/schema/ordered-fields-lab";
import { isSameFraction, writeFraction } from "./field-math";
import { inspect } from "./field-laws";
import { SYSTEMS } from "./field-systems";
import { describeCheck } from "./field-describe";
import { lawWords, systemWords } from "./field-words";
import type { Fraction } from "./field-math";

interface CreatePartnerInput {
  member: Fraction;
  partner: Fraction | null;
}

interface BoardState {
  readonly systemId: FieldSystemId;
  readonly law: FieldLawId;
}

const createPartner = ({ member, partner }: CreatePartnerInput) => ({
  first: writeFraction(member),
  second: partner ? writeFraction(partner) : null,
});

/** The board's state: which system and which law; the check itself is computed exactly from them. */
export function useFieldBoard(configuration: OrderedFieldsLabConfiguration) {
  const [state, setState] = useState<BoardState>({ systemId: configuration.systems[0]?.id ?? "nat", law: "invAdd" });
  const system = systemWords(configuration, state.systemId);
  const law = lawWords(configuration, state.law);
  const structure = SYSTEMS[system.id];
  const check = useMemo(() => inspect(structure, state.law), [structure, state.law]);
  const description = describeCheck(configuration, law, system, structure, check);

  /** The window's members, the ones the witness uses marked. */
  const witness = check.witness;
  const createMember = (x: Fraction) => {
    const isSameFractionCandidate = (y: Fraction) => isSameFraction(x, y);
    return {
      text: writeFraction(x),
      isMarked:
        witness !== null &&
        some([witness.firstFraction, witness.secondFraction, witness.thirdFraction], isSameFractionCandidate) &&
        check.status !== "proved" &&
        check.status !== "window",
    };
  };
  const members = map(structure.window, createMember);
  const partners = map(check.partners, createPartner);

  const chooseSystem = (systemId: FieldSystemId) => {
    const updateSystemId = (previous: BoardState) => ({ ...previous, systemId });
    return setState(updateSystemId);
  };
  const chooseLaw = (id: FieldLawId) => {
    const updateLaw = (previous: BoardState) => ({ ...previous, law: id });
    return setState(updateLaw);
  };
  return { ...state, system, lawWords: law, check, description, members, partners, chooseSystem, chooseLaw };
}

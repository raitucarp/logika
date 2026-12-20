import { every, find, map, size } from "lodash-es";
import { match } from "ts-pattern";
import type { FieldLawId } from "@/data/schema/ordered-fields-lab";
import { bySearch, isSameFraction, type Fraction } from "./field-math";
import { nonZero, type FieldStructure } from "./field-systems";
import type { FieldCheck } from "./field-law-types";
import { universal, UNIVERSAL } from "./field-universal-laws";
import { base, passOf, searchOrder, verdictOf } from "./field-law-search";

interface ReadMemberInput {
  member: Fraction;
}

interface IsMissingPartnerInput {
  partner: Fraction | null;
}

type OperationFunction = (firstFraction: Fraction, secondFraction: Fraction) => Fraction;

/** a + 0 = a or a × 1 = a, with the system's own 0 or 1; with no 1 at all, the law cannot be met. */
function identityLaw(
  structure: FieldStructure,
  law: FieldLawId,
  element: Fraction | null,
  operation: OperationFunction
): FieldCheck {
  if (!element) {
    const orderedMembers = searchOrder(structure);
    const lacksIdentity = (fraction: Fraction) => {
      const changesFraction = (otherFraction: Fraction) =>
        !isSameFraction(operation(fraction, otherFraction), fraction);
      return every(orderedMembers, changesFraction);
    };
    const killer = find(orderedMembers, lacksIdentity) ?? orderedMembers[0];
    return {
      ...base(law, size(orderedMembers)),
      status: "none",
      witness: {
        firstFraction: killer,
        secondFraction: killer,
        thirdFraction: killer,
        leftSide: killer,
        rightSide: killer,
      },
    };
  }
  const isChangedByIdentity = (fraction: Fraction) => !isSameFraction(operation(fraction, element), fraction);
  const bad = find(searchOrder(structure), isChangedByIdentity);
  const witness = bad
    ? {
        firstFraction: bad,
        secondFraction: element,
        thirdFraction: element,
        leftSide: operation(bad, element),
        rightSide: bad,
      }
    : null;
  return { ...base(law, size(structure.window)), status: verdictOf(structure, witness), witness, element };
}

type PartnerFunction = (fraction: Fraction) => Fraction | null;

/** Every member (every non-zero one, for ×) and its partner by the system's exact rule; null: none anywhere. */
function inverse(
  structure: FieldStructure,
  law: FieldLawId,
  members: Fraction[],
  partner: PartnerFunction,
  element: Fraction | null
): FieldCheck {
  const createPartner = (member: Fraction) => ({ member, partner: element ? partner(member) : null });
  const partners = map(members, createPartner);
  const readMember = ({ member }: ReadMemberInput) => member;
  const isMissingPartner = ({ partner }: IsMissingPartnerInput) => partner === null;
  const lonely = find(bySearch(partners, readMember), isMissingPartner);
  const witness = lonely
    ? {
        firstFraction: lonely.member,
        secondFraction: lonely.member,
        thirdFraction: lonely.member,
        leftSide: lonely.member,
        rightSide: lonely.member,
      }
    : null;
  return { ...base(law, size(members)), status: lonely ? "none" : passOf(structure), witness, partners, element };
}

/** Checks one law in one system, exactly: see `FldStatus` for what each ending means. */
export function inspect(structure: FieldStructure, law: FieldLawId): FieldCheck {
  const whenIdAdd = () => identityLaw(structure, law, structure.zero, structure.add);
  const whenMultiplicativeIdentity = () => identityLaw(structure, law, structure.one, structure.multiply);
  const whenAdditiveInverse = () => inverse(structure, law, structure.window, structure.negate, structure.zero);
  const whenMultiplicativeInverse = () => inverse(structure, law, nonZero(structure), structure.invert, structure.one);
  const whenComplete = () => ({
    ...base(law, 0),
    status: structure.isComplete ? passOf(structure) : ("none" as const),
  });
  const otherwiseUniversalLaw = () => {
    const universalLaw = UNIVERSAL[law];
    return universalLaw ? universal(structure, law, universalLaw) : { ...base(law, 0), status: "window" as const };
  };
  return match(law)
    .with("idAdd", whenIdAdd)
    .with("idMul", whenMultiplicativeIdentity)
    .with("invAdd", whenAdditiveInverse)
    .with("invMul", whenMultiplicativeInverse)
    .with("complete", whenComplete)
    .otherwise(otherwiseUniversalLaw);
}

/** The thirteen checks in the order of Indah's list. */
export const LAW_ORDER: FieldLawId[] = [
  "assocAdd",
  "assocMul",
  "commAdd",
  "commMul",
  "idAdd",
  "idMul",
  "invAdd",
  "distrib",
  "total",
  "ordAdd",
  "ordMul",
  "invMul",
  "complete",
];
export const RING_LAWS = LAW_ORDER.slice(0, 8);
export const ORDER_LAWS: FieldLawId[] = ["total", "ordAdd", "ordMul"];

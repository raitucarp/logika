import { compact, constant, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { RoundInformation } from "./round";
import { emptyRugs, dancersOnRug, sharedRugs, type Formation } from "./formation";
import type { Contract, Labels } from "./types";

/** Turns the saf into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, variables: Record<string, string | number>) => {
  const fillPlaceholder = (whole: string, key: string) => (key in variables ? String(variables[key]) : whole);
  return template.replace(/\{(\w+)\}/g, fillPlaceholder);
};

const cap = (contract: Contract) => upperFirst(contract);
export const contractTitle = (labels: Labels, contract: Contract) => labels[`title${cap(contract)}`];
const contractRule = (labels: Labels, contract: Contract) => labels[`rule${cap(contract)}`];
const contractExplain = (labels: Labels, contract: Contract) => labels[`explain${cap(contract)}`];
export const contractOk = (labels: Labels, contract: Contract) => labels[`ok${cap(contract)}`];
const contractHow = (labels: Labels, contract: Contract) => labels[`how${cap(contract)}`];

/** "Rasyid, Ilyas dan Hamdan". */
export const listText = ({ listJoin, listLast }: Labels, names: string[]) =>
  names.length <= 1 ? (names[0] ?? "") : `${join(names.slice(0, -1), listJoin)}${listLast}${names[names.length - 1]}`;

export const whoOn = ({ name }: RoundInformation, labels: Labels, formation: Formation, rug: string) =>
  listText(labels, map(dancersOnRug(formation, rug), name));

/** The board: title, its short rule and the sizes of the two rows (unrolled mats only). */
export function boardText(information: RoundInformation, labels: Labels, formation: Formation, answered: number) {
  const { titleSaksi, titleBalik, ruleSaksi, callNow, callDone, countLine } = labels;
  const { specification, name } = information;
  const called = specification.kind === "balik" ? formation.rugs[answered] : undefined;
  const whenAturTitle = () => contractTitle(labels, specification.contract ?? "bijektif");
  const title = match(specification.kind)
    .with("atur", whenAturTitle)
    .with("saksi", constant(titleSaksi))
    .with("balik", constant(titleBalik))
    .exhaustive();
  const whenAturRule = () => contractRule(labels, specification.contract ?? "bijektif");
  const whenBalik = () => (called ? fill(callNow, { mat: name(called) }) : callDone);
  const sub = match(specification.kind)
    .with("atur", whenAturRule)
    .with("saksi", constant(specification.rule ?? ruleSaksi))
    .with("balik", whenBalik)
    .exhaustive();
  return { title, sub, count: fill(countLine, { n: formation.dancers.length, m: formation.rugs.length }) };
}

/** What Aman Sabri's call asks for, read when a round opens. */
export function introText(information: RoundInformation, labels: Labels) {
  const { explainSaksi, explainBalik, explainKunci, explainGulung, roundIntro } = labels;
  const { specification } = information;
  const whenAturIntro = () => contractExplain(labels, specification.contract ?? "bijektif");
  const explain = match(specification.kind)
    .with("atur", whenAturIntro)
    .with("saksi", constant(explainSaksi))
    .with("balik", constant(explainBalik))
    .exhaustive();
  const extra = compact([specification.kunci ? explainKunci : null, specification.gulung ? explainGulung : null]);
  return join([fill(roundIntro, { call: specification.call }), explain, ...extra], " ");
}

/** Why a contract cannot be kept with the moves allowed (the right answer is Tolak). */
export function whyImpossible(information: RoundInformation, labels: Labels, formation: Formation) {
  const { whyBalikShared, whyBalikEmpty, whyTiedShared, whyTiedEmpty } = labels;
  const shared = sharedRugs(formation)[0];
  const empty = emptyRugs(formation)[0];
  const { specification, name } = information;
  const room = information.moves.gulung ? specification.rugs.length : formation.rugs.length;
  const variables = {
    n: formation.dancers.length,
    m: room,
    mat: name(shared ?? empty ?? ""),
    who: shared ? whoOn(information, labels, formation, shared) : "",
  };
  if (specification.kind === "balik") return fill(shared ? whyBalikShared : whyBalikEmpty, variables);
  if (specification.kunci) return fill(shared ? whyTiedShared : whyTiedEmpty, variables);
  return fill(
    match(specification.contract ?? "bijektif")
      .with("surjektif", constant(labels.whySurjektif))
      .with("injektif", constant(labels.whyInjektif))
      .with("bijektif", constant(labels.whyBijektif))
      .exhaustive(),
    variables
  );
}

/** How a refused contract could have been kept. */
export function howPossible(information: RoundInformation, labels: Labels, formation: Formation) {
  const { howBalik, howRoll, howAlready, howGulung } = labels;
  const { specification } = information;
  const variables = { n: formation.dancers.length, m: formation.rugs.length, all: specification.rugs.length };
  if (specification.kind === "balik") return howBalik;
  if (specification.kunci) return specification.gulung ? howRoll : howAlready;
  if (specification.gulung && formation.dancers.length !== formation.rugs.length) return fill(howGulung, variables);
  return fill(contractHow(labels, specification.contract ?? "bijektif"), variables);
}

/** Toast for a mat pointed out in a chant round. */
export function witnessText(information: RoundInformation, labels: Labels, formation: Formation, rug: string) {
  const { markEmpty, markShared } = labels;
  const isEmptyCase = dancersOnRug(formation, rug).length === 0;
  return fill(isEmptyCase ? markEmpty : markShared, {
    mat: information.name(rug),
    who: whoOn(information, labels, formation, rug),
  });
}

/** Hover note of a mat: who lands on it, or that it is empty or rolled. */
export function materialNote(
  information: RoundInformation,
  labels: Labels,
  formation: Formation,
  rug: string,
  isRolled: boolean
) {
  const { noteRolled, noteEmpty, noteOne, noteShared } = labels;
  const who = dancersOnRug(formation, rug);
  const variables = { mat: information.name(rug), who: whoOn(information, labels, formation, rug), n: who.length };
  if (isRolled) return fill(noteRolled, variables);
  return fill(
    match(who.length).with(0, constant(noteEmpty)).with(1, constant(noteOne)).otherwise(constant(noteShared)),
    variables
  );
}

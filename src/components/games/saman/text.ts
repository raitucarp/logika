import { compact, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { RoundInfo } from "./round";
import { emptyMats, onMat, sharedMats, type Formation } from "./rules";
import type { Contract, Labels } from "./types";

/** Turns the saf into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

const cap = (contract: Contract) => upperFirst(contract);
export const contractTitle = (labels: Labels, contract: Contract) => labels[`title${cap(contract)}`];
const contractRule = (labels: Labels, contract: Contract) => labels[`rule${cap(contract)}`];
const contractExplain = (labels: Labels, contract: Contract) => labels[`explain${cap(contract)}`];
export const contractOk = (labels: Labels, contract: Contract) => labels[`ok${cap(contract)}`];
const contractHow = (labels: Labels, contract: Contract) => labels[`how${cap(contract)}`];

/** "Rasyid, Ilyas dan Hamdan". */
export const listText = ({ listJoin, listLast }: Labels, names: string[]) =>
  names.length <= 1 ? (names[0] ?? "") : `${join(names.slice(0, -1), listJoin)}${listLast}${names[names.length - 1]}`;

export const whoOn = ({ name }: RoundInfo, labels: Labels, formation: Formation, m: string) => listText(labels, map(onMat(formation, m), name));

/** The board: title, its short rule and the sizes of the two rows (unrolled mats only). */
export function boardText(info: RoundInfo, labels: Labels, formation: Formation, answered: number) {
  const { titleSaksi, titleBalik, ruleSaksi, callNow, callDone, countLine } = labels;
  const { spec, name } = info;
  const called = spec.kind === "balik" ? formation.mats[answered] : undefined;
  const title = match(spec.kind)
    .with("atur", () => contractTitle(labels, spec.contract ?? "bijektif"))
    .with("saksi", () => titleSaksi)
    .with("balik", () => titleBalik)
    .exhaustive();
  const sub = match(spec.kind)
    .with("atur", () => contractRule(labels, spec.contract ?? "bijektif"))
    .with("saksi", () => spec.rule ?? ruleSaksi)
    .with("balik", () => (called ? fill(callNow, { mat: name(called) }) : callDone))
    .exhaustive();
  return { title, sub, count: fill(countLine, { n: formation.dancers.length, m: formation.mats.length }) };
}

/** What Aman Sabri's call asks for, read when a round opens. */
export function introText(info: RoundInfo, labels: Labels) {
  const { explainSaksi, explainBalik, explainKunci, explainGulung, roundIntro } = labels;
  const { spec } = info;
  const explain = match(spec.kind)
    .with("atur", () => contractExplain(labels, spec.contract ?? "bijektif"))
    .with("saksi", () => explainSaksi)
    .with("balik", () => explainBalik)
    .exhaustive();
  const extra = compact([spec.kunci ? explainKunci : null, spec.gulung ? explainGulung : null]);
  return join([fill(roundIntro, { call: spec.call }), explain, ...extra], " ");
}

/** Why a contract cannot be kept with the moves allowed (the right answer is Tolak). */
export function whyImpossible(info: RoundInfo, labels: Labels, formation: Formation) {
  const { whyBalikShared, whyBalikEmpty, whyTiedShared, whyTiedEmpty } = labels;
  const shared = sharedMats(formation)[0];
  const empty = emptyMats(formation)[0];
  const { spec, name } = info;
  const room = info.moves.gulung ? spec.mats.length : formation.mats.length;
  const vars = { n: formation.dancers.length, m: room, mat: name(shared ?? empty ?? ""), who: shared ? whoOn(info, labels, formation, shared) : "" };
  if (spec.kind === "balik") return fill(shared ? whyBalikShared : whyBalikEmpty, vars);
  if (spec.kunci) return fill(shared ? whyTiedShared : whyTiedEmpty, vars);
  return fill(
    match(spec.contract ?? "bijektif")
      .with("surjektif", () => labels.whySurjektif)
      .with("injektif", () => labels.whyInjektif)
      .with("bijektif", () => labels.whyBijektif)
      .exhaustive(),
    vars
  );
}

/** How a refused contract could have been kept. */
export function howPossible(info: RoundInfo, labels: Labels, formation: Formation) {
  const { howBalik, howRoll, howAlready, howGulung } = labels;
  const { spec } = info;
  const vars = { n: formation.dancers.length, m: formation.mats.length, all: spec.mats.length };
  if (spec.kind === "balik") return howBalik;
  if (spec.kunci) return spec.gulung ? howRoll : howAlready;
  if (spec.gulung && formation.dancers.length !== formation.mats.length) return fill(howGulung, vars);
  return fill(contractHow(labels, spec.contract ?? "bijektif"), vars);
}

/** Toast for a mat pointed out in a chant round. */
export function witnessText(info: RoundInfo, labels: Labels, formation: Formation, m: string) {
  const { markEmpty, markShared } = labels;
  const isEmptyCase = onMat(formation, m).length === 0;
  return fill(isEmptyCase ? markEmpty : markShared, { mat: info.name(m), who: whoOn(info, labels, formation, m) });
}

/** Hover note of a mat: who lands on it, or that it is empty or rolled. */
export function matNote(info: RoundInfo, labels: Labels, formation: Formation, m: string, isRolled: boolean) {
  const { noteRolled, noteEmpty, noteOne, noteShared } = labels;
  const who = onMat(formation, m);
  const vars = { mat: info.name(m), who: whoOn(info, labels, formation, m), n: who.length };
  if (isRolled) return fill(noteRolled, vars);
  return fill(match(who.length)
    .with(0, () => noteEmpty)
    .with(1, () => noteOne)
    .otherwise(() => noteShared), vars);
}

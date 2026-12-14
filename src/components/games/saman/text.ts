import { compact, join, map, upperFirst } from "lodash-es";
import { match } from "ts-pattern";
import type { RoundInfo } from "./round";
import { emptyMats, onMat, sharedMats, type Formation } from "./rules";
import type { Contract, Labels } from "./types";

/** Turns the saf into in-world Unicode text and teaching messages. */

/** Fills `{key}` placeholders; unknown keys (and KaTeX groups) are left untouched. */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole));

type Cap = Capitalize<Contract>;
const cap = (c: Contract) => upperFirst(c) as Cap;
export const contractTitle = (labels: Labels, c: Contract) => labels[`title${cap(c)}`];
const contractRule = (labels: Labels, c: Contract) => labels[`rule${cap(c)}`];
const contractExplain = (labels: Labels, c: Contract) => labels[`explain${cap(c)}`];
export const contractOk = (labels: Labels, c: Contract) => labels[`ok${cap(c)}`];
const contractHow = (labels: Labels, c: Contract) => labels[`how${cap(c)}`];

/** "Rasyid, Ilyas dan Hamdan". */
export const listText = (labels: Labels, names: string[]) =>
  names.length <= 1 ? (names[0] ?? "") : `${join(names.slice(0, -1), labels.listJoin)}${labels.listLast}${names[names.length - 1]}`;

export const whoOn = (info: RoundInfo, labels: Labels, f: Formation, m: string) => listText(labels, map(onMat(f, m), info.name));

/** The board: title, its short rule and the sizes of the two rows (unrolled mats only). */
export function boardText(info: RoundInfo, labels: Labels, f: Formation, answered: number) {
  const r = info.spec;
  const called = r.kind === "balik" ? f.mats[answered] : undefined;
  const title = match(r.kind)
    .with("atur", () => contractTitle(labels, r.contract ?? "bijektif"))
    .with("saksi", () => labels.titleSaksi)
    .with("balik", () => labels.titleBalik)
    .exhaustive();
  const sub = match(r.kind)
    .with("atur", () => contractRule(labels, r.contract ?? "bijektif"))
    .with("saksi", () => r.rule ?? labels.ruleSaksi)
    .with("balik", () => (called ? fill(labels.callNow, { mat: info.name(called) }) : labels.callDone))
    .exhaustive();
  return { title, sub, count: fill(labels.countLine, { n: f.dancers.length, m: f.mats.length }) };
}

/** What Aman Sabri's call asks for, read when a round opens. */
export function introText(info: RoundInfo, labels: Labels) {
  const r = info.spec;
  const explain = match(r.kind)
    .with("atur", () => contractExplain(labels, r.contract ?? "bijektif"))
    .with("saksi", () => labels.explainSaksi)
    .with("balik", () => labels.explainBalik)
    .exhaustive();
  const extra = compact([r.kunci ? labels.explainKunci : null, r.gulung ? labels.explainGulung : null]);
  return join([fill(labels.roundIntro, { call: r.call }), explain, ...extra], " ");
}

/** Why a contract cannot be kept with the moves allowed (the right answer is Tolak). */
export function whyImpossible(info: RoundInfo, labels: Labels, f: Formation) {
  const shared = sharedMats(f)[0];
  const empty = emptyMats(f)[0];
  const r = info.spec;
  const room = info.moves.gulung ? r.mats.length : f.mats.length;
  const vars = { n: f.dancers.length, m: room, mat: info.name(shared ?? empty ?? ""), who: shared ? whoOn(info, labels, f, shared) : "" };
  if (r.kind === "balik") return fill(shared ? labels.whyBalikShared : labels.whyBalikEmpty, vars);
  if (r.kunci) return fill(shared ? labels.whyTiedShared : labels.whyTiedEmpty, vars);
  return fill(
    match(r.contract ?? "bijektif")
      .with("surjektif", () => labels.whySurjektif)
      .with("injektif", () => labels.whyInjektif)
      .with("bijektif", () => labels.whyBijektif)
      .exhaustive(),
    vars
  );
}

/** How a refused contract could have been kept. */
export function howPossible(info: RoundInfo, labels: Labels, f: Formation) {
  const r = info.spec;
  const vars = { n: f.dancers.length, m: f.mats.length, all: r.mats.length };
  if (r.kind === "balik") return labels.howBalik;
  if (r.kunci) return r.gulung ? labels.howRoll : labels.howAlready;
  if (r.gulung && f.dancers.length !== f.mats.length) return fill(labels.howGulung, vars);
  return fill(contractHow(labels, r.contract ?? "bijektif"), vars);
}

/** Toast for a mat pointed out in a chant round. */
export function witnessText(info: RoundInfo, labels: Labels, f: Formation, m: string) {
  const empty = onMat(f, m).length === 0;
  return fill(empty ? labels.markEmpty : labels.markShared, { mat: info.name(m), who: whoOn(info, labels, f, m) });
}

/** Hover note of a mat: who lands on it, or that it is empty or rolled. */
export function matNote(info: RoundInfo, labels: Labels, f: Formation, m: string, rolled: boolean) {
  const who = onMat(f, m);
  const vars = { mat: info.name(m), who: whoOn(info, labels, f, m), n: who.length };
  if (rolled) return fill(labels.noteRolled, vars);
  return fill(who.length === 0 ? labels.noteEmpty : who.length === 1 ? labels.noteOne : labels.noteShared, vars);
}

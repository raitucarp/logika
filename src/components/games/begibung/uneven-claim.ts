import type * as THREE from "three";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import type { Linking } from "./linking";
import { unevenOf } from "./rules";
import { type Spot } from "./links";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, PasangStep, RantaiStep } from "./types";

interface WhenOkInput {
  full: number;
  left: Spot;
}

interface WhenGandaInput {
  spot: Spot;
}

export interface UnevenClaimContext {
  labels: Labels;
  state: SessionState;
  unevenOk: Labels["unevenOk"];
  spotName: Linking["spotName"];
  finish: Flow["finish"];
  spotKey: (spot: Spot, step: PasangStep | RantaiStep) => string;
  centre: () => THREE.Vector3 | null;
  mistake: Flow["mistake"];
  unevenGanda: Labels["unevenGanda"];
  unevenBelum: Labels["unevenBelum"];
  unevenLengkap: Labels["unevenLengkap"];
}

export const createUnevenClaim = ({
  labels,
  state,
  unevenOk,
  spotName,
  finish,
  spotKey,
  centre,
  mistake,
  unevenGanda,
  unevenBelum,
  unevenLengkap,
}: UnevenClaimContext) => {
  const uneven = (step: PasangStep) => {
    const [firstWord, secondWord] = wordsOf(labels, step);
    const uneven = unevenOf(step, state.links);
    const whenOk = ({ full, left }: WhenOkInput) => {
      const text = step.done ?? fill(unevenOk, { wfull: wordsOf(labels, step)[full], x: spotName(left) });
      void finish(text, { keys: [spotKey(left, step)], tone: "good" }, centre());
    };
    const whenGanda = ({ spot }: WhenGandaInput) =>
      mistake(fill(unevenGanda, { x: spotName(spot) }), { keys: [spotKey(spot, step)], tone: "bad" }, centre());
    const whenBelum = () => mistake(fill(unevenBelum, { wa: firstWord, wb: secondWord }), null, centre());
    const whenLengkap = () => mistake(unevenLengkap, null, centre());
    match(uneven)
      .with({ kind: "ok" }, whenOk)
      .with({ kind: "ganda" }, whenGanda)
      .with({ kind: "belum" }, whenBelum)
      .with({ kind: "lengkap" }, whenLengkap)
      .exhaustive();
  };

  return { uneven };
};

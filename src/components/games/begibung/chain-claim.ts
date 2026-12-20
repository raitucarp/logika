import type * as THREE from "three";
import { constant, filter, flatMap } from "lodash-es";
import { match } from "ts-pattern";
import type { Flow } from "./flow";
import { wordsOf } from "./words";
import type { Linking } from "./linking";
import { flawsOf, serveFlaw } from "./rules";
import { type Spot } from "./links";
import type { SessionState } from "./state";
import { fill } from "./text";
import type { Labels, PasangStep, RantaiStep } from "./types";

export interface ChainClaimContext {
  labels: Labels;
  state: SessionState;
  toast: Flow["toast"];
  flipBack: Labels["flipBack"];
  synchronize: Flow["synchronize"];
  flipDouble: Labels["flipDouble"];
  spotName: Linking["spotName"];
  flipLoose: Labels["flipLoose"];
  flipOk: Labels["flipOk"];
  spotKey: (spot: Spot, step: PasangStep | RantaiStep) => string;
  serveDouble: Labels["serveDouble"];
  serveLoose: Labels["serveLoose"];
  mistake: Flow["mistake"];
  chainBoardFlaw: Labels["chainBoardFlaw"];
  centre: () => THREE.Vector3 | null;
  chainOk: Labels["chainOk"];
}

export const createChainClaim = ({
  labels,
  state,
  toast,
  flipBack,
  synchronize,
  flipDouble,
  spotName,
  flipLoose,
  flipOk,
  spotKey,
  serveDouble,
  serveLoose,
  mistake,
  chainBoardFlaw,
  centre,
  chainOk,
}: ChainClaimContext) => {
  const flip = (step: PasangStep) => {
    const [firstWord, secondWord] = wordsOf(labels, step);
    state.isFlipped = !state.isFlipped;
    state.selected = null;
    if (!state.isFlipped) return void (toast(fill(flipBack, { wa: firstWord, wb: secondWord }), "info"), synchronize());
    const flaws = flawsOf(step, state.links, 0, 1);
    const double = filter(flaws.ganda, { row: 1 })[0];
    const loose = filter(flaws.lepas, { row: 1 })[0];
    const whenHasDouble = () => fill(flipDouble, { x: spotName(double), wa: firstWord });
    const whenHasLoose = () => fill(flipLoose, { x: spotName(loose) });
    const otherwiseText = () => fill(flipOk, { wa: firstWord, wb: secondWord });
    const text = match(double)
      .when(constant(double), whenHasDouble)
      .when(constant(loose), whenHasLoose)
      .otherwise(otherwiseText);
    state.flash = double || loose ? { keys: [spotKey(double ?? loose, step)], tone: "bad" } : null;
    toast(text, double || loose ? "bad" : "good");
    synchronize();
  };

  const chain = (step: RantaiStep) => {
    const words = wordsOf(labels, step);
    const createFlaw = (up: number) => {
      const flaw = serveFlaw(step, state.links, up, up + 1);
      return flaw ? [{ up, flaw }] : [];
    };
    const flaws = flatMap([0, 1], createFlaw);
    if (flaws.length > 0) {
      const { up, flaw } = flaws[0];
      const why = fill(flaw.kind === "ganda" ? serveDouble : serveLoose, { x: spotName(flaw.spot) });
      return mistake(
        fill(chainBoardFlaw, { wa: words[up], wb: words[up + 1], why }),
        { keys: [spotKey(flaw.spot, step)], tone: "bad" },
        centre()
      );
    }
    state.chained = true;
    state.selected = null;
    toast(fill(chainOk, { wa: words[0], wb: words[1], wc: words[2] }), "good");
    synchronize();
  };

  return { flip, chain };
};

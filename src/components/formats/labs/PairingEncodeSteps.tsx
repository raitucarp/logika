import React from "react";
import type { PairingBenchConfiguration, PairingDrawer, PairingNames } from "@/data/schema/pairing-lab";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inverse-math-text";
import { encodeSteps, herbOf } from "./pairing-math";
import { pairing } from "./PairingLabs.styles";

const PAIRING_ENCODE_STEPS = {
  aisleStep: { className: pairing.step({ tone: "aisle" }) },
  triangleStep: { className: pairing.step({ tone: "triangle" }) },
  resultStep: { className: pairing.step({ tone: "result" }) },
} as const;

interface PairingEncodeStepsProps {
  readonly configuration: PairingBenchConfiguration;
  readonly names: PairingNames;
  readonly target: PairingDrawer;
  /** The drawer written as a pair. */
  readonly pair: string;
}

/** From drawer to code: the diagonal, the triangle number before it, then the shift along it. */
export function PairingEncodeSteps({ configuration, names, target, pair }: PairingEncodeStepsProps) {
  const { aisle, sum, triangleNumber, code } = encodeSteps(target);
  return (
    <div className={pairing.steps()}>
      <div {...PAIRING_ENCODE_STEPS.aisleStep}>
        <RichMathText text={fill(configuration.diagonalStep, { n: target.first, m: target.second, s: aisle })} />
      </div>
      <div {...PAIRING_ENCODE_STEPS.triangleStep}>
        <RichMathText text={fill(configuration.triangleStep, { s: aisle, sum, t: triangleNumber })} />
      </div>
      <div {...PAIRING_ENCODE_STEPS.resultStep}>
        <RichMathText
          text={fill(configuration.shiftStep, {
            t: triangleNumber,
            n: target.first,
            code,
            pair,
            herb: herbOf(names, target),
          })}
        />
      </div>
    </div>
  );
}

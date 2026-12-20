import React from "react";
import { range } from "lodash-es";
import type { PairsLabCubeConfiguration } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { setTex } from "./pairs-math";
import { LAB_BADGES } from "./lab-looks";
import { lab } from "./lab.styles";
import { tupleCube as tupleCubeStyles } from "./TupleCubeCard.styles";

export const POWERS = [1, 2, 3];

interface CubeControlsProps {
  readonly configuration: PairsLabCubeConfiguration;
  readonly setSize: React.Dispatch<React.SetStateAction<number>>;
  readonly size: number;
  readonly setPower: React.Dispatch<React.SetStateAction<number>>;
  readonly power: number;
  readonly alphabet: string[];
}

/** The size of the alphabet and the length of the words. */
export function CubeControls({ configuration, setSize, size, setPower, power, alphabet }: CubeControlsProps) {
  const renderSizeButton = (index: number) => {
    const chooseSize = () => setSize(index);
    const sizeButtonClassName = lab.toggle({ active: size === index, shape: "circle" });
    return (
      <button key={index} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {index}
      </button>
    );
  };
  const sizeButtons = range(1, configuration.alphabet.length + 1).map(renderSizeButton);
  const renderPowerButton = (otherPower: number) => {
    const choosePower = () => setPower(otherPower);
    const powerButtonClassName = lab.toggle({ active: power === otherPower, shape: "circle" });
    return (
      <button key={otherPower} type={BUTTON_TYPE} onClick={choosePower} className={powerButtonClassName}>
        {otherPower}
      </button>
    );
  };
  const powerButtons = POWERS.map(renderPowerButton);
  const alphabetTex = `A = ${setTex(alphabet)}`;
  return (
    <div className={tupleCubeStyles.controls()}>
      <LabelledRow className={tupleCubeStyles.controlGroup()} label={configuration.sizeLabel}>
        {sizeButtons}
      </LabelledRow>
      <LabelledRow className={tupleCubeStyles.controlGroup()} label={configuration.powerLabel}>
        {powerButtons}
      </LabelledRow>
      <span className={LAB_BADGES.selection}>
        <MathTex tex={alphabetTex} />
      </span>
    </div>
  );
}

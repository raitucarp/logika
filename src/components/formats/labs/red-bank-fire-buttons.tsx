"use client";

import { PiFireBold, PiPlayBold, PiArrowCounterClockwiseBold, PiSparkleBold } from "react-icons/pi";
import type { RedBankConfiguration } from "@/data/schema/reduction-lab";
import { LabAction } from "./LabAction";
import { useRedBank } from "./use-red-bank";
import { lab } from "./lab.styles";
import { red } from "./ReductionLabs.styles";

interface FireButtonsProps {
  readonly state: ReturnType<typeof useRedBank>["state"];
  readonly count: number;
  readonly configuration: RedBankConfiguration;
  readonly bank: ReturnType<typeof useRedBank>;
}

/** Fire the rows one by one, all at once, or along the diagonal. */
export function FireButtons({ state, count, configuration, bank }: FireButtonsProps) {
  const diagonalButtonClassName = lab.toggle({ active: state.recorded >= count, outlined: true });
  return (
    <div className={red.row()}>
      <LabAction
        icon={PiFireBold}
        label={configuration.fireNextLabel}
        onClick={bank.fireNext}
        disabled={state.recorded >= count}
        className={lab.toggle({ active: state.recorded < count })}
      />
      <LabAction
        icon={PiPlayBold}
        label={configuration.fireAllLabel}
        onClick={bank.fireAll}
        disabled={state.recorded >= count}
      />
      <LabAction
        icon={PiSparkleBold}
        label={configuration.diagonalLabel}
        onClick={bank.playDiagonal}
        disabled={state.recorded < count}
        className={diagonalButtonClassName}
      />
      <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.resetLabel} onClick={bank.reset} />
    </div>
  );
}

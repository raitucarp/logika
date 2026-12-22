"use client";

import React from "react";
import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { match } from "ts-pattern";
import type { RedArgument } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { red } from "./ReductionLabs.styles";

/** Drag payload type of a slip. */
export const SLIP_MIME = "text/plain";

interface RedBenchSlipProps {
  readonly argument: RedArgument;
  readonly isChosen: boolean;
  /** null while the slip is still on the tray. */
  readonly isRight: boolean | null;
  readonly onChoose: (id: string) => void;
}

const RED_BENCH_SLIP = {
  argumentSlip: { type: BUTTON_TYPE, draggable: true },
  slipRow: { className: "flex items-center gap-1.5" },
} as const;

const whenWithoutIsRightAndChosen = () => "chosen" as const;
const whenWithoutIsRight = () => "idle" as const;
const whenRight = () => "right" as const;
const otherwiseTone = () => "wrong" as const;

/** One slip on the bench: drag it into a bin, or click it to open it. Once placed it shows whether the bin was right. */
export function RedBenchSlip({ argument, isChosen, isRight, onChoose }: RedBenchSlipProps) {
  const tone = match({ isRight, isChosen })
    .with({ isRight: null, isChosen: true }, whenWithoutIsRightAndChosen)
    .with({ isRight: null }, whenWithoutIsRight)
    .with({ isRight: true }, whenRight)
    .otherwise(otherwiseTone);
  const Mark = isRight ? PiCheckCircleBold : PiXCircleBold;
  const startDrag = ({ dataTransfer }: React.DragEvent<HTMLButtonElement>) =>
    dataTransfer.setData(SLIP_MIME, argument.id);
  const chooseSlip = () => onChoose(argument.id);
  const slipMark = isRight !== null ? <Mark className={red.mark({ right: isRight })} /> : null;
  const slipTag = argument.tag ? <span className={red.slipTag()}>{argument.tag}</span> : null;
  const argumentSlipClassName = red.slip({ tone, ring: isChosen && isRight !== null });
  return (
    <button
      {...RED_BENCH_SLIP.argumentSlip}
      onDragStart={startDrag}
      onClick={chooseSlip}
      className={argumentSlipClassName}
    >
      <span {...RED_BENCH_SLIP.slipRow}>
        {slipMark}
        <span>
          <RichMathText text={argument.title} />
        </span>
      </span>
      {slipTag}
    </button>
  );
}

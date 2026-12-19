"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { match } from "ts-pattern";
import type { RedArgument } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { red } from "./ReductionLabs.styles";

/** Drag payload type of a slip. */
export const SLIP_MIME = "text/plain";

interface RedBenchSlipProps {
  readonly arg: RedArgument;
  readonly isChosen: boolean;
  /** null while the slip is still on the tray. */
  readonly isRight: boolean | null;
  readonly onChoose: (id: string) => void;
}

/** One slip on the bench: drag it into a bin, or click it to open it. Once placed it shows whether the bin was right. */
export function RedBenchSlip({ arg, isChosen, isRight, onChoose }: RedBenchSlipProps) {
  const tone = match({ isRight, isChosen })
    .with({ isRight: null, isChosen: true }, () => "chosen" as const)
    .with({ isRight: null }, () => "idle" as const)
    .with({ isRight: true }, () => "right" as const)
    .otherwise(() => "wrong" as const);
  const Mark = isRight ? CheckCircle2 : XCircle;
  const startDrag = ({ dataTransfer }: React.DragEvent<HTMLButtonElement>) => dataTransfer.setData(SLIP_MIME, arg.id);
  const chooseSlip = () => onChoose(arg.id);
  const slipMark = isRight !== null ? <Mark className={red.mark({ right: isRight })} /> : null;
  const slipTag = arg.tag ? <span className={red.slipTag()}>{arg.tag}</span> : null;
  return (
    <button
      type="button"
      draggable
      onDragStart={startDrag}
      onClick={chooseSlip}
      className={red.slip({ tone, ring: isChosen && isRight !== null })}
    >
      <span className="flex items-center gap-1.5">
        {slipMark}
        <span><RichMathText text={arg.title} /></span>
      </span>
      {slipTag}
    </button>
  );
}

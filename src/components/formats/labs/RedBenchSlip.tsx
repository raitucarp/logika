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
  arg: RedArgument;
  chosen: boolean;
  /** null while the slip is still on the tray. */
  right: boolean | null;
  onChoose: (id: string) => void;
}

/** One slip on the bench: drag it into a bin, or click it to open it. Once placed it shows whether the bin was right. */
export function RedBenchSlip({ arg, chosen, right, onChoose }: RedBenchSlipProps) {
  const tone = match({ right, chosen })
    .with({ right: null, chosen: true }, () => "chosen" as const)
    .with({ right: null }, () => "idle" as const)
    .with({ right: true }, () => "right" as const)
    .otherwise(() => "wrong" as const);
  const Mark = right ? CheckCircle2 : XCircle;
  return (
    <button
      type="button"
      draggable
      onDragStart={(e) => e.dataTransfer.setData(SLIP_MIME, arg.id)}
      onClick={() => onChoose(arg.id)}
      className={red.slip({ tone, ring: chosen && right !== null })}
    >
      <span className="flex items-center gap-1.5">
        {right !== null && <Mark className={red.mark({ right })} />}
        <span><RichMathText text={arg.title} /></span>
      </span>
      {arg.tag && <span className={red.slipTag()}>{arg.tag}</span>}
    </button>
  );
}

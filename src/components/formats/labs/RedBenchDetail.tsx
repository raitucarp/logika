"use client";

import React from "react";
import { ArrowRight, Undo2 } from "lucide-react";
import { map } from "lodash-es";
import type { RedArgument, RedBenchConfig, RedBinId } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { flawOf } from "./red-math";
import { LAB_BUTTONS } from "./lab-looks";
import { red } from "./ReductionLabs.styles";

interface RedBenchDetailProps {
  readonly config: RedBenchConfig;
  readonly arg: RedArgument;
  /** The bin the slip lies in, or null while on the tray. */
  readonly bin: RedBinId | null;
  readonly isRight: boolean;
  readonly onPlace: (id: string, bin: RedBinId) => void;
  readonly onReturn: (id: string) => void;
}

const RED_BENCH_DETAIL = {
  plainStep: { className: red.step({ tone: "plain" }) },
  argumentTitle: { className: "font-semibold" },
  argumentClaim: { className: "mt-1" },
  arrowIcon: { className: "h-4 w-4 text-ink-muted" },
} as const;

interface MapArrowProps {
  readonly config: RedBenchConfig;
  readonly arg: RedArgument;
}

/** What the map of the slip goes from and to. */
function MapArrow({ config, arg }: MapArrowProps) {
  return (
    <div className={red.arrow()}>
      <span className={red.fact()}>
        {config.fromLabel} <RichMathText text={arg.fromTex} />
      </span>
      <ArrowRight {...RED_BENCH_DETAIL.arrowIcon} />
      <span className={red.fact()}>
        {config.toLabel} <RichMathText text={arg.toTex} />
      </span>
    </div>
  );
}

/** The open slip: its claim and map; once placed, whether the bin was right, the facts of the map and why. */
export function RedBenchDetail({ config, arg, bin, isRight, onPlace, onReturn }: RedBenchDetailProps) {
  const target = arg.known === "to" ? arg.fromTex : arg.toTex;
  const known = arg.known === "to" ? arg.toTex : arg.fromTex;
  const binButtons = map(config.bins, ({ id, label }) => {
    const placeHere = () => onPlace(arg.id, id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={placeHere} className={LAB_BUTTONS.outlined}>
        <RichMathText text={label} />
      </button>
    );
  });
  const placementText = isRight ? config.rightLine : config.wrongLine;
  const holdsText = arg.holds ? config.holdsYes : config.holdsNo;
  const flawClassName = red.step({ tone: flawOf(arg) === "sound" ? "ok" : "warn" });
  const returnSlip = () => onReturn(arg.id);
  const placementBody =
    bin === null ? (
      <div className={red.row()}>{binButtons}</div>
    ) : (
      <>
        <RichLine className={red.verdict({ ok: isRight })} text={placementText} />
        <div className={red.row()}>
          <span className={red.fact()}>
            {config.usesLabels[arg.uses]} · {holdsText}
          </span>
          <span className={red.fact()}>
            {config.knownLabel} <RichMathText text={known} />
          </span>
          <span className={red.fact()}>
            <RichMathText text={fill(config.claimLabel, { set: target })} />
          </span>
        </div>
        <RichLine className={flawClassName} text={config.flaws[flawOf(arg)]} />
        <RichLine className={red.note()} text={arg.why} />
        <LabAction icon={Undo2} label={config.returnLabel} onClick={returnSlip} />
      </>
    );
  return (
    <div className={red.panel()}>
      <div {...RED_BENCH_DETAIL.plainStep}>
        <RichLine className={RED_BENCH_DETAIL.argumentTitle.className} text={arg.title} />
        <RichLine className={RED_BENCH_DETAIL.argumentClaim.className} text={arg.claim} />
      </div>
      <FormulaBox className={red.texBox()} tex={arg.mapTex} />
      <MapArrow config={config} arg={arg} />

      {placementBody}
    </div>
  );
}

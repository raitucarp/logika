"use client";

import React from "react";
import { PiArrowRightBold, PiArrowUUpLeftBold } from "react-icons/pi";
import { map } from "lodash-es";
import type { RedArgument, RedBenchConfiguration, RedBinId } from "@/data/schema/reduction-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { flawOf } from "./red-math";
import { LAB_BUTTONS } from "./lab-looks";
import { red } from "./ReductionLabs.styles";

interface RenderBinButtonInput {
  id: RedBinId;
  label: string;
}

interface RedBenchDetailProps {
  readonly configuration: RedBenchConfiguration;
  readonly argument: RedArgument;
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
  readonly configuration: RedBenchConfiguration;
  readonly argument: RedArgument;
}

/** What the map of the slip goes from and to. */
function MapArrow({ configuration, argument }: MapArrowProps) {
  return (
    <div className={red.arrow()}>
      <span className={red.fact()}>
        {configuration.fromLabel} <RichMathText text={argument.fromTex} />
      </span>
      <PiArrowRightBold {...RED_BENCH_DETAIL.arrowIcon} />
      <span className={red.fact()}>
        {configuration.toLabel} <RichMathText text={argument.toTex} />
      </span>
    </div>
  );
}

/** The open slip: its claim and map; once placed, whether the bin was right, the facts of the map and why. */
export function RedBenchDetail({ configuration, argument, bin, isRight, onPlace, onReturn }: RedBenchDetailProps) {
  const target = argument.known === "to" ? argument.fromTex : argument.toTex;
  const known = argument.known === "to" ? argument.toTex : argument.fromTex;
  const renderBinButton = ({ id, label }: RenderBinButtonInput) => {
    const placeHere = () => onPlace(argument.id, id);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={placeHere} className={LAB_BUTTONS.outlined}>
        <RichMathText text={label} />
      </button>
    );
  };
  const binButtons = map(configuration.bins, renderBinButton);
  const placementText = isRight ? configuration.rightLine : configuration.wrongLine;
  const holdsText = argument.holds ? configuration.holdsYes : configuration.holdsNo;
  const flawClassName = red.step({ tone: flawOf(argument) === "sound" ? "ok" : "warn" });
  const returnSlip = () => onReturn(argument.id);
  const placementBody =
    bin === null ? (
      <div className={red.row()}>{binButtons}</div>
    ) : (
      <>
        <RichLine className={red.verdict({ ok: isRight })} text={placementText} />
        <div className={red.row()}>
          <span className={red.fact()}>
            {configuration.usesLabels[argument.uses]} · {holdsText}
          </span>
          <span className={red.fact()}>
            {configuration.knownLabel} <RichMathText text={known} />
          </span>
          <span className={red.fact()}>
            <RichMathText text={fill(configuration.claimLabel, { set: target })} />
          </span>
        </div>
        <RichLine className={flawClassName} text={configuration.flaws[flawOf(argument)]} />
        <RichLine className={red.note()} text={argument.why} />
        <LabAction icon={PiArrowUUpLeftBold} label={configuration.returnLabel} onClick={returnSlip} />
      </>
    );
  return (
    <div className={red.panel()}>
      <div {...RED_BENCH_DETAIL.plainStep}>
        <RichLine className={RED_BENCH_DETAIL.argumentTitle.className} text={argument.title} />
        <RichLine className={RED_BENCH_DETAIL.argumentClaim.className} text={argument.claim} />
      </div>
      <FormulaBox className={red.texBox()} tex={argument.mapTex} />
      <MapArrow configuration={configuration} argument={argument} />

      {placementBody}
    </div>
  );
}

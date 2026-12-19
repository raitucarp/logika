"use client";

import React from "react";
import { ArrowRight, Undo2 } from "lucide-react";
import { map } from "lodash-es";
import type { RedArgument, RedBenchConfig, RedBinId } from "@/data/schema/reduction-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { fill } from "./inv-math";
import { flawOf } from "./red-math";
import { lab } from "./lab.styles";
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

/** The open slip: its claim and map; once placed, whether the bin was right, the facts of the map and why. */
export function RedBenchDetail({ config, arg, bin, isRight, onPlace, onReturn }: RedBenchDetailProps) {
  const target = arg.known === "to" ? arg.fromTex : arg.toTex;
  const known = arg.known === "to" ? arg.toTex : arg.fromTex;
  const binButtons = map(config.bins, ({ id, label }) => {
    const placeHere = () => onPlace(arg.id, id);
    return (
      <button key={id} type="button" onClick={placeHere} className={lab.toggle({ outlined: true })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const placementText = isRight ? config.rightLine : config.wrongLine;
  const holdsText = arg.holds ? config.holdsYes : config.holdsNo;
  const flawClassName = red.step({ tone: flawOf(arg) === "sound" ? "ok" : "warn" });
  const returnSlip = () => onReturn(arg.id);
  const placementBody = bin === null ? (
    <div className={red.row()}>
      {binButtons}
    </div>
  ) : (
    <>
      <p className={red.verdict({ ok: isRight })}><RichMathText text={placementText} /></p>
      <div className={red.row()}>
        <span className={red.fact()}>{config.usesLabels[arg.uses]} · {holdsText}</span>
        <span className={red.fact()}>{config.knownLabel} <RichMathText text={known} /></span>
        <span className={red.fact()}><RichMathText text={fill(config.claimLabel, { set: target })} /></span>
      </div>
      <p className={flawClassName}><RichMathText text={config.flaws[flawOf(arg)]} /></p>
      <p className={red.note()}><RichMathText text={arg.why} /></p>
      <button type="button" onClick={returnSlip} className={lab.toggle({ outlined: true })}>
        <Undo2 className="mr-1 inline h-3.5 w-3.5" />{config.returnLabel}
      </button>
    </>
  );
  return (
    <div className={red.panel()}>
      <div className={red.step({ tone: "plain" })}>
        <p className="font-semibold"><RichMathText text={arg.title} /></p>
        <p className="mt-1"><RichMathText text={arg.claim} /></p>
      </div>
      <div className={red.texBox()}><MathTex tex={arg.mapTex} /></div>
      <div className={red.arrow()}>
        <span className={red.fact()}>{config.fromLabel} <RichMathText text={arg.fromTex} /></span>
        <ArrowRight className="h-4 w-4 text-ink-muted" />
        <span className={red.fact()}>{config.toLabel} <RichMathText text={arg.toTex} /></span>
      </div>

      {placementBody}
    </div>
  );
}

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
  config: RedBenchConfig;
  arg: RedArgument;
  /** The bin the slip lies in, or null while on the tray. */
  bin: RedBinId | null;
  right: boolean;
  onPlace: (id: string, bin: RedBinId) => void;
  onReturn: (id: string) => void;
}

/** The open slip: its claim and map; once placed, whether the bin was right, the facts of the map and why. */
export function RedBenchDetail({ config, arg, bin, right, onPlace, onReturn }: RedBenchDetailProps) {
  const target = arg.known === "to" ? arg.fromTex : arg.toTex;
  const known = arg.known === "to" ? arg.toTex : arg.fromTex;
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

      {bin === null ? (
        <div className={red.row()}>
          {map(config.bins, (b) => (
            <button key={b.id} type="button" onClick={() => onPlace(arg.id, b.id)} className={lab.toggle({ outlined: true })}>
              <RichMathText text={b.label} />
            </button>
          ))}
        </div>
      ) : (
        <>
          <p className={red.verdict({ ok: right })}><RichMathText text={right ? config.rightLine : config.wrongLine} /></p>
          <div className={red.row()}>
            <span className={red.fact()}>{config.usesLabels[arg.uses]} · {arg.holds ? config.holdsYes : config.holdsNo}</span>
            <span className={red.fact()}>{config.knownLabel} <RichMathText text={known} /></span>
            <span className={red.fact()}><RichMathText text={fill(config.claimLabel, { set: target })} /></span>
          </div>
          <p className={red.step({ tone: flawOf(arg) === "sound" ? "ok" : "warn" })}><RichMathText text={config.flaws[flawOf(arg)]} /></p>
          <p className={red.note()}><RichMathText text={arg.why} /></p>
          <button type="button" onClick={() => onReturn(arg.id)} className={lab.toggle({ outlined: true })}>
            <Undo2 className="mr-1 inline h-3.5 w-3.5" />{config.returnLabel}
          </button>
        </>
      )}
    </div>
  );
}

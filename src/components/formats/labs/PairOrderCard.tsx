"use client";

import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { uniq } from "lodash-es";
import type { PairsLabPairConfig } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { KuratowskiBoxesSvg } from "./KuratowskiBoxesSvg";
import { kuratowskiTex, pairTex, setTex } from "./pairs-math";
import { lab } from "./lab.styles";
import { pairOrder as s } from "./PairOrderCard.styles";

function SlotPicker({
  label,
  slot,
  elements,
  value,
  onPick,
}: {
  readonly label: string;
  readonly slot: "first" | "second";
  readonly elements: string[];
  readonly value: string;
  readonly onPick: (v: string) => void;
}) {
  const elementButtons = elements.map((el) => {
    const pickElement = () => onPick(el);
    return (
      <button
        key={el}
        type="button"
        onClick={pickElement}
        className={lab.toggle({ active: value === el, shape: "circle" })}
      >
        {el}
      </button>
    );
  });
  return (
    <div className={s.pickRow()}>
      <span className={s.pickLabel({ slot })}>{label}</span>
      {elementButtons}
    </div>
  );
}

export function PairOrderCard({ config }: { readonly config: PairsLabPairConfig }) {
  const [first, setFirst] = useState(config.elements[0]);
  const [second, setSecond] = useState(config.elements[1] ?? config.elements[0]);
  const isSame = first === second;

  const unorderedTex = `${setTex(uniq([first, second]))} = ${setTex(uniq([second, first]))}`;
  const orderedTex = `${pairTex(first, second)} ${isSame ? "=" : "\\neq"} ${pairTex(second, first)}`;
  const kTex = `${pairTex(first, second)} = ${kuratowskiTex(first, second)}`;
  const kSwapTex = `${pairTex(second, first)} = ${kuratowskiTex(second, first)}`;

  const swapElements = () => {
    setFirst(second);
    setSecond(first);
  };
  const panelClass = s.panel({ verdict: isSame ? "equal" : "different" });
  const verdictText = isSame ? config.equalVerdict : config.differentVerdict;
  const swappedFormula = !isSame ? <div className={s.formula()}><MathTex tex={kSwapTex} /></div> : null;
  const readFirstText = isSame ? config.sameElementNote : config.readFirstNote;
  const readSecondNote = !isSame ? (
    <p className={s.note()}>
      <RichMathText text={config.readSecondNote} />
    </p>
  ) : null;
  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow()}>{config.eyebrow}</span>
        <h2 className={lab.title()}>
          <RichMathText text={config.title} />
        </h2>
        <p className={text({ leading: "none", className: "mt-1" })}>
          <RichMathText text={config.hint} />
        </p>
      </div>

      <div className={surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-3" })}>
        <SlotPicker label={config.firstLabel} slot="first" elements={config.elements} value={first} onPick={setFirst} />
        <SlotPicker label={config.secondLabel} slot="second" elements={config.elements} value={second} onPick={setSecond} />
        <button
          type="button"
          onClick={swapElements}
          className={s.swap()}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" /> {config.swapLabel}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className={s.panel({ verdict: "equal" })}>
          <div className={lab.headerRow()}>
            <span className={lab.label({ size: "xs", caps: true })}>{config.unorderedLabel}</span>
            <span className={s.verdict({ equal: true })}>{config.equalVerdict}</span>
          </div>
          <div className={s.formula()}><MathTex tex={unorderedTex} /></div>
        </div>
        <div className={panelClass}>
          <div className={lab.headerRow()}>
            <span className={lab.label({ size: "xs", caps: true })}>{config.orderedLabel}</span>
            <span className={s.verdict({ equal: isSame })}>{verdictText}</span>
          </div>
          <div className={s.formula()}><MathTex tex={orderedTex} /></div>
        </div>
      </div>

      <div className={s.panel()}>
        <span className={lab.label({ size: "xs", caps: true })}>{config.kuratowskiLabel}</span>
        <KuratowskiBoxesSvg
          first={first}
          second={second}
          outerLabel={config.boxOuterLabel}
          firstLabel={config.boxFirstLabel}
          secondLabel={config.boxSecondLabel}
        />
        <div className={s.formula()}><MathTex tex={kTex} /></div>
        {swappedFormula}
        <p className={s.note()}>
          <RichMathText text={readFirstText} />
        </p>
        {readSecondNote}
      </div>
    </section>
  );
}

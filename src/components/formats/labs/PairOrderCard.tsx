"use client";

import React, { useState } from "react";
import type { PairsLabPairConfig } from "@/data/schema/pairs-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { KuratowskiBoxesSvg } from "./KuratowskiBoxesSvg";
import { kuratowskiTex, pairTex } from "./pairs-math";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { pairOrder as s } from "./PairOrderCard.styles";
import { PairVerdicts, ElementPickers } from "./PairOrderCard-parts";

export function PairOrderCard({ config }: { readonly config: PairsLabPairConfig }) {
  const [first, setFirst] = useState(config.elements[0]);
  const [second, setSecond] = useState(config.elements[1] ?? config.elements[0]);
  const isSame = first === second;

  const kTex = `${pairTex(first, second)} = ${kuratowskiTex(first, second)}`;
  const kSwapTex = `${pairTex(second, first)} = ${kuratowskiTex(second, first)}`;

  const swapElements = () => {
    setFirst(second);
    setSecond(first);
  };

  const swappedFormula = !isSame ? <FormulaBox className={s.formula()} tex={kSwapTex} /> : null;
  const readFirstText = isSame ? config.sameElementNote : config.readFirstNote;
  const readSecondNote = !isSame ? <RichLine className={s.note()} text={config.readSecondNote} /> : null;
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <LabHeading tone={LAB_TONES.primary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />

      <ElementPickers config={config} first={first} setFirst={setFirst} second={second} setSecond={setSecond} swapElements={swapElements} />

      <PairVerdicts first={first} second={second} isSame={isSame} config={config} />

      <LabelledRow className={s.panel()} label={config.kuratowskiLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        <KuratowskiBoxesSvg
          first={first}
          second={second}
          outerLabel={config.boxOuterLabel}
          firstLabel={config.boxFirstLabel}
          secondLabel={config.boxSecondLabel}
        />
        <FormulaBox className={s.formula()} tex={kTex} />
        {swappedFormula}
        <RichLine className={s.note()} text={readFirstText} />
        {readSecondNote}
      </LabelledRow>
    </section>
  );
}

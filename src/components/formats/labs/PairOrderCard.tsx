"use client";

import React, { useState } from "react";
import type { PairsLabPairConfiguration } from "@/data/schema/pairs-lab";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { KuratowskiBoxesSvg } from "./KuratowskiBoxesSvg";
import { kuratowskiTex, pairTex } from "./pairs-math";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { pairOrder as pairOrderStyles } from "./PairOrderCard.styles";
import { PairVerdicts, ElementPickers } from "./PairOrderCard-parts";

interface PairOrderCardProps {
  readonly configuration: PairsLabPairConfiguration;
}

export function PairOrderCard({ configuration }: PairOrderCardProps) {
  const [first, setFirst] = useState(configuration.elements[0]);
  const [second, setSecond] = useState(configuration.elements[1] ?? configuration.elements[0]);
  const isSame = first === second;

  const definitionTex = `${pairTex(first, second)} = ${kuratowskiTex(first, second)}`;
  const swappedDefinitionTex = `${pairTex(second, first)} = ${kuratowskiTex(second, first)}`;

  const swapElements = () => {
    setFirst(second);
    setSecond(first);
  };

  const swappedFormula = !isSame ? (
    <FormulaBox className={pairOrderStyles.formula()} tex={swappedDefinitionTex} />
  ) : null;
  const readFirstText = isSame ? configuration.sameElementNote : configuration.readFirstNote;
  const readSecondNote = !isSame ? (
    <RichLine className={pairOrderStyles.note()} text={configuration.readSecondNote} />
  ) : null;
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <LabHeading
        tone={LAB_TONES.primary}
        eyebrow={configuration.eyebrow}
        title={configuration.title}
        hint={configuration.hint}
      />

      <ElementPickers
        configuration={configuration}
        first={first}
        setFirst={setFirst}
        second={second}
        setSecond={setSecond}
        swapElements={swapElements}
      />

      <PairVerdicts first={first} second={second} isSame={isSame} configuration={configuration} />

      <LabelledRow
        className={pairOrderStyles.panel()}
        label={configuration.kuratowskiLabel}
        labelClassName={LAB_LOOKS.smallCapsLabel}
      >
        <KuratowskiBoxesSvg
          first={first}
          second={second}
          outerLabel={configuration.boxOuterLabel}
          firstLabel={configuration.boxFirstLabel}
          secondLabel={configuration.boxSecondLabel}
        />
        <FormulaBox className={pairOrderStyles.formula()} tex={definitionTex} />
        {swappedFormula}
        <RichLine className={pairOrderStyles.note()} text={readFirstText} />
        {readSecondNote}
      </LabelledRow>
    </section>
  );
}

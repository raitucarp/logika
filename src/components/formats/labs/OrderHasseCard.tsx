"use client";

import { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type { OrdersHasseConfiguration, OrdersPosetConfiguration } from "@/data/schema/orders-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { OrderHasseSvg } from "./OrderHasseSvg";
import { covers, fillTemplate, levels, pairCount } from "./order-poset-math";
import { posetFrom } from "./order-poset-families";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { order } from "./OrdersLabs.styles";
import { StrictnessTabs } from "./OrderHasseCard-parts";
import { readPicks } from "./order-hasse-card-helpers";

interface OrderHasseCardProps {
  readonly configuration: OrdersHasseConfiguration;
}

/** Lab 2: Hasse diagrams of ⊆ and "divides"; pick two members to see whether they compare. */
export function OrderHasseCard({ configuration }: OrderHasseCardProps) {
  const [posetId, setPosetId] = useState(configuration.posets[0]?.id ?? "");
  const [isStrict, setStrict] = useState(false);
  const [picks, setPicks] = useState<string[]>([]);

  const posetConfiguration = find(configuration.posets, { id: posetId }) ?? configuration.posets[0];
  const poset = useMemo(() => posetFrom(posetConfiguration.source), [posetConfiguration]);
  const layers = useMemo(() => levels(poset), [poset]);
  const lines = useMemo(() => covers(poset), [poset]);
  const reading = readPicks(configuration, poset, posetConfiguration, isStrict, picks);
  const count = String(pairCount(poset, isStrict));

  const choosePoset = (id: string) => {
    setPosetId(id);
    setPicks([]);
  };
  const pick = (id: string) => {
    const updatePicks = (previous: string[]) => (previous.length >= 2 ? [id] : [...previous, id]);
    return setPicks(updatePicks);
  };
  const renderPosetButton = ({ id, label }: OrdersPosetConfiguration) => {
    const chooseThisPoset = () => choosePoset(id);
    const posetButtonClassName = lab.toggle({ active: id === posetConfiguration.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseThisPoset} className={posetButtonClassName}>
        <RichMathText text={label} />
      </button>
    );
  };

  const posetButtons = map(configuration.posets, renderPosetButton);
  const pairCountTex = fillTemplate(isStrict ? configuration.strictPairCountTex : configuration.pairCountTex, {
    n: count,
  });
  const chooseLoose = () => setStrict(false);
  const chooseStrict = () => setStrict(true);
  const strictnessNote = isStrict ? configuration.strictNote : configuration.nonStrictNote;
  const verdictTag =
    reading.tag && reading.tone !== "idle" ? (
      <span className={order.verdictTag({ tone: reading.tone })}>{reading.tag}</span>
    ) : null;
  const readingFormula = reading.formula ? <FormulaBox className={order.formula()} tex={reading.formula} /> : null;
  const clearPicks = () => setPicks([]);
  const clearButton =
    picks.length > 0 ? (
      <button type={BUTTON_TYPE} onClick={clearPicks} className={LAB_BUTTONS.outlined}>
        {configuration.clearLabel}
      </button>
    ) : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={configuration}>
      <LabelledRow className={prop.row()} label={configuration.posetsLabel}>
        {posetButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={posetConfiguration.note} />

      <div className={prop.layout()}>
        <div className={order.hasseFrame()}>
          <OrderHasseSvg poset={poset} layers={layers} lines={lines} isStrict={isStrict} picks={picks} onPick={pick} />
          <FormulaBox className={prop.relationBox()} tex={pairCountTex} />
        </div>
        <div className={prop.panel()}>
          <StrictnessTabs
            configuration={configuration}
            chooseLoose={chooseLoose}
            isStrict={isStrict}
            chooseStrict={chooseStrict}
          />
          <RichLine className={prop.note()} text={strictnessNote} />
          <div className={order.verdict({ tone: reading.tone })}>
            {verdictTag}
            <RichLine text={reading.note} />
            {readingFormula}
          </div>
          {clearButton}
        </div>
      </div>
    </LabCard>
  );
}

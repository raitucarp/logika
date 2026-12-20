"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { includes, size, without } from "lodash-es";
import type { RussellHarborConfiguration, RussellHarborItem } from "@/data/schema/russell-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES, LAB_EYEBROWS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as russellStyles } from "./RussellLabs.styles";
import { ProbePanel, HarborPanels } from "./RussellHarborCard-parts";

const TAP_SHRINK = { scale: 0.94 };

const increaseProbe = (current: number) => current + 1;

interface RussellHarborCardProps {
  readonly configuration: RussellHarborConfiguration;
}

export function RussellHarborCard({ configuration }: RussellHarborCardProps) {
  const [memberIds, setMemberIds] = useState<string[]>(configuration.defaultIds);
  const [probe, setProbe] = useState(0);

  const isProbeDone = probe >= size(configuration.probeSteps);

  const toggle = (id: string) => {
    const updateMemberIds = (previous: string[]) =>
      includes(previous, id) ? without(previous, id) : [...previous, id];
    return setMemberIds(updateMemberIds);
  };

  function reset() {
    setMemberIds(configuration.defaultIds);
    setProbe(0);
  }

  const safeBadge = isProbeDone ? (
    <span className={LAB_BADGES.solid}>
      <RichMathText text={configuration.safeBadge} />
    </span>
  ) : null;
  const renderPoolButton = ({ id, tex }: RussellHarborItem) => {
    const isMember = includes(memberIds, id);
    const toggleShip = () => toggle(id);
    const shipButtonClassName = lab.memberToggle({ active: isMember, shape: "mono", fill: "secondary" });
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={toggleShip}
        className={shipButtonClassName}
      >
        <MathTex tone={mathToneOn(isMember)} tex={tex} />
      </motion.button>
    );
  };
  const poolButtons = configuration.pool.map(renderPoolButton);

  const probeNext = () => setProbe(increaseProbe);

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.eyebrow} title={configuration.title} look={LAB_EYEBROWS.gold} />
        {safeBadge}
      </div>
      <RichLine className={LAB_LOOKS.intro} text={configuration.intro} />
      <FormulaBox className={russellStyles.formula()} tex={configuration.formulaTex} />

      <div className={LAB_STACKS.regular}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.baseSetLabel}</div>
        <div className={LAB_LOOKS.wrappingRow}>{poolButtons}</div>
      </div>

      <HarborPanels configuration={configuration} memberIds={memberIds} />

      <ProbePanel
        configuration={configuration}
        probe={probe}
        isProbeDone={isProbeDone}
        probeNext={probeNext}
        reset={reset}
      />
    </section>
  );
}

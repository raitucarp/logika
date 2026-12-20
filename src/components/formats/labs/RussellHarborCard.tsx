"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { includes, size, without } from "lodash-es";
import type { RussellHarborConfig } from "@/data/schema/russell-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { LAB_BADGES, LAB_EYEBROWS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as s } from "./RussellLabs.styles";
import { ProbePanel, HarborPanels } from "./RussellHarborCard-parts";

const TAP_SHRINK = { scale: 0.94 };

export function RussellHarborCard({ config }: { readonly config: RussellHarborConfig }) {
  const [memberIds, setMemberIds] = useState<string[]>(config.defaultIds);
  const [probe, setProbe] = useState(0);

  const isProbeDone = probe >= size(config.probeSteps);

  const toggle = (id: string) => setMemberIds((prev) => (includes(prev, id) ? without(prev, id) : [...prev, id]));

  function reset() {
    setMemberIds(config.defaultIds);
    setProbe(0);
  }

  const safeBadge = isProbeDone ? (
    <span className={LAB_BADGES.solid}>
      <RichMathText text={config.safeBadge} />
    </span>
  ) : null;
  const poolButtons = config.pool.map(({ id, tex }) => {
    const isMember = includes(memberIds, id);
    const toggleShip = () => toggle(id);
    const shipButtonClassName = lab.memberToggle({ active: isMember, shape: "mono", fill: "secondary" });
    return (
      <motion.button key={id} type={BUTTON_TYPE} whileTap={TAP_SHRINK} onClick={toggleShip} className={shipButtonClassName}>
        <MathTex tone={mathToneOn(isMember)} tex={tex} />
      </motion.button>
    );
  });

  const probeNext = () => setProbe((p) => p + 1);

  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.eyebrow} title={config.title} look={LAB_EYEBROWS.gold} />
        {safeBadge}
      </div>
      <RichLine className={LAB_LOOKS.intro} text={config.intro} />
      <FormulaBox className={s.formula()} tex={config.formulaTex} />

      <div className={LAB_STACKS.regular}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.setALabel}</div>
        <div className={LAB_LOOKS.wrappingRow}>{poolButtons}</div>
      </div>

      <HarborPanels config={config} memberIds={memberIds} />

      <ProbePanel config={config} probe={probe} isProbeDone={isProbeDone} probeNext={probeNext} reset={reset} />
    </section>
  );
}

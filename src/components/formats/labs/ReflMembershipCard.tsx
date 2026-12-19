"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { isEmpty, size } from "lodash-es";
import type { ReflMembershipConfig } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { toggleMember } from "./pairs-math";
import { fenceItems, membershipPairs, membershipTex } from "./refl-membership-math";
import { ReflMembershipGrid } from "./ReflMembershipGrid";
import { ReflWildChain } from "./ReflWildChain";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";

const TAP_SHRINK = { scale: 0.94 };

/** Experiment 2: membership inside a given set A is a fine set; membership among ALL sets is not. */
export function ReflMembershipCard({ config }: { readonly config: ReflMembershipConfig }) {
  const [ids, setIds] = useState<string[]>(config.defaultIds);
  const [wildStep, setWildStep] = useState(0);

  const fence = fenceItems(config.universe, ids);
  const pairCount = size(membershipPairs(fence));

  function reset() {
    setIds(config.defaultIds);
    setWildStep(0);
  }

  const memberButtons = config.universe.map(({ id, tex }) => {
    const toggleThisMember = () => setIds((prev) => toggleMember(prev, id));
    return (
      <motion.button
        key={id}
        type="button"
        whileTap={TAP_SHRINK}
        onClick={toggleThisMember}
        className={lab.memberToggle({ active: ids.includes(id), shape: "mono", fill: "secondary" })}
      >
        <MathTex tone={mathToneOn(ids.includes(id))} tex={tex} />
      </motion.button>
    );
  });
  const fencePanel = isEmpty(fence) ? (
    <p className={s.note()}><RichMathText text={config.emptyFenceNote} /></p>
  ) : (
    <ReflMembershipGrid fence={fence} cornerTex={config.gridCornerTex} />
  );
  const showNextStep = () => setWildStep((n) => n + 1);
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "secondary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        <span className={lab.badge({ tone: "hint" })}><RichMathText text={config.safeBadge} /></span>
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.fenceLabel} /></div>
        <div className={s.pickRow()}>
          {memberButtons}
        </div>
      </div>

      <div className={s.layout()}>
        <div className="space-y-2">
          <div className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.gridTitle} /></div>
          {fencePanel}
        </div>
        <div className="space-y-2">
          <div className={lab.headerRow()}>
            <div className={lab.label({ size: "xs", caps: true })}><RichMathText text={config.pairsTitle} /></div>
            <span className={lab.badge({ tone: "selection" })}>{pairCount}</span>
          </div>
          <div className={s.formula()}><MathTex tex={config.fenceFormulaTex} /></div>
          <div className={s.formula()}><MathTex tex={membershipTex(config.pairsNameTex, fence)} /></div>
        </div>
      </div>

      <ReflWildChain config={config} step={wildStep} onAdvance={showNextStep} />

      <button type="button" onClick={reset} className={lab.toggle({ shape: "pill" })}>{config.resetLabel}</button>
    </section>
  );
}

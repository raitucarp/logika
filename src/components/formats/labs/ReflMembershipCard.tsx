"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { isEmpty, size } from "lodash-es";
import type { ReflMembershipConfig, ReflSetItem } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { toggleMember } from "./pairs-math";
import { fenceItems, membershipPairs, membershipTex } from "./refl-membership-math";
import { ReflMembershipGrid } from "./ReflMembershipGrid";
import { ReflWildChain } from "./ReflWildChain";
import { LAB_BADGES, LAB_BUTTONS, LAB_EYEBROWS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";

const TAP_SHRINK = { scale: 0.94 };

interface FenceFormulasProps {
  readonly fence: ReflSetItem[];
  readonly config: ReflMembershipConfig;
}

/** The fence as a set, and the question of what belongs to it. */
function FenceFormulas({ fence, config }: FenceFormulasProps) {
  const pairCount = size(membershipPairs(fence));
  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.headerRow()}>
        <div className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={config.pairsTitle} />
        </div>
        <span className={LAB_BADGES.selection}>{pairCount}</span>
      </div>
      <FormulaBox className={s.formula()} tex={config.fenceFormulaTex} />
      <FormulaBox className={s.formula()} tex={membershipTex(config.pairsNameTex, fence)} />
    </div>
  );
}

interface MemberPickerProps {
  readonly fence: ReflSetItem[];
  readonly config: ReflMembershipConfig;
}

/** Choose what is inside the fence. */
function MemberPicker({ fence, config }: MemberPickerProps) {
  const fencePanel = isEmpty(fence) ? (
    <RichLine className={s.note()} text={config.emptyFenceNote} />
  ) : (
    <ReflMembershipGrid fence={fence} cornerTex={config.gridCornerTex} />
  );
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={config.gridTitle} />
      </div>
      {fencePanel}
    </div>
  );
}

interface FenceStageProps {
  readonly config: ReflMembershipConfig;
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly ids: string[];
}

/** The fence and what stands inside it. */
function FenceStage({ config, setIds, ids }: FenceStageProps) {
  const memberButtons = config.universe.map(({ id, tex }) => {
    const toggleThisMember = () => setIds((prev) => toggleMember(prev, id));
    const memberButtonClassName = lab.memberToggle({ active: ids.includes(id), shape: "mono", fill: "secondary" });
    return (
      <motion.button key={id} type={BUTTON_TYPE} whileTap={TAP_SHRINK} onClick={toggleThisMember} className={memberButtonClassName}>
        <MathTex tone={mathToneOn(ids.includes(id))} tex={tex} />
      </motion.button>
    );
  });
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={config.fenceLabel} />
      </div>
      <div className={s.pickRow()}>{memberButtons}</div>
    </div>
  );
}

/** Experiment 2: membership inside a given set A is a fine set; membership among ALL sets is not. */
export function ReflMembershipCard({ config }: { readonly config: ReflMembershipConfig }) {
  const [ids, setIds] = useState<string[]>(config.defaultIds);
  const [wildStep, setWildStep] = useState(0);

  const fence = fenceItems(config.universe, ids);

  function reset() {
    setIds(config.defaultIds);
    setWildStep(0);
  }

  const showNextStep = () => setWildStep((n) => n + 1);
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.eyebrow} title={config.title} look={LAB_EYEBROWS.secondary} />
        <span className={LAB_BADGES.hint}>
          <RichMathText text={config.safeBadge} />
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={config.intro} />

      <FenceStage config={config} setIds={setIds} ids={ids} />

      <div className={s.layout()}>
        <MemberPicker fence={fence} config={config} />
        <FenceFormulas fence={fence} config={config} />
      </div>

      <ReflWildChain config={config} step={wildStep} onAdvance={showNextStep} />

      <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
        {config.resetLabel}
      </button>
    </section>
  );
}

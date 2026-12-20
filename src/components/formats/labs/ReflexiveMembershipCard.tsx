"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { isEmpty, size } from "lodash-es";
import type { ReflexiveMembershipConfiguration, ReflexiveSetItem } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { mathToneOn } from "@/components/MathTex.styles";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabTitle } from "./LabTitle";
import { FormulaBox } from "./FormulaBox";
import { RichLine } from "./RichLine";
import { toggleMember } from "./pairs-math";
import { fenceItems, membershipPairs, membershipTex } from "./reflexive-membership-math";
import { ReflexiveMembershipGrid } from "./ReflexiveMembershipGrid";
import { ReflexiveWildChain } from "./ReflexiveWildChain";
import { LAB_BADGES, LAB_BUTTONS, LAB_EYEBROWS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";

const TAP_SHRINK = { scale: 0.94 };

interface FenceFormulasProps {
  readonly fence: ReflexiveSetItem[];
  readonly configuration: ReflexiveMembershipConfiguration;
}

/** The fence as a set, and the question of what belongs to it. */
function FenceFormulas({ fence, configuration }: FenceFormulasProps) {
  const pairCount = size(membershipPairs(fence));
  return (
    <div className={LAB_STACKS.regular}>
      <div className={lab.headerRow()}>
        <div className={LAB_LOOKS.smallCapsLabel}>
          <RichMathText text={configuration.pairsTitle} />
        </div>
        <span className={LAB_BADGES.selection}>{pairCount}</span>
      </div>
      <FormulaBox className={otherReflexive.formula()} tex={configuration.fenceFormulaTex} />
      <FormulaBox className={otherReflexive.formula()} tex={membershipTex(configuration.pairsNameTex, fence)} />
    </div>
  );
}

interface MemberPickerProps {
  readonly fence: ReflexiveSetItem[];
  readonly configuration: ReflexiveMembershipConfiguration;
}

/** Choose what is inside the fence. */
function MemberPicker({ fence, configuration }: MemberPickerProps) {
  const fencePanel = isEmpty(fence) ? (
    <RichLine className={otherReflexive.note()} text={configuration.emptyFenceNote} />
  ) : (
    <ReflexiveMembershipGrid fence={fence} cornerTex={configuration.gridCornerTex} />
  );
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={configuration.gridTitle} />
      </div>
      {fencePanel}
    </div>
  );
}

interface FenceStageProps {
  readonly configuration: ReflexiveMembershipConfiguration;
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly ids: string[];
}

/** The fence and what stands inside it. */
function FenceStage({ configuration, setIds, ids }: FenceStageProps) {
  const renderMemberButton = ({ id, tex }: ReflexiveSetItem) => {
    const toggleThisMember = () => {
      const updateIds = (previous: string[]) => toggleMember(previous, id);
      return setIds(updateIds);
    };
    const memberButtonClassName = lab.memberToggle({ active: ids.includes(id), shape: "mono", fill: "secondary" });
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={toggleThisMember}
        className={memberButtonClassName}
      >
        <MathTex tone={mathToneOn(ids.includes(id))} tex={tex} />
      </motion.button>
    );
  };
  const memberButtons = configuration.universe.map(renderMemberButton);
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>
        <RichMathText text={configuration.fenceLabel} />
      </div>
      <div className={otherReflexive.pickRow()}>{memberButtons}</div>
    </div>
  );
}

const increaseWildStep = (current: number) => current + 1;

interface ReflexiveMembershipCardProps {
  readonly configuration: ReflexiveMembershipConfiguration;
}

/** Experiment 2: membership inside a given set A is a fine set; membership among ALL sets is not. */
export function ReflexiveMembershipCard({ configuration }: ReflexiveMembershipCardProps) {
  const [ids, setIds] = useState<string[]>(configuration.defaultIds);
  const [wildStep, setWildStep] = useState(0);

  const fence = fenceItems(configuration.universe, ids);

  function reset() {
    setIds(configuration.defaultIds);
    setWildStep(0);
  }

  const showNextStep = () => setWildStep(increaseWildStep);
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.eyebrow} title={configuration.title} look={LAB_EYEBROWS.secondary} />
        <span className={LAB_BADGES.hint}>
          <RichMathText text={configuration.safeBadge} />
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={configuration.intro} />

      <FenceStage configuration={configuration} setIds={setIds} ids={ids} />

      <div className={otherReflexive.layout()}>
        <MemberPicker fence={fence} configuration={configuration} />
        <FenceFormulas fence={fence} configuration={configuration} />
      </div>

      <ReflexiveWildChain configuration={configuration} step={wildStep} onAdvance={showNextStep} />

      <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
        {configuration.resetLabel}
      </button>
    </section>
  );
}

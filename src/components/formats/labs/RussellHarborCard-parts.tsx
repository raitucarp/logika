"use client";

import React from "react";
import { motion } from "framer-motion";
import { filter, includes, map, size, take } from "lodash-es";
import type { RussellHarborConfiguration, RussellHarborItem } from "@/data/schema/russell-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as russellStyles } from "./RussellLabs.styles";

const setTex = (name: string, texs: string[]) =>
  `${name} = ${size(texs) === 0 ? "\\emptyset" : `\\{ ${texs.join(",\\; ")} \\}`}`;

const ENTRY_FROM = { opacity: 0, x: -10 };

const ENTRY_TO = { opacity: 1, x: 0 };

const RUSSELL_HARBOR_CARD = {
  setLine: { className: "overflow-x-auto text-sm" },
  resultSetLine: { className: "overflow-x-auto text-base" },
} as const;

interface ProbePanelProps {
  readonly configuration: RussellHarborConfiguration;
  readonly probe: number;
  readonly isProbeDone: boolean;
  readonly probeNext: () => void;
  readonly reset: () => void;
}

/** The steps of the test, and the buttons that run it. */
export function ProbePanel({ configuration, probe, isProbeDone, probeNext, reset }: ProbePanelProps) {
  const renderProbeLine = (line: string, index: number) => {
    const probeStepClassName = russellStyles.chainStep({ final: index === size(configuration.probeSteps) - 1 });
    return (
      <motion.li key={line} initial={ENTRY_FROM} animate={ENTRY_TO} className={probeStepClassName}>
        <span className={russellStyles.chainIndex()}>{index + 1}</span>
        <span>
          <RichMathText text={line} />
        </span>
      </motion.li>
    );
  };
  const probeLines = take(configuration.probeSteps, probe).map(renderProbeLine);
  const probeButtonLabel = probe === 0 ? configuration.probeLabel : configuration.probeNextLabel;
  const probeButtonClassName = lab.toggle({ active: !isProbeDone, shape: "pill" });
  return (
    <div className={LAB_STACKS.regular}>
      <ol className={russellStyles.chain()}>{probeLines}</ol>
      <div className={russellStyles.choiceRow()}>
        <button type={BUTTON_TYPE} onClick={probeNext} disabled={isProbeDone} className={probeButtonClassName}>
          <RichMathText text={probeButtonLabel} />
        </button>
        <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
          {configuration.resetLabel}
        </button>
      </div>
    </div>
  );
}

interface HarborPanelsProps {
  readonly configuration: RussellHarborConfiguration;
  readonly memberIds: string[];
}

const isNotSelfMember = ({ selfMember }: RussellHarborItem) => !selfMember;

/** What can be collected, beside the collection so far. */
export function HarborPanels({ configuration, memberIds }: HarborPanelsProps) {
  const isInMemberIds = ({ id }: RussellHarborItem) => includes(memberIds, id);
  const members = filter(configuration.pool, isInMemberIds);
  const survivors = filter(members, isNotSelfMember);
  const renderMemberRow = ({ selfMember, id, tex }: RussellHarborItem) => {
    const passTag = selfMember ? configuration.blockTag : configuration.passTag;
    return (
      <div key={id} className={russellStyles.memberRow({ passes: !selfMember })}>
        <MathTex tex={tex} />
        <span className={russellStyles.memberTag({ passes: !selfMember })}>
          <RichMathText text={passTag} />
        </span>
      </div>
    );
  };
  const memberRows = members.map(renderMemberRow);
  const collectionTex = setTex(configuration.setNameTex, map(members, "tex"));
  const resultSetTex = setTex(configuration.resultNameTex, map(survivors, "tex"));
  return (
    <div className={russellStyles.harborLayout()}>
      <div className={LAB_STACKS.regular}>
        <FormulaBox className={RUSSELL_HARBOR_CARD.setLine.className} tex={collectionTex} />
        {memberRows}
      </div>
      <div className={russellStyles.collection()}>
        <div className={LAB_LOOKS.smallCapsLabel}>{configuration.resultLabel}</div>
        <FormulaBox className={RUSSELL_HARBOR_CARD.resultSetLine.className} tex={resultSetTex} />
      </div>
    </div>
  );
}

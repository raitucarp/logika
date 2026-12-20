"use client";

import React from "react";
import { motion } from "framer-motion";
import { filter, includes, map, size, take } from "lodash-es";
import type { RussellHarborConfig } from "@/data/schema/russell-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { russell as s } from "./RussellLabs.styles";

const setTex = (name: string, texs: string[]) => `${name} = ${size(texs) === 0 ? "\\emptyset" : `\\{ ${texs.join(",\\; ")} \\}`}`;

const ENTRY_FROM = { opacity: 0, x: -10 };

const ENTRY_TO = { opacity: 1, x: 0 };

const RUSSELL_HARBOR_CARD = {
  setLine: { className: "overflow-x-auto text-sm" },
  resultSetLine: { className: "overflow-x-auto text-base" },
} as const;

interface ProbePanelProps {
  readonly config: RussellHarborConfig;
  readonly probe: number;
  readonly isProbeDone: boolean;
  readonly probeNext: () => void;
  readonly reset: () => void;
}

/** The steps of the test, and the buttons that run it. */
export function ProbePanel({ config, probe, isProbeDone, probeNext, reset }: ProbePanelProps) {
  const probeLines = take(config.probeSteps, probe).map((line, idx) => {
    const probeStepClassName = s.chainStep({ final: idx === size(config.probeSteps) - 1 });
    return (
      <motion.li key={line} initial={ENTRY_FROM} animate={ENTRY_TO} className={probeStepClassName}>
        <span className={s.chainIndex()}>{idx + 1}</span>
        <span>
          <RichMathText text={line} />
        </span>
      </motion.li>
    );
  });
  const probeButtonLabel = probe === 0 ? config.probeLabel : config.probeNextLabel;
  const probeButtonClassName = lab.toggle({ active: !isProbeDone, shape: "pill" });
  return (
    <div className={LAB_STACKS.regular}>
      <ol className={s.chain()}>{probeLines}</ol>
      <div className={s.choiceRow()}>
        <button type={BUTTON_TYPE} onClick={probeNext} disabled={isProbeDone} className={probeButtonClassName}>
          <RichMathText text={probeButtonLabel} />
        </button>
        <button type={BUTTON_TYPE} onClick={reset} className={LAB_BUTTONS.plain}>
          {config.resetLabel}
        </button>
      </div>
    </div>
  );
}

interface HarborPanelsProps {
  readonly config: RussellHarborConfig;
  readonly memberIds: string[];
}

/** What can be collected, beside the collection so far. */
export function HarborPanels({ config, memberIds }: HarborPanelsProps) {
  const members = filter(config.pool, ({ id }) => includes(memberIds, id));
  const survivors = filter(members, ({ selfMember }) => !selfMember);
  const memberRows = members.map(({ selfMember, id, tex }) => {
    const passTag = selfMember ? config.blockTag : config.passTag;
    return (
      <div key={id} className={s.memberRow({ passes: !selfMember })}>
        <MathTex tex={tex} />
        <span className={s.memberTag({ passes: !selfMember })}>
          <RichMathText text={passTag} />
        </span>
      </div>
    );
  });
  const collectionTex = setTex(config.setNameTex, map(members, "tex"));
  const resultSetTex = setTex(config.resultNameTex, map(survivors, "tex"));
  return (
    <div className={s.harborLayout()}>
      <div className={LAB_STACKS.regular}>
        <FormulaBox className={RUSSELL_HARBOR_CARD.setLine.className} tex={collectionTex} />
        {memberRows}
      </div>
      <div className={s.collection()}>
        <div className={LAB_LOOKS.smallCapsLabel}>{config.resultLabel}</div>
        <FormulaBox className={RUSSELL_HARBOR_CARD.resultSetLine.className} tex={resultSetTex} />
      </div>
    </div>
  );
}

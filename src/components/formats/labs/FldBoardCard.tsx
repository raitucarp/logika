"use client";

import React from "react";
import { map } from "lodash-es";
import type { FldLawId, OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { ORDER_LAWS, RING_LAWS } from "./fld-laws";
import { FldSystemPicker } from "./FldSystemPicker";
import { FldVerdictPanel } from "./FldVerdictPanel";
import { useFldBoard } from "./use-fld-board";
import { lawWords } from "./fld-words";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

const FLD_BOARD_CARD = {
  code: { className: "font-mono-code" },
  column: { className: "min-w-0 space-y-3" },
} as const;

interface LawGroupProps {
  readonly laws: FldLawId[];
  readonly config: OrderedFieldsLabConfig;
  readonly board: ReturnType<typeof useFldBoard>;
  readonly label: string;
}

/** A group of laws, each with its verdict. */
function LawGroup({ laws, config, board, label }: LawGroupProps) {
  const lawButtons = map(laws, (id) => {
    const words = lawWords(config, id);
    const chooseThisLaw = () => board.chooseLaw(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={id === board.law}
        onClick={chooseThisLaw}
        className={fld.lawButton({ active: id === board.law })}
      >
        <span {...FLD_BOARD_CARD.code}>{words.code}</span> · <RichMathText text={words.name} />
      </button>
    );
  });
  return (
    <div className={fld.group()}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      <div className={fld.row()}>{lawButtons}</div>
    </div>
  );
}

/**
 * Lab 1 · Indah's inspection board. Pick a system and one check: the board searches a window of members for a
 * counterexample and shows the witness, or reports that the window holds no failure and a pass needs a proof (or,
 * for a clock, that every case was checked, which is a proof). The existence laws list each member's partner.
 */
export function FldBoardCard({ config }: { readonly config: OrderedFieldsLabConfig }) {
  const c = config.board;
  const board = useFldBoard(config);
  const groups: { label: string; laws: FldLawId[] }[] = [
    { label: c.ringLabel, laws: RING_LAWS },
    { label: c.orderLabel, laws: ORDER_LAWS },
    { label: c.fieldLabel, laws: ["invMul"] },
    { label: c.completeLabel, laws: ["complete"] },
  ];

  const systemNote = board.sys.note ? <RichLine className={fld.note()} text={board.sys.note} /> : null;
  const lawGroups = map(groups, ({ laws, label }) => <LawGroup key={label} laws={laws} config={config} board={board} label={label} />);
  const memberChips = map(board.members, ({ isMarked, text }, i) => {
    const memberClassName = fld.chip({ tone: isMarked ? "gold" : "plain" });
    return (
      <span key={i} className={memberClassName}>
        {text}
      </span>
    );
  });
  const partnerChips = map(board.partners, ({ b, a }, i) => {
    const partnerClassName = fld.chip({ tone: b === null ? "bad" : "ok" });
    const partnerText = b === null ? fill(c.partnerNone, { a }) : fill(c.partnerChip, { a, b });
    return (
      <span key={i} className={partnerClassName}>
        <RichMathText text={partnerText} />
      </span>
    );
  });
  const partnersPanel =
    board.partners.length > 0 ? (
      <LabelledRow className={fld.panel()} label={c.partnersLabel} labelClassName={fld.label()}>
        <div className={fld.row()}>{partnerChips}</div>
      </LabelledRow>
    ) : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={c}>
      <FldSystemPicker
        label={c.systemsLabel}
        extraTag={c.extraTag}
        systems={config.systems}
        active={board.systemId}
        onChoose={board.chooseSystem}
      />
      {systemNote}

      <div className={fld.layout()}>
        <LabelledRow className={FLD_BOARD_CARD.column.className} label={c.lawsLabel} labelClassName={fld.label()}>
          {lawGroups}
          <span className={fld.label()}>{c.windowLabel}</span>
          <div className={fld.window()}>{memberChips}</div>
        </LabelledRow>

        <div {...FLD_BOARD_CARD.column}>
          <FldVerdictPanel
            description={board.description}
            title={board.lawWords.name}
            formula={board.lawWords.formula}
            proofLabel={c.proofLabel}
            proofLink={c.proofLink}
          />
          {partnersPanel}
        </div>
      </div>
    </LabCard>
  );
}

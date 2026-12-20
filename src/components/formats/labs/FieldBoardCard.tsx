"use client";

import { map } from "lodash-es";
import type { FieldLawId } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { ORDER_LAWS, RING_LAWS } from "./field-laws";
import { FieldSystemPicker } from "./FieldSystemPicker";
import { FieldVerdictPanel } from "./FieldVerdictPanel";
import { useFieldBoard } from "./use-field-board";
import { lawWords } from "./field-words";
import { LabCard } from "./LabCard";
import { LAB_TONES } from "./lab-looks";
import { lab } from "./lab.styles";
import { field } from "./OrderedFieldsLabs.styles";
import type {
  FieldBoardCardProps,
  LawGroupProps,
  RenderLawGroupInput,
  RenderMemberChipInput,
  RenderPartnerChipInput,
} from "./field-board-card-types";

const FIELD_BOARD_CARD = {
  code: { className: "font-mono-code" },
  column: { className: "min-w-0 space-y-3" },
} as const;

/** A group of laws, each with its verdict. */
function LawGroup({ laws, configuration, board, label }: LawGroupProps) {
  const renderLawButton = (id: FieldLawId) => {
    const words = lawWords(configuration, id);
    const chooseThisLaw = () => board.chooseLaw(id);
    return (
      <button
        key={id}
        type={BUTTON_TYPE}
        aria-pressed={id === board.law}
        onClick={chooseThisLaw}
        className={field.lawButton({ active: id === board.law })}
      >
        <span {...FIELD_BOARD_CARD.code}>{words.code}</span> · <RichMathText text={words.name} />
      </button>
    );
  };
  const lawButtons = map(laws, renderLawButton);
  return (
    <div className={field.group()}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      <div className={field.row()}>{lawButtons}</div>
    </div>
  );
}

const renderMemberChip = ({ isMarked, text }: RenderMemberChipInput, index: number) => {
  const memberClassName = field.chip({ tone: isMarked ? "gold" : "plain" });
  return (
    <span key={index} className={memberClassName}>
      {text}
    </span>
  );
};

/**
 * Lab 1 · Indah's inspection board. Pick a system and one check: the board searches a window of members for a
 * counterexample and shows the witness, or reports that the window holds no failure and a pass needs a proof (or,
 * for a clock, that every case was checked, which is a proof). The existence laws list each member's partner.
 */
export function FieldBoardCard({ configuration }: FieldBoardCardProps) {
  const otherBoard = configuration.board;
  const board = useFieldBoard(configuration);
  const groups: { label: string; laws: FieldLawId[] }[] = [
    { label: otherBoard.ringLabel, laws: RING_LAWS },
    { label: otherBoard.orderLabel, laws: ORDER_LAWS },
    { label: otherBoard.fieldLabel, laws: ["invMul"] },
    { label: otherBoard.completeLabel, laws: ["complete"] },
  ];

  const systemNote = board.system.note ? <RichLine className={field.note()} text={board.system.note} /> : null;
  const renderLawGroup = ({ laws, label }: RenderLawGroupInput) => (
    <LawGroup key={label} laws={laws} configuration={configuration} board={board} label={label} />
  );
  const lawGroups = map(groups, renderLawGroup);
  const memberChips = map(board.members, renderMemberChip);
  const renderPartnerChip = ({ second, first }: RenderPartnerChipInput, index: number) => {
    const partnerClassName = field.chip({ tone: second === null ? "bad" : "ok" });
    const partnerText =
      second === null
        ? fill(otherBoard.partnerNone, { a: first })
        : fill(otherBoard.partnerChip, { a: first, b: second });
    return (
      <span key={index} className={partnerClassName}>
        <RichMathText text={partnerText} />
      </span>
    );
  };
  const partnerChips = map(board.partners, renderPartnerChip);
  const partnersPanel =
    board.partners.length > 0 ? (
      <LabelledRow className={field.panel()} label={otherBoard.partnersLabel} labelClassName={field.label()}>
        <div className={field.row()}>{partnerChips}</div>
      </LabelledRow>
    ) : null;
  return (
    <LabCard tone={LAB_TONES.gold} heading={otherBoard}>
      <FieldSystemPicker
        label={otherBoard.systemsLabel}
        extraTag={otherBoard.extraTag}
        systems={configuration.systems}
        active={board.systemId}
        onChoose={board.chooseSystem}
      />
      {systemNote}

      <div className={field.layout()}>
        <LabelledRow
          className={FIELD_BOARD_CARD.column.className}
          label={otherBoard.lawsLabel}
          labelClassName={field.label()}
        >
          {lawGroups}
          <span className={field.label()}>{otherBoard.windowLabel}</span>
          <div className={field.window()}>{memberChips}</div>
        </LabelledRow>

        <div {...FIELD_BOARD_CARD.column}>
          <FieldVerdictPanel
            description={board.description}
            title={board.lawWords.name}
            formula={board.lawWords.formula}
            proofLabel={otherBoard.proofLabel}
            proofLink={otherBoard.proofLink}
          />
          {partnersPanel}
        </div>
      </div>
    </LabCard>
  );
}

"use client";

import React from "react";
import { includes, map } from "lodash-es";
import { motion } from "framer-motion";
import type {
  OperationsBenchConfiguration,
  OperationsMember,
  OperationsOperationId,
  OperationsOperationCopy,
} from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { operations } from "./OperationsLabs.styles";

interface OperationsOperationPickerProps {
  readonly configuration: OperationsBenchConfiguration;
  readonly members: OperationsMember[];
  readonly active: OperationsOperationId;
  readonly restrictSet: string[];
  readonly imageSet: string[];
  readonly onPick: (id: OperationsOperationId) => void;
  readonly onToggleRestrict: (id: string) => void;
  readonly onToggleImage: (id: string) => void;
}

const MEMBER_CHIPS_MEMBER_ROW = { className: prop.row({ tight: true }) } as const;

interface MemberChipsProps {
  readonly label: string;
  readonly members: OperationsMember[];
  readonly chosen: string[];
  readonly onToggle: (id: string) => void;
}

function MemberChips({ label, members, chosen, onToggle }: MemberChipsProps) {
  const renderMemberButton = ({ id, name }: OperationsMember) => {
    const toggleMember = () => onToggle(id);
    const memberButtonClassName = lab.memberToggle({
      active: includes(chosen, id),
      shape: "letter",
      fill: "secondary",
      tone: "ink",
    });
    return (
      <button key={id} type={BUTTON_TYPE} title={name} onClick={toggleMember} className={memberButtonClassName}>
        {id}
      </button>
    );
  };
  const memberButtons = map(members, renderMemberButton);
  return (
    <div {...MEMBER_CHIPS_MEMBER_ROW}>
      <span className={lab.label()}>
        <RichMathText text={label} />
      </span>
      {memberButtons}
    </div>
  );
}

const TAP_SHRINK = { scale: 0.95 };

/** The operation buttons of the bench, the member chips choosing B or C, and the chosen definition. */
export function OperationsOperationPicker({
  configuration,
  members,
  active,
  restrictSet,
  imageSet,
  onPick,
  onToggleRestrict,
  onToggleImage,
}: OperationsOperationPickerProps) {
  const isActiveOperation = ({ id }: OperationsOperationCopy) => id === active;
  const current = configuration.operations.find(isActiveOperation);
  const renderOperationButton = ({ id, label }: OperationsOperationCopy) => {
    const pickOperation = () => onPick(id);
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={pickOperation}
        className={operations.operationChip({ active: id === active })}
      >
        <RichMathText text={label} />
      </motion.button>
    );
  };
  const operationButtons = map(configuration.operations, renderOperationButton);
  const restrictChips =
    active === "restrict" ? (
      <MemberChips
        label={configuration.restrictSetLabel}
        members={members}
        chosen={restrictSet}
        onToggle={onToggleRestrict}
      />
    ) : null;
  const imageChips =
    active === "image" ? (
      <MemberChips label={configuration.imageSetLabel} members={members} chosen={imageSet} onToggle={onToggleImage} />
    ) : null;
  const definitionNote = current ? <RichLine className={prop.note()} text={current.definition} /> : null;
  return (
    <LabelledRow className={prop.panel()} label={configuration.operationsLabel}>
      <div className={operations.operationGrid()}>{operationButtons}</div>
      {restrictChips}
      {imageChips}
      {definitionNote}
    </LabelledRow>
  );
}

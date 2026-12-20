"use client";

import React from "react";
import { includes, map } from "lodash-es";
import { motion } from "framer-motion";
import type { OpsBenchConfig, OpsMember, OpsOperationId } from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

interface OpsOperationPickerProps {
  readonly config: OpsBenchConfig;
  readonly members: OpsMember[];
  readonly active: OpsOperationId;
  readonly b: string[];
  readonly c: string[];
  readonly onPick: (id: OpsOperationId) => void;
  readonly onToggleB: (id: string) => void;
  readonly onToggleC: (id: string) => void;
}

const MEMBER_CHIPS_MEMBER_ROW = { className: prop.row({ tight: true }) } as const;

function MemberChips({
  label,
  members,
  chosen,
  onToggle,
}: {
  readonly label: string;
  readonly members: OpsMember[];
  readonly chosen: string[];
  readonly onToggle: (id: string) => void;
}) {
  const memberButtons = map(members, ({ id, name }) => {
    const toggleMember = () => onToggle(id);
    const memberButtonClassName = lab.memberToggle({ active: includes(chosen, id), shape: "letter", fill: "secondary", tone: "ink" });
    return (
      <button key={id} type={BUTTON_TYPE} title={name} onClick={toggleMember} className={memberButtonClassName}>
        {id}
      </button>
    );
  });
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
export function OpsOperationPicker({ config, members, active, b, c, onPick, onToggleB, onToggleC }: OpsOperationPickerProps) {
  const current = config.operations.find(({ id }) => id === active);
  const operationButtons = map(config.operations, ({ id, label }) => {
    const pickOperation = () => onPick(id);
    return (
      <motion.button
        key={id}
        type={BUTTON_TYPE}
        whileTap={TAP_SHRINK}
        onClick={pickOperation}
        className={ops.opChip({ active: id === active })}
      >
        <RichMathText text={label} />
      </motion.button>
    );
  });
  const restrictChips =
    active === "restrict" ? <MemberChips label={config.restrictSetLabel} members={members} chosen={b} onToggle={onToggleB} /> : null;
  const imageChips =
    active === "image" ? <MemberChips label={config.imageSetLabel} members={members} chosen={c} onToggle={onToggleC} /> : null;
  const definitionNote = current ? <RichLine className={prop.note()} text={current.definition} /> : null;
  return (
    <LabelledRow className={prop.panel()} label={config.operationsLabel}>
      <div className={ops.opGrid()}>{operationButtons}</div>
      {restrictChips}
      {imageChips}
      {definitionNote}
    </LabelledRow>
  );
}

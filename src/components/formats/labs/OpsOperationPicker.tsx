"use client";

import React from "react";
import { includes, map } from "lodash-es";
import { motion } from "framer-motion";
import type { OpsBenchConfig, OpsMember, OpsOperationId } from "@/data/schema/operations-lab";
import { RichMathText } from "@/components/RichMathText";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { ops } from "./OperationsLabs.styles";

interface OpsOperationPickerProps {
  config: OpsBenchConfig;
  members: OpsMember[];
  active: OpsOperationId;
  b: string[];
  c: string[];
  onPick: (id: OpsOperationId) => void;
  onToggleB: (id: string) => void;
  onToggleC: (id: string) => void;
}

function MemberChips({ label, members, chosen, onToggle }: { label: string; members: OpsMember[]; chosen: string[]; onToggle: (id: string) => void }) {
  return (
    <div className={prop.row({ tight: true })}>
      <span className={lab.label()}><RichMathText text={label} /></span>
      {map(members, (m) => (
        <button
          key={m.id}
          type="button"
          title={m.name}
          onClick={() => onToggle(m.id)}
          className={lab.memberToggle({ active: includes(chosen, m.id), shape: "letter", fill: "secondary", tone: "ink" })}
        >
          {m.id}
        </button>
      ))}
    </div>
  );
}

/** The operation buttons of the bench, the member chips choosing B or C, and the chosen definition. */
export function OpsOperationPicker({ config, members, active, b, c, onPick, onToggleB, onToggleC }: OpsOperationPickerProps) {
  const current = config.operations.find((o) => o.id === active);
  return (
    <div className={prop.panel()}>
      <span className={lab.label()}>{config.operationsLabel}</span>
      <div className={ops.opGrid()}>
        {map(config.operations, (o) => (
          <motion.button key={o.id} type="button" whileTap={{ scale: 0.95 }} onClick={() => onPick(o.id)} className={ops.opChip({ active: o.id === active })}>
            <RichMathText text={o.label} />
          </motion.button>
        ))}
      </div>
      {active === "restrict" && <MemberChips label={config.restrictSetLabel} members={members} chosen={b} onToggle={onToggleB} />}
      {active === "image" && <MemberChips label={config.imageSetLabel} members={members} chosen={c} onToggle={onToggleC} />}
      {current && <p className={prop.note()}><RichMathText text={current.definition} /></p>}
    </div>
  );
}

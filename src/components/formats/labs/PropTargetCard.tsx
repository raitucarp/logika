"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { find, includes, map, size, union } from "lodash-es";
import { match } from "ts-pattern";
import type {
  PropertiesArrow,
  PropertiesBadgeCopy,
  PropertiesGraphCopy,
  PropertiesStall,
  PropertiesTarget,
  PropertiesTargetConfig,
} from "@/data/schema/properties-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { PropTargetChecklist } from "./PropTargetChecklist";
import { targetChecks, targetMet } from "./prop-witness";
import { usePropRelation } from "./use-prop-relation";
import { LAB_BADGES, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";
import { TargetActions, StallGraph } from "./PropTargetCard-parts";

interface PropTargetCardProps {
  readonly config: PropertiesTargetConfig;
  readonly stalls: PropertiesStall[];
  readonly badges: PropertiesBadgeCopy[];
  readonly copy: PropertiesGraphCopy;
}

const ENTRY_FROM = { opacity: 0, y: 8 };

const ENTRY_TO = { opacity: 1, y: 0 };

const PROP_TARGET_CARD_TARGET_ROW = { className: prop.row({ tight: true }) } as const;

/** Lab 2: customers order a relation with a given mix of badges; build one (or prove it cannot exist). */
export function PropTargetCard({ config, stalls, badges, copy }: PropTargetCardProps) {
  const domain = useMemo(() => map(stalls, "id"), [stalls]);
  const { rel, selected, clickNode, replace } = usePropRelation(domain, []);
  const [targetId, setTargetId] = useState(config.targets[0]?.id ?? "");
  const [solved, setSolved] = useState<string[]>([]);
  const [hasClaimed, setClaimed] = useState(false);

  const target = find(config.targets, { id: targetId }) ?? config.targets[0];
  const checks = targetChecks(target, domain, rel);
  const isMet = !target.impossible && targetMet(checks);

  const record = (t: PropertiesTarget, next: PropertiesArrow[]) => {
    if (!t.impossible && targetMet(targetChecks(t, domain, next))) setSolved((prev) => union(prev, [t.id]));
  };

  const pickTarget = (id: string) => {
    const next = find(config.targets, { id });
    if (!next) return;
    setTargetId(id);
    setClaimed(false);
    record(next, rel);
  };

  const draw = (id: string) => {
    const next = clickNode(id);
    if (next === null) return;
    setClaimed(false);
    record(target, next);
  };

  const claimImpossible = () => {
    setClaimed(true);
    if (target.impossible) setSolved((prev) => union(prev, [target.id]));
  };

  const verdict = match({ isMet, hasClaimed, isImpossible: Boolean(target.impossible) })
    .with({ hasClaimed: true, isImpossible: true }, () => ({ tone: "success" as const, text: target.successNote }))
    .with({ hasClaimed: true, isImpossible: false }, () => ({ tone: "warn" as const, text: config.notImpossibleNote }))
    .with({ isMet: true }, () => ({ tone: "success" as const, text: target.successNote }))
    .otherwise(() => null);

  const targetButtons = map(config.targets, ({ id, label }, i) => {
    const pickThisTarget = () => pickTarget(id);
    const solvedMark = includes(solved, id) ? <CheckCircle2 className={prop.tabMark()} /> : null;
    const targetButtonClassName = lab.toggle({ active: id === target.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickThisTarget} className={targetButtonClassName}>
        <span {...PROP_TARGET_CARD_TARGET_ROW}>
          {i + 1}. {label}
          {solvedMark}
        </span>
      </button>
    );
  });

  const clearRelation = () => replace([]);

  const verdictKey = `${target.id}-${verdict?.tone}`;
  const verdictLine = verdict ? (
    <motion.p key={verdictKey} initial={ENTRY_FROM} animate={ENTRY_TO} className={prop[verdict.tone]()}>
      <RichMathText text={verdict.text} />
    </motion.p>
  ) : null;
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.gold} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <span className={LAB_BADGES.selection}>
          {config.progressPrefix} {size(solved)}/{size(config.targets)}
        </span>
      </div>

      <div className={prop.row()}>{targetButtons}</div>

      <div className={prop.brief()}>
        <RichMathText text={target.brief} />
      </div>

      <div className={prop.layout()}>
        <StallGraph copy={copy} stalls={stalls} selected={selected} rel={rel} draw={draw} />
        <div className={prop.panel()}>
          <PropTargetChecklist checks={checks} badges={badges} config={config} />
          <TargetActions
            config={config}
            solved={solved}
            target={target}
            claimImpossible={claimImpossible}
            clearRelation={clearRelation}
            copy={copy}
          />
          {verdictLine}
        </div>
      </div>
    </section>
  );
}

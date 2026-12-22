"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import { PiCheckCircleBold } from "react-icons/pi";
import { constant, find, includes, map, size, union } from "lodash-es";
import { match } from "ts-pattern";
import type { PropertiesArrow, PropertiesTarget } from "@/data/schema/properties-lab";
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
import type { PropTargetCardProps } from "./prop-target-card-types";

const ENTRY_FROM = { opacity: 0, y: 8 };

const ENTRY_TO = { opacity: 1, y: 0 };

const PROP_TARGET_CARD_TARGET_ROW = { className: prop.row({ tight: true }) } as const;

/** Lab 2: customers order a relation with a given mix of badges; build one (or prove it cannot exist). */
export function PropTargetCard({ configuration, stalls, badges, copy }: PropTargetCardProps) {
  const domain = useMemo(() => map(stalls, "id"), [stalls]);
  const { relation, selected, clickNode, replace } = usePropRelation(domain, []);
  const [targetId, setTargetId] = useState(configuration.targets[0]?.id ?? "");
  const [solved, setSolved] = useState<string[]>([]);
  const [hasClaimed, setClaimed] = useState(false);

  const target = find(configuration.targets, { id: targetId }) ?? configuration.targets[0];
  const checks = targetChecks(target, domain, relation);
  const isMet = !target.impossible && targetMet(checks);

  const record = (target: PropertiesTarget, next: PropertiesArrow[]) => {
    if (!target.impossible && targetMet(targetChecks(target, domain, next))) {
      const updateSolved = (previous: string[]) => union(previous, [target.id]);
      setSolved(updateSolved);
    }
  };

  const pickTarget = (id: string) => {
    const next = find(configuration.targets, { id });
    if (!next) return;
    setTargetId(id);
    setClaimed(false);
    record(next, relation);
  };

  const draw = (id: string) => {
    const next = clickNode(id);
    if (next === null) return;
    setClaimed(false);
    record(target, next);
  };

  const claimImpossible = () => {
    setClaimed(true);
    if (target.impossible) {
      const updateSolved = (previous: string[]) => union(previous, [target.id]);
      setSolved(updateSolved);
    }
  };
  const whenClaimedAndImpossible = () => ({ tone: "success" as const, text: target.successNote });
  const whenWronglyClaimed = () => ({ tone: "warn" as const, text: configuration.notImpossibleNote });

  const verdict = match({ isMet, hasClaimed, isImpossible: Boolean(target.impossible) })
    .with({ hasClaimed: true, isImpossible: true }, whenClaimedAndImpossible)
    .with({ hasClaimed: true, isImpossible: false }, whenWronglyClaimed)
    .with({ isMet: true }, whenClaimedAndImpossible)
    .otherwise(constant(null));
  const renderTargetButton = ({ id, label }: PropertiesTarget, index: number) => {
    const pickThisTarget = () => pickTarget(id);
    const solvedMark = includes(solved, id) ? <PiCheckCircleBold className={prop.tabMark()} /> : null;
    const targetButtonClassName = lab.toggle({ active: id === target.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={pickThisTarget} className={targetButtonClassName}>
        <span {...PROP_TARGET_CARD_TARGET_ROW}>
          {index + 1}. {label}
          {solvedMark}
        </span>
      </button>
    );
  };

  const targetButtons = map(configuration.targets, renderTargetButton);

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
        <LabHeading
          tone={LAB_TONES.gold}
          eyebrow={configuration.eyebrow}
          title={configuration.title}
          hint={configuration.hint}
        />
        <span className={LAB_BADGES.selection}>
          {configuration.progressPrefix} {size(solved)}/{size(configuration.targets)}
        </span>
      </div>

      <div className={prop.row()}>{targetButtons}</div>

      <div className={prop.brief()}>
        <RichMathText text={target.brief} />
      </div>

      <div className={prop.layout()}>
        <StallGraph copy={copy} stalls={stalls} selected={selected} relation={relation} draw={draw} />
        <div className={prop.panel()}>
          <PropTargetChecklist checks={checks} badges={badges} configuration={configuration} />
          <TargetActions
            configuration={configuration}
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

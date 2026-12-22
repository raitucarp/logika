"use client";

import React from "react";
import { PiBookOpenTextBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { match } from "ts-pattern";
import type { OrderedFieldsLabConfiguration } from "@/data/schema/ordered-fields-lab";
import { LabAction } from "./LabAction";
import { LabLegend } from "./LabLegend";
import { RichLine } from "./RichLine";
import { FieldBeach3D } from "./FieldBeach3D";
import { FieldSystemPicker } from "./FieldSystemPicker";
import { FieldVerdictPanel } from "./FieldVerdictPanel";
import { useFieldBeach } from "./use-field-beach";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { field } from "./OrderedFieldsLabs.styles";

const FIELD_BEACH_3D_CARD = {
  okDot: { className: field.dot({ kind: "ok" }) },
  waitDot: { className: field.dot({ kind: "wait" }) },
  badDot: { className: field.dot({ kind: "bad" }) },
} as const;

const whenPending = () => "gold" as const;
const whenOrderedFieldOrOrderedRing = () => "ok" as const;
const otherwiseConclusionTone = () => "plain" as const;

interface FieldBeach3DCardProps {
  readonly configuration: OrderedFieldsLabConfiguration;
}

/**
 * Lab 3 · the beach of Majene in 3D. A system is brought to the inspection and Indah's thirteen flags run up the
 * row in front of the sandeq: green where the check is proved, amber where no failure was found but a proof for
 * every member is still due, red where one counterexample was found. Reading out the proofs turns amber to green;
 * the checklist then says whether the system is a commutative ring, an ordered ring, or an ordered field.
 */
export function FieldBeach3DCard({ configuration }: FieldBeach3DCardProps) {
  const otherBeach = configuration.beach;
  const beach = useFieldBeach(configuration);
  const picked = beach.detail;
  const description =
    picked && beach.isProven && picked.tone === "wait" ? { ...picked, headline: otherBeach.provenLine } : picked;
  const conclusionTone = match(beach.conclusion.key)
    .with("pending", whenPending)
    .with("orderedField", "orderedRing", whenOrderedFieldOrOrderedRing)
    .otherwise(otherwiseConclusionTone);

  const proveButton = beach.isWaiting ? (
    <LabAction
      icon={PiBookOpenTextBold}
      label={otherBeach.proveLabel}
      onClick={beach.prove}
      className={LAB_BUTTONS.main}
    />
  ) : null;
  const beachView = { tones: beach.tones, run: beach.run, picked: beach.pickedIndex };
  const systemNote = beach.system.note ? <RichLine className={field.note()} text={beach.system.note} /> : null;
  const verdictBody = description ? (
    <FieldVerdictPanel
      description={description}
      title={description.law.name}
      formula={description.law.formula}
      proofLabel={configuration.board.proofLabel}
      proofLink={configuration.board.proofLink}
      isProven={beach.isProven}
    />
  ) : (
    <RichLine className={field.step()} text={otherBeach.idleLine} />
  );
  const legendEntries = [
    { swatch: FIELD_BEACH_3D_CARD.okDot.className, label: otherBeach.legendPass },
    { swatch: FIELD_BEACH_3D_CARD.waitDot.className, label: otherBeach.legendWait },
    { swatch: FIELD_BEACH_3D_CARD.badDot.className, label: otherBeach.legendFail },
  ];
  return (
    <LabCard tone={LAB_TONES.primary} heading={otherBeach}>
      <FieldSystemPicker
        label={otherBeach.systemsLabel}
        extraTag={configuration.board.extraTag}
        systems={configuration.systems}
        active={beach.systemId}
        onChoose={beach.choose}
      />

      <div className={field.row()}>
        <LabAction icon={PiArrowCounterClockwiseBold} label={otherBeach.inspectLabel} onClick={beach.reinspect} />
        {proveButton}
      </div>

      <FieldBeach3D
        specification={beach.specification}
        view={beachView}
        hint={otherBeach.stageHint}
        tag={beach.tag}
        onPick={beach.pick}
      />

      <LabLegend entries={legendEntries} className={field.legend()} itemClassName={field.legendItem()} />

      <div className={field.panel()}>
        <RichLine className={field.step({ tone: conclusionTone })} text={beach.conclusionLine} />
        {systemNote}
        {verdictBody}
      </div>
    </LabCard>
  );
}

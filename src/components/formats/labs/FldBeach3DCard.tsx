"use client";

import React from "react";
import { BookOpenCheck, RotateCcw } from "lucide-react";
import { match } from "ts-pattern";
import type { OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { LabAction } from "./LabAction";
import { LegendItem } from "./LegendItem";
import { RichLine } from "./RichLine";
import { FldBeach3D } from "./FldBeach3D";
import { FldSystemPicker } from "./FldSystemPicker";
import { FldVerdictPanel } from "./FldVerdictPanel";
import { useFldBeach } from "./use-fld-beach";
import { LAB_BUTTONS, LAB_TONES } from "./lab-looks";
import { LabCard } from "./LabCard";
import { fld } from "./OrderedFieldsLabs.styles";

const FLD_BEACH3_D_CARD = {
  okDot: { className: fld.dot({ kind: "ok" }) },
  waitDot: { className: fld.dot({ kind: "wait" }) },
  badDot: { className: fld.dot({ kind: "bad" }) },
} as const;

/**
 * Lab 3 · the beach of Majene in 3D. A system is brought to the inspection and Indah's thirteen flags run up the
 * row in front of the sandeq: green where the check is proved, amber where no failure was found but a proof for
 * every member is still due, red where one counterexample was found. Reading out the proofs turns amber to green;
 * the checklist then says whether the system is a commutative ring, an ordered ring, or an ordered field.
 */
export function FldBeach3DCard({ config }: { readonly config: OrderedFieldsLabConfig }) {
  const c = config.beach;
  const beach = useFldBeach(config);
  const picked = beach.detail;
  const description = picked && beach.isProven && picked.tone === "wait" ? { ...picked, headline: c.provenLine } : picked;
  const conclusionTone = match(beach.conclusion.key)
    .with("pending", () => "gold" as const)
    .with("orderedField", "orderedRing", () => "ok" as const)
    .otherwise(() => "plain" as const);

  const proveButton = beach.isWaiting ? (
    <LabAction icon={BookOpenCheck} label={c.proveLabel} onClick={beach.prove} className={LAB_BUTTONS.main} />
  ) : null;
  const beachView = { tones: beach.tones, run: beach.run, picked: beach.pickedIndex };
  const systemNote = beach.sys.note ? <RichLine className={fld.note()} text={beach.sys.note} /> : null;
  const verdictBody = description ? (
    <FldVerdictPanel
      description={description}
      title={description.law.name}
      formula={description.law.formula}
      proofLabel={config.board.proofLabel}
      proofLink={config.board.proofLink}
      isProven={beach.isProven}
    />
  ) : (
    <RichLine className={fld.step()} text={c.idleLine} />
  );
  return (
    <LabCard tone={LAB_TONES.primary} heading={c}>
      <FldSystemPicker
        label={c.systemsLabel}
        extraTag={config.board.extraTag}
        systems={config.systems}
        active={beach.systemId}
        onChoose={beach.choose}
      />

      <div className={fld.row()}>
        <LabAction icon={RotateCcw} label={c.inspectLabel} onClick={beach.reinspect} />
        {proveButton}
      </div>

      <FldBeach3D spec={beach.spec} view={beachView} hint={c.stageHint} tag={beach.tag} onPick={beach.pick} />

      <div className={fld.legend()}>
        <LegendItem className={fld.legendItem()} swatch={FLD_BEACH3_D_CARD.okDot.className} label={c.legendPass} />
        <LegendItem className={fld.legendItem()} swatch={FLD_BEACH3_D_CARD.waitDot.className} label={c.legendWait} />
        <LegendItem className={fld.legendItem()} swatch={FLD_BEACH3_D_CARD.badDot.className} label={c.legendFail} />
      </div>

      <div className={fld.panel()}>
        <RichLine className={fld.step({ tone: conclusionTone })} text={beach.conclusionLine} />
        {systemNote}
        {verdictBody}
      </div>
    </LabCard>
  );
}

"use client";

import React from "react";
import { BookOpenCheck, RotateCcw } from "lucide-react";
import { match } from "ts-pattern";
import type { OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { FldBeach3D } from "./FldBeach3D";
import { FldSystemPicker } from "./FldSystemPicker";
import { FldVerdictPanel } from "./FldVerdictPanel";
import { useFldBeach } from "./use-fld-beach";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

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
    <button type="button" onClick={beach.prove} className={lab.toggle({ active: true })}>
      <BookOpenCheck className="mr-1 inline h-3.5 w-3.5" />{c.proveLabel}
    </button>
  ) : null;
  const beachView = { tones: beach.tones, run: beach.run, picked: beach.pickedIndex };
  const systemNote = beach.sys.note ? <p className={fld.note()}><RichMathText text={beach.sys.note} /></p> : null;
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
    <p className={fld.step()}><RichMathText text={c.idleLine} /></p>
  );
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{c.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={c.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={c.hint} /></p>
      </div>

      <FldSystemPicker label={c.systemsLabel} extraTag={config.board.extraTag} systems={config.systems} active={beach.systemId} onChoose={beach.choose} />

      <div className={fld.row()}>
        <button type="button" onClick={beach.reinspect} className={lab.toggle({ outlined: true })}>
          <RotateCcw className="mr-1 inline h-3.5 w-3.5" />{c.inspectLabel}
        </button>
        {proveButton}
      </div>

      <FldBeach3D spec={beach.spec} view={beachView} hint={c.stageHint} tag={beach.tag} onPick={beach.pick} />

      <div className={fld.legend()}>
        <span className={fld.legendItem()}><span className={fld.dot({ kind: "ok" })} />{c.legendPass}</span>
        <span className={fld.legendItem()}><span className={fld.dot({ kind: "wait" })} />{c.legendWait}</span>
        <span className={fld.legendItem()}><span className={fld.dot({ kind: "bad" })} />{c.legendFail}</span>
      </div>

      <div className={fld.panel()}>
        <p className={fld.step({ tone: conclusionTone })}>
          <RichMathText text={beach.conclusionLine} />
        </p>
        {systemNote}
        {verdictBody}
      </div>
    </section>
  );
}

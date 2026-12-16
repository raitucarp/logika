"use client";

import React from "react";
import { map } from "lodash-es";
import type { FldLawId, OrderedFieldsLabConfig } from "@/data/schema/ordered-fields-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { fill } from "./inv-math";
import { ORDER_LAWS, RING_LAWS } from "./fld-laws";
import { FldSystemPicker } from "./FldSystemPicker";
import { FldVerdictPanel } from "./FldVerdictPanel";
import { useFldBoard } from "./use-fld-board";
import { lawWords } from "./fld-words";
import { lab } from "./lab.styles";
import { fld } from "./OrderedFieldsLabs.styles";

/**
 * Lab 1 · Indah's inspection board. Pick a system and one check: the board searches a window of members for a
 * counterexample and shows the witness, or reports that the window holds no failure and a pass needs a proof (or,
 * for a clock, that every case was checked, which is a proof). The existence laws list each member's partner.
 */
export function FldBoardCard({ config }: { config: OrderedFieldsLabConfig }) {
  const c = config.board;
  const board = useFldBoard(config);
  const groups: { label: string; laws: FldLawId[] }[] = [
    { label: c.ringLabel, laws: RING_LAWS },
    { label: c.orderLabel, laws: ORDER_LAWS },
    { label: c.fieldLabel, laws: ["invMul"] },
    { label: c.completeLabel, laws: ["complete"] },
  ];

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "gold" })}>{c.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={c.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={c.hint} /></p>
      </div>

      <FldSystemPicker label={c.systemsLabel} extraTag={c.extraTag} systems={config.systems} active={board.systemId} onChoose={board.chooseSystem} />
      {board.sys.note && <p className={fld.note()}><RichMathText text={board.sys.note} /></p>}

      <div className={fld.layout()}>
        <div className="min-w-0 space-y-3">
          <span className={fld.label()}>{c.lawsLabel}</span>
          {map(groups, (g) => (
            <div key={g.label} className={fld.group()}>
              <span className={lab.label()}><RichMathText text={g.label} /></span>
              <div className={fld.row()}>
                {map(g.laws, (id) => {
                  const words = lawWords(config, id);
                  return (
                    <button key={id} type="button" aria-pressed={id === board.law} onClick={() => board.chooseLaw(id)} className={fld.lawButton({ active: id === board.law })}>
                      <span className="font-mono-code">{words.code}</span> · <RichMathText text={words.name} />
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
          <span className={fld.label()}>{c.windowLabel}</span>
          <div className={fld.window()}>
            {map(board.members, (m, i) => (
              <span key={i} className={fld.chip({ tone: m.marked ? "gold" : "plain" })}>{m.text}</span>
            ))}
          </div>
        </div>

        <div className="min-w-0 space-y-3">
          <FldVerdictPanel description={board.description} title={board.lawWords.name} formula={board.lawWords.formula} proofLabel={c.proofLabel} proofLink={c.proofLink} />
          {board.partners.length > 0 && (
            <div className={fld.panel()}>
              <span className={fld.label()}>{c.partnersLabel}</span>
              <div className={fld.row()}>
                {map(board.partners, (p, i) => (
                  <span key={i} className={fld.chip({ tone: p.b === null ? "bad" : "ok" })}>
                    <RichMathText text={p.b === null ? fill(c.partnerNone, { a: p.a }) : fill(c.partnerChip, { a: p.a, b: p.b })} />
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

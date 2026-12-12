"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, map } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquivalenceClassCopy, EquivalenceHouse, EquivalenceVillageConfig } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { EqvVillage3D } from "./EqvVillage3D";
import { EqvClassList } from "./EqvClassList";
import { classOf, isEquivalence, partitionReport, quotient } from "./eqv-relation-math";
import { classTex, fillSlots, villageRelation } from "./eqv-format";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvVillage3DCardProps {
  config: EquivalenceVillageConfig;
  houses: EquivalenceHouse[];
  classCopy: EquivalenceClassCopy;
}

/** Lab 3: houses gather into kin groups in 3D; the groups cover the village and never overlap. */
export function EqvVillage3DCard({ config, houses, classCopy }: EqvVillage3DCardProps) {
  const domain = useMemo(() => map(houses, "id"), [houses]);
  const [relationId, setRelationId] = useState(config.relations[0]?.id ?? "");
  const [gathered, setGathered] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  const relation = find(config.relations, { id: relationId }) ?? config.relations[0];
  const rel = useMemo(() => villageRelation(houses, relation), [houses, relation]);
  const classes = useMemo(() => (isEquivalence(domain, rel) ? quotient(domain, rel) : null), [domain, rel]);
  const lit = useMemo(() => (focus ? classOf(domain, rel, focus) : null), [domain, rel, focus]);
  const report = partitionReport(domain, rel);
  const checks = [
    { id: "cover", ok: report.cover, label: config.coverCheck },
    { id: "disjoint", ok: report.disjoint, label: config.disjointCheck },
    { id: "nonEmpty", ok: report.nonEmpty, label: config.nonEmptyCheck },
  ];
  const verdict = match({ classes, overlap: report.overlap })
    .with({ classes: P.nonNullable }, () => config.partitionNote)
    .with({ overlap: P.nonNullable }, ({ overlap }) => fillSlots(config.overlapNote, { x: overlap[0], y: overlap[1] }))
    .otherwise(() => config.gapNote);
  const pick = (id: string) => setFocus((prev) => (prev === id ? null : id));

  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <button type="button" onClick={() => setGathered((g) => !g)} className={lab.toggle({ shape: "pill", active: !gathered })}>
          {gathered ? config.scatterLabel : config.gatherLabel}
        </button>
      </div>

      <div className={eqv.row()}>
        <span className={lab.label()}>{config.relationsLabel}</span>
        {map(config.relations, (r) => (
          <button key={r.id} type="button" onClick={() => setRelationId(r.id)} className={lab.toggle({ active: r.id === relation.id, shape: "pill" })}>
            {r.label}
          </button>
        ))}
      </div>
      <p className={eqv.note()}><RichMathText text={relation.note} /></p>

      <EqvVillage3D houses={houses} classes={classes} lit={lit} focus={focus} gathered={gathered} hint={config.stageHint} onPick={pick} />

      <div className={eqv.layout()}>
        <div className={eqv.panel()}>
          <div className={eqv.relationBox()}>
            {focus && lit ? <MathTex tex={classTex(focus, lit)} /> : <RichMathText text={config.pickPrompt} />}
          </div>
          <span className={lab.label()}>{config.partitionLabel}</span>
          <ul className={eqv.panel()}>
            {map(checks, (c) => (
              <li key={c.id} className={eqv.checkItem({ ok: c.ok })}>
                <span className={eqv.checkName()}>
                  {c.ok ? <CheckCircle2 className={eqv.checkMark({ ok: true })} /> : <XCircle className={eqv.checkMark()} />}
                  <RichMathText text={c.label} />
                </span>
              </li>
            ))}
          </ul>
          <p className={classes ? eqv.success() : eqv.warn()}>
            <RichMathText text={verdict} />
          </p>
        </div>
        <EqvClassList classes={classes} copy={classCopy} focus={focus} onPick={pick} />
      </div>
    </section>
  );
}

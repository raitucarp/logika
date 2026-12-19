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
  readonly config: EquivalenceVillageConfig;
  readonly houses: EquivalenceHouse[];
  readonly classCopy: EquivalenceClassCopy;
}

/** Lab 3: houses gather into kin groups in 3D; the groups cover the village and never overlap. */
export function EqvVillage3DCard({ config, houses, classCopy }: EqvVillage3DCardProps) {
  const domain = useMemo(() => map(houses, "id"), [houses]);
  const [relationId, setRelationId] = useState(config.relations[0]?.id ?? "");
  const [isGathered, setGathered] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  const relation = find(config.relations, { id: relationId }) ?? config.relations[0];
  const rel = useMemo(() => villageRelation(houses, relation), [houses, relation]);
  const classes = useMemo(() => (isEquivalence(domain, rel) ? quotient(domain, rel) : null), [domain, rel]);
  const lit = useMemo(() => (focus ? classOf(domain, rel, focus) : null), [domain, rel, focus]);
  const report = partitionReport(domain, rel);
  const checks = [
    { id: "cover", isOk: report.isCovering, label: config.coverCheck },
    { id: "disjoint", isOk: report.isDisjoint, label: config.disjointCheck },
    { id: "nonEmpty", isOk: report.isNonEmpty, label: config.nonEmptyCheck },
  ];
  const verdict = match({ classes, overlap: report.overlap })
    .with({ classes: P.nonNullable }, () => config.partitionNote)
    .with({ overlap: P.nonNullable }, ({ overlap }) => fillSlots(config.overlapNote, { x: overlap[0], y: overlap[1] }))
    .otherwise(() => config.gapNote);
  const pick = (id: string) => setFocus((prev) => (prev === id ? null : id));

  const toggleGathered = () => setGathered((wasGathered) => !wasGathered);
  const gatherButtonLabel = isGathered ? config.scatterLabel : config.gatherLabel;
  const relationButtons = map(config.relations, ({ id, label }) => {
    const chooseRelation = () => setRelationId(id);
    return (
      <button key={id} type="button" onClick={chooseRelation} className={lab.toggle({ active: id === relation.id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  const pickReadout = focus && lit ? <MathTex tex={classTex(focus, lit)} /> : <RichMathText text={config.pickPrompt} />;
  const checkRows = map(checks, ({ isOk, id, label }) => {
    const checkIcon = isOk ? <CheckCircle2 className={eqv.checkMark({ ok: true })} /> : <XCircle className={eqv.checkMark()} />;
    return (
      <li key={id} className={eqv.checkItem({ ok: isOk })}>
        <span className={eqv.checkName()}>
          {checkIcon}
          <RichMathText text={label} />
        </span>
      </li>
    );
  });
  const verdictClassName = classes ? eqv.success() : eqv.warn();
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <button type="button" onClick={toggleGathered} className={lab.toggle({ shape: "pill", active: !isGathered })}>
          {gatherButtonLabel}
        </button>
      </div>

      <div className={eqv.row()}>
        <span className={lab.label()}>{config.relationsLabel}</span>
        {relationButtons}
      </div>
      <p className={eqv.note()}><RichMathText text={relation.note} /></p>

      <EqvVillage3D houses={houses} classes={classes} lit={lit} focus={focus} isGathered={isGathered} hint={config.stageHint} onPick={pick} />

      <div className={eqv.layout()}>
        <div className={eqv.panel()}>
          <div className={eqv.relationBox()}>
            {pickReadout}
          </div>
          <span className={lab.label()}>{config.partitionLabel}</span>
          <ul className={eqv.panel()}>
            {checkRows}
          </ul>
          <p className={verdictClassName}>
            <RichMathText text={verdict} />
          </p>
        </div>
        <EqvClassList classes={classes} copy={classCopy} focus={focus} onPick={pick} />
      </div>
    </section>
  );
}

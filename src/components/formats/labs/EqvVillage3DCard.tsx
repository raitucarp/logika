"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { find, map } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquivalenceClassCopy, EquivalenceHouse, EquivalenceVillageConfig } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EqvVillage3D } from "./EqvVillage3D";
import { EqvClassList } from "./EqvClassList";
import { classOf, isEquivalence, partitionReport, quotient, type Arrow } from "./eqv-relation-math";
import { classTex, fillSlots, villageRelation } from "./eqv-format";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { eqv } from "./EquivalenceLabs.styles";

interface EqvVillage3DCardProps {
  readonly config: EquivalenceVillageConfig;
  readonly houses: EquivalenceHouse[];
  readonly classCopy: EquivalenceClassCopy;
}

const EQV_VILLAGE3_D_CARD_OK_CHECK_MARK = { className: eqv.checkMark({ ok: true }) } as const;

interface RelationChecksProps {
  readonly classes: string[][] | null;
  readonly config: EquivalenceVillageConfig;
  readonly focus: string | null;
  readonly lit: string[] | null;
  readonly domain: string[];
  readonly rel: Arrow[];
}

/** The three properties of the chosen relation. */
function RelationChecks({ classes, config, focus, lit, domain, rel }: RelationChecksProps) {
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
  const pickReadout = focus && lit ? <MathTex tex={classTex(focus, lit)} /> : <RichMathText text={config.pickPrompt} />;
  const checkRows = map(checks, ({ isOk, id, label }) => {
    const checkIcon = isOk ? <CheckCircle2 {...EQV_VILLAGE3_D_CARD_OK_CHECK_MARK} /> : <XCircle className={eqv.checkMark()} />;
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
    <div className={eqv.panel()}>
      <div className={eqv.relationBox()}>{pickReadout}</div>
      <span className={lab.label()}>{config.partitionLabel}</span>
      <ul className={eqv.panel()}>{checkRows}</ul>
      <RichLine className={verdictClassName} text={verdict} />
    </div>
  );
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

  const pick = (id: string) => setFocus((prev) => (prev === id ? null : id));

  const toggleGathered = () => setGathered((wasGathered) => !wasGathered);
  const gatherButtonLabel = isGathered ? config.scatterLabel : config.gatherLabel;
  const relationButtons = map(config.relations, ({ id, label }) => {
    const chooseRelation = () => setRelationId(id);
    const relationButtonClassName = lab.toggle({ active: id === relation.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRelation} className={relationButtonClassName}>
        {label}
      </button>
    );
  });

  const gatherButtonClassName = lab.toggle({ shape: "pill", active: !isGathered });
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.primary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <button type={BUTTON_TYPE} onClick={toggleGathered} className={gatherButtonClassName}>
          {gatherButtonLabel}
        </button>
      </div>

      <LabelledRow className={eqv.row()} label={config.relationsLabel}>
        {relationButtons}
      </LabelledRow>
      <RichLine className={eqv.note()} text={relation.note} />

      <EqvVillage3D
        houses={houses}
        classes={classes}
        lit={lit}
        focus={focus}
        isGathered={isGathered}
        hint={config.stageHint}
        onPick={pick}
      />

      <div className={eqv.layout()}>
        <RelationChecks classes={classes} config={config} focus={focus} lit={lit} domain={domain} rel={rel} />
        <EqvClassList classes={classes} copy={classCopy} focus={focus} onPick={pick} />
      </div>
    </section>
  );
}

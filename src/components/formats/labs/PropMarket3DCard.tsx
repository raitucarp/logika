"use client";

import React, { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type {
  PropertiesBadgeCopy,
  PropertiesGraphCopy,
  PropertiesMarketConfig,
  PropertiesStall,
  RelationPropertyId,
} from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PropMarket3D } from "./PropMarket3D";
import { PropBadgePanel } from "./PropBadgePanel";
import { badgeReport } from "./prop-relation-math";
import { focusFor, relationTex } from "./prop-witness";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface PropMarket3DCardProps {
  readonly config: PropertiesMarketConfig;
  readonly stalls: PropertiesStall[];
  readonly badges: PropertiesBadgeCopy[];
  readonly copy: PropertiesGraphCopy;
}

/** Lab 3: everyday market relations as 3D ribbons; pick a badge to light up its witnesses. */
export function PropMarket3DCard({ config, stalls, badges, copy }: PropMarket3DCardProps) {
  const domain = useMemo(() => map(stalls, "id"), [stalls]);
  const [relationId, setRelationId] = useState(config.relations[0]?.id ?? "");
  const [focused, setFocused] = useState<RelationPropertyId | null>(null);

  const relation = find(config.relations, { id: relationId }) ?? config.relations[0];
  const verdicts = useMemo(() => badgeReport(domain, relation.arrows), [domain, relation]);
  const focusVerdict = find(verdicts, ({ id }) => id === focused);
  const focus = useMemo(() => (focusVerdict ? focusFor(focusVerdict.witness) : null), [focusVerdict]);

  const relationButtons = map(config.relations, ({ id, label }) => {
    const chooseRelation = () => setRelationId(id);
    return (
      <button key={id} type="button" onClick={chooseRelation} className={lab.toggle({ active: id === relation.id, shape: "pill" })}>
        {label}
      </button>
    );
  });
  return (
    <section className={surface({ padding: "lg", className: "space-y-5" })}>
      <div>
        <span className={lab.eyebrow({ tone: "primary" })}>{config.eyebrow}</span>
        <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
      </div>

      <div className={prop.row()}>
        <span className={lab.label()}>{config.relationsLabel}</span>
        {relationButtons}
      </div>
      <p className={prop.note()}><RichMathText text={relation.note} /></p>

      <PropMarket3D stalls={stalls} rel={relation.arrows} focus={focus} hint={config.stageHint} inspectPrefix={config.inspectPrefix} />

      <div className={prop.relationBox()}>
        <span className={lab.label({ size: "xs", caps: true })}>{copy.relationLabel}</span>{" "}
        <MathTex tex={relationTex(relation.arrows)} />
      </div>
      <PropBadgePanel badges={badges} verdicts={verdicts} copy={copy} focused={focused} onFocus={setFocused} />
    </section>
  );
}

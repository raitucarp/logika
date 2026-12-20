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
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { PropMarket3D } from "./PropMarket3D";
import { PropBadgePanel } from "./PropBadgePanel";
import { badgeReport } from "./prop-relation-math";
import { focusFor, relationTex } from "./prop-witness";
import { LabCard } from "./LabCard";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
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
    const relationButtonClassName = lab.toggle({ active: id === relation.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRelation} className={relationButtonClassName}>
        {label}
      </button>
    );
  });
  return (
    <LabCard tone={LAB_TONES.primary} heading={config}>
      <LabelledRow className={prop.row()} label={config.relationsLabel}>
        {relationButtons}
      </LabelledRow>
      <RichLine className={prop.note()} text={relation.note} />

      <PropMarket3D stalls={stalls} rel={relation.arrows} focus={focus} hint={config.stageHint} inspectPrefix={config.inspectPrefix} />

      <LabelledRow className={prop.relationBox()} label={copy.relationLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
        {" "}
        <MathTex tex={relationTex(relation.arrows)} />
      </LabelledRow>
      <PropBadgePanel badges={badges} verdicts={verdicts} copy={copy} focused={focused} onFocus={setFocused} />
    </LabCard>
  );
}

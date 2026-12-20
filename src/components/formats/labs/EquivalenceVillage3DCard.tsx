"use client";

import { useMemo, useState } from "react";
import { find, map } from "lodash-es";
import type {
  EquivalenceClassCopy,
  EquivalenceHouse,
  EquivalenceVillageConfiguration,
  EquivalenceVillageRelation,
} from "@/data/schema/equivalence-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { EquivalenceVillage3D } from "./EquivalenceVillage3D";
import { EquivalenceClassList } from "./EquivalenceClassList";
import { classOf, isEquivalence, quotient } from "./equivalence-relation-math";
import { villageRelation } from "./equivalence-format";
import { LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { equivalence } from "./EquivalenceLabs.styles";
import { RelationChecks } from "./equivalence-village3d-card-parts";

interface EquivalenceVillage3DCardProps {
  readonly configuration: EquivalenceVillageConfiguration;
  readonly houses: EquivalenceHouse[];
  readonly classCopy: EquivalenceClassCopy;
}

const toggleGatheredForToggleGathered = (wasGathered: boolean) => !wasGathered;

/** Lab 3: houses gather into kin groups in 3D; the groups cover the village and never overlap. */
export function EquivalenceVillage3DCard({ configuration, houses, classCopy }: EquivalenceVillage3DCardProps) {
  const domain = useMemo(() => map(houses, "id"), [houses]);
  const [relationId, setRelationId] = useState(configuration.relations[0]?.id ?? "");
  const [isGathered, setGathered] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  const relation = find(configuration.relations, { id: relationId }) ?? configuration.relations[0];
  const otherRelation = useMemo(() => villageRelation(houses, relation), [houses, relation]);
  const classes = useMemo(
    () => (isEquivalence(domain, otherRelation) ? quotient(domain, otherRelation) : null),
    [domain, otherRelation]
  );
  const lit = useMemo(() => (focus ? classOf(domain, otherRelation, focus) : null), [domain, otherRelation, focus]);

  const pick = (id: string) => {
    const updateFocus = (previous: string | null) => (previous === id ? null : id);
    return setFocus(updateFocus);
  };

  const toggleGathered = () => setGathered(toggleGatheredForToggleGathered);
  const gatherButtonLabel = isGathered ? configuration.scatterLabel : configuration.gatherLabel;
  const renderRelationButton = ({ id, label }: EquivalenceVillageRelation) => {
    const chooseRelation = () => setRelationId(id);
    const relationButtonClassName = lab.toggle({ active: id === relation.id, shape: "pill" });
    return (
      <button key={id} type={BUTTON_TYPE} onClick={chooseRelation} className={relationButtonClassName}>
        {label}
      </button>
    );
  };
  const relationButtons = map(configuration.relations, renderRelationButton);

  const gatherButtonClassName = lab.toggle({ shape: "pill", active: !isGathered });
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading
          tone={LAB_TONES.primary}
          eyebrow={configuration.eyebrow}
          title={configuration.title}
          hint={configuration.hint}
        />
        <button type={BUTTON_TYPE} onClick={toggleGathered} className={gatherButtonClassName}>
          {gatherButtonLabel}
        </button>
      </div>

      <LabelledRow className={equivalence.row()} label={configuration.relationsLabel}>
        {relationButtons}
      </LabelledRow>
      <RichLine className={equivalence.note()} text={relation.note} />

      <EquivalenceVillage3D
        houses={houses}
        classes={classes}
        lit={lit}
        focus={focus}
        isGathered={isGathered}
        hint={configuration.stageHint}
        onPick={pick}
      />

      <div className={equivalence.layout()}>
        <RelationChecks
          classes={classes}
          configuration={configuration}
          focus={focus}
          lit={lit}
          domain={domain}
          relation={otherRelation}
        />
        <EquivalenceClassList classes={classes} copy={classCopy} focus={focus} onPick={pick} />
      </div>
    </section>
  );
}

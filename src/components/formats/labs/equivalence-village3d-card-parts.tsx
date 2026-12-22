import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import { constant, map } from "lodash-es";
import { match, P } from "ts-pattern";
import type { EquivalenceVillageConfiguration } from "@/data/schema/equivalence-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { RichLine } from "./RichLine";
import { partitionReport } from "./equivalence-relation-math";
import { type Arrow } from "./equivalence-arrows";
import { classTex, fillSlots } from "./equivalence-format";
import { lab } from "./lab.styles";
import { equivalence } from "./EquivalenceLabs.styles";

interface WhenWithOverlapInput {
  overlap: Arrow;
}

interface RenderCheckInput {
  isOk: boolean;
  id: string;
  label: string;
}

const EQUIVALENCE_VILLAGE_3D_CARD_OK_CHECK_MARK = { className: equivalence.checkMark({ ok: true }) } as const;

interface RelationChecksProps {
  readonly classes: string[][] | null;
  readonly configuration: EquivalenceVillageConfiguration;
  readonly focus: string | null;
  readonly lit: string[] | null;
  readonly domain: string[];
  readonly relation: Arrow[];
}

const renderCheck = ({ isOk, id, label }: RenderCheckInput) => {
  const checkIcon = isOk ? (
    <PiCheckCircleBold {...EQUIVALENCE_VILLAGE_3D_CARD_OK_CHECK_MARK} />
  ) : (
    <PiXCircleBold className={equivalence.checkMark()} />
  );
  return (
    <li key={id} className={equivalence.checkItem({ ok: isOk })}>
      <span className={equivalence.checkName()}>
        {checkIcon}
        <RichMathText text={label} />
      </span>
    </li>
  );
};

/** The three properties of the chosen relation. */
export function RelationChecks({ classes, configuration, focus, lit, domain, relation }: RelationChecksProps) {
  const report = partitionReport(domain, relation);
  const checks = [
    { id: "cover", isOk: report.isCovering, label: configuration.coverCheck },
    { id: "disjoint", isOk: report.isDisjoint, label: configuration.disjointCheck },
    { id: "nonEmpty", isOk: report.isNonEmpty, label: configuration.nonEmptyCheck },
  ];
  const whenWithOverlap = ({ overlap }: WhenWithOverlapInput) =>
    fillSlots(configuration.overlapNote, { x: overlap[0], y: overlap[1] });
  const verdict = match({ classes, overlap: report.overlap })
    .with({ classes: P.nonNullable }, constant(configuration.partitionNote))
    .with({ overlap: P.nonNullable }, whenWithOverlap)
    .otherwise(constant(configuration.gapNote));
  const pickReadout =
    focus && lit ? <MathTex tex={classTex(focus, lit)} /> : <RichMathText text={configuration.pickPrompt} />;
  const checkRows = map(checks, renderCheck);
  const verdictClassName = classes ? equivalence.success() : equivalence.warn();
  return (
    <div className={equivalence.panel()}>
      <div className={equivalence.relationBox()}>{pickReadout}</div>
      <span className={lab.label()}>{configuration.partitionLabel}</span>
      <ul className={equivalence.panel()}>{checkRows}</ul>
      <RichLine className={verdictClassName} text={verdict} />
    </div>
  );
}

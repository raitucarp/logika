"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { find, includes, map, size, union } from "lodash-es";
import { match } from "ts-pattern";
import type {
  PropertiesArrow,
  PropertiesBadgeCopy,
  PropertiesGraphCopy,
  PropertiesStall,
  PropertiesTarget,
  PropertiesTargetConfig,
} from "@/data/schema/properties-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { PropArrowGraph } from "./PropArrowGraph";
import { PropTargetChecklist } from "./PropTargetChecklist";
import { relationTex, targetChecks, targetMet } from "./prop-witness";
import { usePropRelation } from "./use-prop-relation";
import { lab } from "./lab.styles";
import { prop } from "./PropertiesLabs.styles";

interface PropTargetCardProps {
  config: PropertiesTargetConfig;
  stalls: PropertiesStall[];
  badges: PropertiesBadgeCopy[];
  copy: PropertiesGraphCopy;
}

/** Lab 2: customers order a relation with a given mix of badges; build one (or prove it cannot exist). */
export function PropTargetCard({ config, stalls, badges, copy }: PropTargetCardProps) {
  const domain = useMemo(() => map(stalls, "id"), [stalls]);
  const { rel, selected, clickNode, replace } = usePropRelation(domain, []);
  const [targetId, setTargetId] = useState(config.targets[0]?.id ?? "");
  const [solved, setSolved] = useState<string[]>([]);
  const [claimed, setClaimed] = useState(false);

  const target = find(config.targets, { id: targetId }) ?? config.targets[0];
  const checks = targetChecks(target, domain, rel);
  const met = !target.impossible && targetMet(checks);
  const isSolved = includes(solved, target.id);
  const selectedName = find(stalls, { id: selected ?? "" })?.name;

  const record = (t: PropertiesTarget, next: PropertiesArrow[]) => {
    if (!t.impossible && targetMet(targetChecks(t, domain, next))) setSolved((prev) => union(prev, [t.id]));
  };

  const pickTarget = (id: string) => {
    const next = find(config.targets, { id });
    if (!next) return;
    setTargetId(id);
    setClaimed(false);
    record(next, rel);
  };

  const draw = (id: string) => {
    const next = clickNode(id);
    if (next === null) return;
    setClaimed(false);
    record(target, next);
  };

  const claimImpossible = () => {
    setClaimed(true);
    if (target.impossible) setSolved((prev) => union(prev, [target.id]));
  };

  const verdict = match({ met, claimed, impossible: Boolean(target.impossible) })
    .with({ claimed: true, impossible: true }, () => ({ tone: "success" as const, text: target.successNote }))
    .with({ claimed: true, impossible: false }, () => ({ tone: "warn" as const, text: config.notImpossibleNote }))
    .with({ met: true }, () => ({ tone: "success" as const, text: target.successNote }))
    .otherwise(() => null);

  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
          <p className={text({ leading: "none", className: "mt-1" })}><RichMathText text={config.hint} /></p>
        </div>
        <span className={lab.badge({ tone: "selection" })}>
          {config.progressPrefix} {size(solved)}/{size(config.targets)}
        </span>
      </div>

      <div className={prop.row()}>
        {map(config.targets, (t, i) => (
          <button key={t.id} type="button" onClick={() => pickTarget(t.id)} className={lab.toggle({ active: t.id === target.id, shape: "pill" })}>
            <span className={prop.row({ tight: true })}>
              {i + 1}. {t.label}
              {includes(solved, t.id) && <CheckCircle2 className={prop.tabMark()} />}
            </span>
          </button>
        ))}
      </div>

      <div className={prop.brief()}><RichMathText text={target.brief} /></div>

      <div className={prop.layout()}>
        <div className={prop.graphFrame()}>
          <PropArrowGraph stalls={stalls} rel={rel} selected={selected} onNodeClick={draw} />
          <p className={prop.graphHint()}>
            {selectedName ? `${copy.selectedPrefix} ${selectedName}${copy.selectedSuffix}` : copy.pickHint}
          </p>
          <div className={prop.relationBox()}><MathTex tex={relationTex(rel)} /></div>
        </div>
        <div className={prop.panel()}>
          <PropTargetChecklist checks={checks} badges={badges} config={config} />
          <div className={prop.row()}>
            <button type="button" onClick={claimImpossible} className={lab.toggle({ shape: "pill", outlined: true })}>
              {config.impossibleLabel}
            </button>
            <button type="button" onClick={() => replace([])} className={lab.toggle({ shape: "pill" })}>
              {copy.clearLabel}
            </button>
            {isSolved && <span className={lab.badge({ tone: "solid" })}>{config.solvedBadge}</span>}
          </div>
          {verdict && (
            <motion.p key={`${target.id}-${verdict.tone}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={prop[verdict.tone]()}>
              <RichMathText text={verdict.text} />
            </motion.p>
          )}
        </div>
      </div>
    </section>
  );
}

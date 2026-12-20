"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { join } from "lodash-es";
import type { ReflexiveSentenceConfiguration, ReflexiveTile } from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabTitle } from "./LabTitle";
import { RichLine } from "./RichLine";
import { dropAt, rowStatus, rowTiles } from "./reflexive-sentence-logic";
import { ReflexivePendapa3D } from "./ReflexivePendapa3D";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";
import { SymbolPicker, SentencePresets, SentenceRow } from "./ReflexiveSentenceCard-parts";

const VERDICT_FROM = { opacity: 0, y: 8 };

const VERDICT_TO = { opacity: 1, y: 0 };

interface ReflexiveSentenceCardProps {
  readonly configuration: ReflexiveSentenceConfiguration;
}

/** Experiment 3: names in a row say nothing until a predicate claims they stand in a relation. */
export function ReflexiveSentenceCard({ configuration }: ReflexiveSentenceCardProps) {
  const [ids, setIds] = useState<string[]>([]);
  const row = rowTiles(configuration.tiles, ids);
  const status = rowStatus(row);

  const tagFor = ({ kind }: ReflexiveTile) => (kind === "name" ? configuration.nameTag : configuration.predicateTag);

  const statusClassName = lab.badge({ tone: status === "sentence" ? "solid" : "hint" });
  const dropSlot = (slot: number) => {
    const updateIds = (previous: string[]) => dropAt(previous, slot);
    return setIds(updateIds);
  };

  const clearRow = () => setIds([]);
  const rowStateRowKey = join(ids, "|");
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={configuration.eyebrow} title={configuration.title} look={LAB_EYEBROWS.gold} />
        <span className={statusClassName}>
          <RichMathText text={configuration.statusTags[status]} />
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={configuration.intro} />

      <ReflexivePendapa3D
        row={row}
        rowKey={rowStateRowKey}
        status={status}
        hint={configuration.stageHint}
        tag={configuration.statusTags[status]}
        onRemove={dropSlot}
      />

      <SentenceRow row={row} setIds={setIds} tagFor={tagFor} configuration={configuration} status={status} />

      <SentencePresets configuration={configuration} setIds={setIds} tagFor={tagFor} ids={ids} />

      <SymbolPicker configuration={configuration} setIds={setIds} clearRow={clearRow} />

      <motion.p key={status} initial={VERDICT_FROM} animate={VERDICT_TO} className={otherReflexive.status({ status })}>
        <RichMathText text={configuration.verdicts[status]} />
      </motion.p>
    </section>
  );
}

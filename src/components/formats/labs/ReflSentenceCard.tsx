"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { join } from "lodash-es";
import type { ReflSentenceConfig, ReflTile } from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { LabTitle } from "./LabTitle";
import { RichLine } from "./RichLine";
import { dropAt, rowStatus, rowTiles } from "./refl-sentence-logic";
import { ReflPendapa3D } from "./ReflPendapa3D";
import { LAB_EYEBROWS, LAB_LOOKS } from "./lab-looks";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";
import { SymbolPicker, SentencePresets, SentenceRow } from "./ReflSentenceCard-parts";

const VERDICT_FROM = { opacity: 0, y: 8 };

const VERDICT_TO = { opacity: 1, y: 0 };

/** Experiment 3: names in a row say nothing until a predicate claims they stand in a relation. */
export function ReflSentenceCard({ config }: { readonly config: ReflSentenceConfig }) {
  const [ids, setIds] = useState<string[]>([]);
  const row = rowTiles(config.tiles, ids);
  const status = rowStatus(row);

  const tagFor = ({ kind }: ReflTile) => (kind === "name" ? config.nameTag : config.predicateTag);

  const statusClassName = lab.badge({ tone: status === "sentence" ? "solid" : "hint" });
  const dropSlot = (slot: number) => setIds((prev) => dropAt(prev, slot));

  const clearRow = () => setIds([]);
  const rowStateRowKey = join(ids, "|");
  return (
    <section className={LAB_LOOKS.ambientCard}>
      <div className={lab.headerRow()}>
        <LabTitle eyebrow={config.eyebrow} title={config.title} look={LAB_EYEBROWS.gold} />
        <span className={statusClassName}>
          <RichMathText text={config.statusTags[status]} />
        </span>
      </div>
      <RichLine className={LAB_LOOKS.intro} text={config.intro} />

      <ReflPendapa3D
        row={row}
        rowKey={rowStateRowKey}
        status={status}
        hint={config.stageHint}
        tag={config.statusTags[status]}
        onRemove={dropSlot}
      />

      <SentenceRow row={row} setIds={setIds} tagFor={tagFor} config={config} status={status} />

      <SentencePresets config={config} setIds={setIds} tagFor={tagFor} ids={ids} />

      <SymbolPicker config={config} setIds={setIds} clearRow={clearRow} />

      <motion.p key={status} initial={VERDICT_FROM} animate={VERDICT_TO} className={s.status({ status })}>
        <RichMathText text={config.verdicts[status]} />
      </motion.p>
    </section>
  );
}

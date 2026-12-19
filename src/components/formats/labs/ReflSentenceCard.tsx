"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { join, size } from "lodash-es";
import type { ReflSentenceConfig, ReflTile } from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { surface, text } from "@/components/ui/recipes";
import { dropAt, rowStatus, rowTiles } from "./refl-sentence-logic";
import { ReflPendapa3D } from "./ReflPendapa3D";
import { lab } from "./lab.styles";
import { refl as s } from "./ReflectionsLabs.styles";

const TAP_SHRINK = { scale: 0.94 };

function TileButton({ tile, tag, isDisabled, onClick }: { readonly tile: ReflTile; readonly tag: string; readonly isDisabled?: boolean; readonly onClick: () => void }) {
  return (
    <motion.button
      type="button"
      layout
      whileTap={TAP_SHRINK}
      disabled={isDisabled}
      onClick={onClick}
      className={s.tile({ kind: tile.kind, disabled: Boolean(isDisabled) })}
    >
      <RichMathText text={tile.label} />
      <span className={s.tileTag({ kind: tile.kind })}>{tag}</span>
    </motion.button>
  );
}

const VERDICT_FROM = { opacity: 0, y: 8 };
const VERDICT_TO = { opacity: 1, y: 0 };

/** Experiment 3: names in a row say nothing until a predicate claims they stand in a relation. */
export function ReflSentenceCard({ config }: { readonly config: ReflSentenceConfig }) {
  const [ids, setIds] = useState<string[]>([]);
  const row = rowTiles(config.tiles, ids);
  const status = rowStatus(row);
  const isFull = size(ids) >= config.maxTiles;
  const tagFor = ({ kind }: ReflTile) => (kind === "name" ? config.nameTag : config.predicateTag);

  const statusClassName = lab.badge({ tone: status === "sentence" ? "solid" : "hint" });
  const dropSlot = (slot: number) => setIds((prev) => dropAt(prev, slot));
  const placedTiles = row.map((tile, i) => {
    const dropTile = () => setIds((prev) => dropAt(prev, i));
    return (
      <TileButton key={`${tile.id}-${i}`} tile={tile} tag={tagFor(tile)} onClick={dropTile} />
    );
  });
  const emptyNote = size(row) === 0 ? <span className={s.hint()}><RichMathText text={config.emptyRow} /></span> : null;
  const supplyTiles = config.tiles.map((tile) => {
    const addTile = () => setIds((prev) => [...prev, tile.id]);
    return (
      <TileButton key={tile.id} tile={tile} tag={tagFor(tile)} isDisabled={isFull} onClick={addTile} />
    );
  });
  const presetButtons = config.presets.map(({ tileIds, id, label }) => {
    const loadPreset = () => setIds(tileIds);
    return (
      <button key={id} type="button" onClick={loadPreset} className={lab.toggle({ shape: "pill" })}>
        <RichMathText text={label} />
      </button>
    );
  });
  const clearRow = () => setIds([]);
  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        <span className={statusClassName}>
          <RichMathText text={config.statusTags[status]} />
        </span>
      </div>
      <p className={text({ size: "md" })}><RichMathText text={config.intro} /></p>

      <ReflPendapa3D
        row={row}
        rowKey={join(ids, "|")}
        status={status}
        hint={config.stageHint}
        tag={config.statusTags[status]}
        onRemove={dropSlot}
      />

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.rowLabel}</div>
        <div className={s.row({ status })}>
          <AnimatePresence initial={false}>
            {placedTiles}
          </AnimatePresence>
          {emptyNote}
        </div>
        <p className={s.hint()}><RichMathText text={config.removeHint} /></p>
      </div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.paletteLabel}</div>
        <div className={s.pickRow()}>
          {supplyTiles}
        </div>
      </div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.presetLabel}</div>
        <div className={s.choiceRow()}>
          {presetButtons}
          <button type="button" onClick={clearRow} className={lab.toggle({ shape: "pill" })}>
            {config.clearLabel}
          </button>
        </div>
      </div>

      <motion.p key={status} initial={VERDICT_FROM} animate={VERDICT_TO} className={s.status({ status })}>
        <RichMathText text={config.verdicts[status]} />
      </motion.p>
    </section>
  );
}

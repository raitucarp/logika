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

function TileButton({ tile, tag, disabled, onClick }: { tile: ReflTile; tag: string; disabled?: boolean; onClick: () => void }) {
  return (
    <motion.button
      type="button"
      layout
      whileTap={{ scale: 0.94 }}
      disabled={disabled}
      onClick={onClick}
      className={s.tile({ kind: tile.kind, disabled: Boolean(disabled) })}
    >
      <RichMathText text={tile.label} />
      <span className={s.tileTag({ kind: tile.kind })}>{tag}</span>
    </motion.button>
  );
}

/** Experiment 3: names in a row say nothing until a predicate claims they stand in a relation. */
export function ReflSentenceCard({ config }: { config: ReflSentenceConfig }) {
  const [ids, setIds] = useState<string[]>([]);
  const row = rowTiles(config.tiles, ids);
  const status = rowStatus(row);
  const full = size(ids) >= config.maxTiles;
  const tagFor = (tile: ReflTile) => (tile.kind === "name" ? config.nameTag : config.predicateTag);

  return (
    <section className={surface({ padding: "lg", ambient: true, className: "space-y-5" })}>
      <div className={lab.headerRow()}>
        <div>
          <span className={lab.eyebrow({ tone: "gold" })}>{config.eyebrow}</span>
          <h2 className={lab.title()}><RichMathText text={config.title} /></h2>
        </div>
        <span className={lab.badge({ tone: status === "sentence" ? "solid" : "hint" })}>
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
        onRemove={(slot) => setIds((prev) => dropAt(prev, slot))}
      />

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.rowLabel}</div>
        <div className={s.row({ status })}>
          <AnimatePresence initial={false}>
            {row.map((tile, i) => (
              <TileButton key={`${tile.id}-${i}`} tile={tile} tag={tagFor(tile)} onClick={() => setIds((prev) => dropAt(prev, i))} />
            ))}
          </AnimatePresence>
          {size(row) === 0 && <span className={s.hint()}><RichMathText text={config.emptyRow} /></span>}
        </div>
        <p className={s.hint()}><RichMathText text={config.removeHint} /></p>
      </div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.paletteLabel}</div>
        <div className={s.pickRow()}>
          {config.tiles.map((tile) => (
            <TileButton key={tile.id} tile={tile} tag={tagFor(tile)} disabled={full} onClick={() => setIds((prev) => [...prev, tile.id])} />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className={lab.label({ size: "xs", caps: true })}>{config.presetLabel}</div>
        <div className={s.choiceRow()}>
          {config.presets.map((preset) => (
            <button key={preset.id} type="button" onClick={() => setIds(preset.tileIds)} className={lab.toggle({ shape: "pill" })}>
              <RichMathText text={preset.label} />
            </button>
          ))}
          <button type="button" onClick={() => setIds([])} className={lab.toggle({ shape: "pill" })}>
            {config.clearLabel}
          </button>
        </div>
      </div>

      <motion.p key={status} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={s.status({ status })}>
        <RichMathText text={config.verdicts[status]} />
      </motion.p>
    </section>
  );
}

"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { size } from "lodash-es";
import type { ReflSentenceConfig, ReflTile, ReflRowStatus } from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { dropAt } from "./refl-sentence-logic";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { refl as s } from "./ReflectionsLabs.styles";

const TAP_SHRINK = { scale: 0.94 };

const TILE_BUTTON_TILE_MOTION = { type: BUTTON_TYPE, layout: true, whileTap: TAP_SHRINK } as const;

function TileButton({
  tile,
  tag,
  isDisabled,
  onClick,
}: {
  readonly tile: ReflTile;
  readonly tag: string;
  readonly isDisabled?: boolean;
  readonly onClick: () => void;
}) {
  return (
    <motion.button
      {...TILE_BUTTON_TILE_MOTION}
      disabled={isDisabled}
      onClick={onClick}
      className={s.tile({ kind: tile.kind, disabled: Boolean(isDisabled) })}
    >
      <RichMathText text={tile.label} />
      <span className={s.tileTag({ kind: tile.kind })}>{tag}</span>
    </motion.button>
  );
}

const REFL_SENTENCE_CARD_TILES_MOTION = { initial: false } as const;

interface SymbolPickerProps {
  readonly config: ReflSentenceConfig;
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly clearRow: () => void;
}

/** The symbols that can be added to the row. */
export function SymbolPicker({ config, setIds, clearRow }: SymbolPickerProps) {
  const presetButtons = config.presets.map(({ tileIds, id, label }) => {
    const loadPreset = () => setIds(tileIds);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadPreset} className={LAB_BUTTONS.plain}>
        <RichMathText text={label} />
      </button>
    );
  });
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{config.presetLabel}</div>
      <div className={s.choiceRow()}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clearRow} className={LAB_BUTTONS.plain}>
          {config.clearLabel}
        </button>
      </div>
    </div>
  );
}

interface SentencePresetsProps {
  readonly config: ReflSentenceConfig;
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly tagFor: ({ kind }: ReflTile) => string;
  readonly ids: string[];
}

/** Rows to start from. */
export function SentencePresets({ config, setIds, tagFor, ids }: SentencePresetsProps) {
  const isFull = size(ids) >= config.maxTiles;
  const supplyTiles = config.tiles.map((tile) => {
    const addTile = () => setIds((prev) => [...prev, tile.id]);
    return <TileButton key={tile.id} tile={tile} tag={tagFor(tile)} isDisabled={isFull} onClick={addTile} />;
  });
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{config.paletteLabel}</div>
      <div className={s.pickRow()}>{supplyTiles}</div>
    </div>
  );
}

interface SentenceRowProps {
  readonly row: ReflTile[];
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly tagFor: ({ kind }: ReflTile) => string;
  readonly config: ReflSentenceConfig;
  readonly status: ReflRowStatus;
}

/** The row written so far; a click removes a symbol. */
export function SentenceRow({ row, setIds, tagFor, config, status }: SentenceRowProps) {
  const placedTiles = row.map((tile, i) => {
    const dropTile = () => setIds((prev) => dropAt(prev, i));
    const placedTileKey = `${tile.id}-${i}`;
    return <TileButton key={placedTileKey} tile={tile} tag={tagFor(tile)} onClick={dropTile} />;
  });
  const emptyNote =
    size(row) === 0 ? (
      <span className={s.hint()}>
        <RichMathText text={config.emptyRow} />
      </span>
    ) : null;
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{config.rowLabel}</div>
      <div className={s.row({ status })}>
        <AnimatePresence {...REFL_SENTENCE_CARD_TILES_MOTION}>{placedTiles}</AnimatePresence>
        {emptyNote}
      </div>
      <RichLine className={s.hint()} text={config.removeHint} />
    </div>
  );
}

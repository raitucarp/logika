"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { size } from "lodash-es";
import type {
  ReflexiveSentenceConfiguration,
  ReflexiveTile,
  ReflexiveRowStatus,
  ReflexivePreset,
} from "@/data/schema/reflections-lab";
import { RichMathText } from "@/components/RichMathText";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { RichLine } from "./RichLine";
import { dropAt } from "./reflexive-sentence-logic";
import { LAB_BUTTONS, LAB_LOOKS, LAB_STACKS } from "./lab-looks";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";

const TAP_SHRINK = { scale: 0.94 };

const TILE_BUTTON_TILE_MOTION = { type: BUTTON_TYPE, layout: true, whileTap: TAP_SHRINK } as const;

interface TileButtonProps {
  readonly tile: ReflexiveTile;
  readonly tag: string;
  readonly isDisabled?: boolean;
  readonly onClick: () => void;
}

function TileButton({ tile, tag, isDisabled, onClick }: TileButtonProps) {
  return (
    <motion.button
      {...TILE_BUTTON_TILE_MOTION}
      disabled={isDisabled}
      onClick={onClick}
      className={otherReflexive.tile({ kind: tile.kind, disabled: Boolean(isDisabled) })}
    >
      <RichMathText text={tile.label} />
      <span className={otherReflexive.tileTag({ kind: tile.kind })}>{tag}</span>
    </motion.button>
  );
}

const REFLEXIVE_SENTENCE_CARD_TILES_MOTION = { initial: false } as const;

interface SymbolPickerProps {
  readonly configuration: ReflexiveSentenceConfiguration;
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly clearRow: () => void;
}

/** The symbols that can be added to the row. */
export function SymbolPicker({ configuration, setIds, clearRow }: SymbolPickerProps) {
  const renderPresetButton = ({ tileIds, id, label }: ReflexivePreset) => {
    const loadPreset = () => setIds(tileIds);
    return (
      <button key={id} type={BUTTON_TYPE} onClick={loadPreset} className={LAB_BUTTONS.plain}>
        <RichMathText text={label} />
      </button>
    );
  };
  const presetButtons = configuration.presets.map(renderPresetButton);
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{configuration.presetLabel}</div>
      <div className={otherReflexive.choiceRow()}>
        {presetButtons}
        <button type={BUTTON_TYPE} onClick={clearRow} className={LAB_BUTTONS.plain}>
          {configuration.clearLabel}
        </button>
      </div>
    </div>
  );
}

interface SentencePresetsProps {
  readonly configuration: ReflexiveSentenceConfiguration;
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly tagFor: ({ kind }: ReflexiveTile) => string;
  readonly ids: string[];
}

/** Rows to start from. */
export function SentencePresets({ configuration, setIds, tagFor, ids }: SentencePresetsProps) {
  const isFull = size(ids) >= configuration.maxTiles;
  const renderSupplyTile = (tile: ReflexiveTile) => {
    const addTile = () => {
      const appendTile = (previous: string[]) => [...previous, tile.id];
      return setIds(appendTile);
    };
    return <TileButton key={tile.id} tile={tile} tag={tagFor(tile)} isDisabled={isFull} onClick={addTile} />;
  };
  const supplyTiles = configuration.tiles.map(renderSupplyTile);
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{configuration.paletteLabel}</div>
      <div className={otherReflexive.pickRow()}>{supplyTiles}</div>
    </div>
  );
}

interface SentenceRowProps {
  readonly row: ReflexiveTile[];
  readonly setIds: React.Dispatch<React.SetStateAction<string[]>>;
  readonly tagFor: ({ kind }: ReflexiveTile) => string;
  readonly configuration: ReflexiveSentenceConfiguration;
  readonly status: ReflexiveRowStatus;
}

/** The row written so far; a click removes a symbol. */
export function SentenceRow({ row, setIds, tagFor, configuration, status }: SentenceRowProps) {
  const renderPlacedTile = (tile: ReflexiveTile, index: number) => {
    const dropTile = () => {
      const dropPlacedTile = (previous: string[]) => dropAt(previous, index);
      return setIds(dropPlacedTile);
    };
    const placedTileKey = `${tile.id}-${index}`;
    return <TileButton key={placedTileKey} tile={tile} tag={tagFor(tile)} onClick={dropTile} />;
  };
  const placedTiles = row.map(renderPlacedTile);
  const emptyNote =
    size(row) === 0 ? (
      <span className={otherReflexive.hint()}>
        <RichMathText text={configuration.emptyRow} />
      </span>
    ) : null;
  return (
    <div className={LAB_STACKS.regular}>
      <div className={LAB_LOOKS.smallCapsLabel}>{configuration.rowLabel}</div>
      <div className={otherReflexive.row({ status })}>
        <AnimatePresence {...REFLEXIVE_SENTENCE_CARD_TILES_MOTION}>{placedTiles}</AnimatePresence>
        {emptyNote}
      </div>
      <RichLine className={otherReflexive.hint()} text={configuration.removeHint} />
    </div>
  );
}

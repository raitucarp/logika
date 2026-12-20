"use client";

import React, { useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { flatMap, isEmpty, map } from "lodash-es";
import type { PairsLabProductConfig } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { surface } from "@/components/ui/recipes";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { pairTex, pickInOrder, productRows, setTex, toggleMember } from "./pairs-math";
import { LAB_BADGES, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { pairOrder } from "./PairOrderCard.styles";
import { productGrid as s } from "./ProductGridCard.styles";
import { ProductGridTable, type Hit } from "./ProductGridTable";

const PRODUCT_GRID_CARD = {
  memberBox: { className: surface({ variant: "canvas", radius: "2xl", padding: "sm", className: "space-y-2.5" }) },
  listingBox: { className: surface({ variant: "elevated", radius: "2xl", padding: "sm" }) },
} as const;

interface SetPickerProps {
  readonly label: string;
  readonly axis: "setA" | "setB";
  readonly universe: string[];
  readonly list: string[];
  readonly set: React.Dispatch<React.SetStateAction<string[]>>;
}

/** One factor of the product, its members to switch on and off. */
function SetPicker({ label, axis, universe, list, set }: SetPickerProps) {
  const memberToggles = universe.map((item) => {
    const toggleItem = () => set((prev) => toggleMember(prev, item));
    const memberButtonClassName = lab.memberToggle({ active: list.includes(item), shape: "mono", fill: axis });
    return (
      <button key={item} type={BUTTON_TYPE} onClick={toggleItem} className={memberButtonClassName}>
        {item}
      </button>
    );
  });
  return (
    <div {...PRODUCT_GRID_CARD.memberBox}>
      <div className={lab.setLabel({ set: axis })}>{label}</div>
      <div className={LAB_LOOKS.wrappingRow}>{memberToggles}</div>
    </div>
  );
}

export function ProductGridCard({ config }: { readonly config: PairsLabProductConfig }) {
  const [chosenA, setChosenA] = useState<string[]>(config.universeA.slice(0, 2));
  const [chosenB, setChosenB] = useState<string[]>(config.universeB.slice(0, 3));
  const [isSwapped, setSwapped] = useState(false);
  const [hit, setHit] = useState<Hit | null>(null);

  const setA = pickInOrder(config.universeA, chosenA);
  const setB = pickInOrder(config.universeB, chosenB);
  const [rowSet, colSet] = isSwapped ? [setB, setA] : [setA, setB];
  const [rowAxis, colAxis] = isSwapped ? (["setB", "setA"] as const) : (["setA", "setB"] as const);
  const [rowName, colName] = isSwapped ? ["B", "A"] : ["A", "B"];
  const rows = productRows(rowSet, colSet);
  const pairs = flatMap(rows, (r) => map(r, ([x, y]) => pairTex(x, y)));
  const productName = `${rowName} \\times ${colName}`;
  const countTex = `|${productName}| = ${rowSet.length} \\cdot ${colSet.length} = ${pairs.length}`;
  const hitPair = hit ? rows[hit.row]?.[hit.col] : null;

  const pickers = [
    { label: config.setALabel, axis: "setA" as const, universe: config.universeA, list: chosenA, set: setChosenA },
    { label: config.setBLabel, axis: "setB" as const, universe: config.universeB, list: chosenB, set: setChosenB },
  ];

  const toggleSwapped = () => setSwapped((wasSwapped) => !wasSwapped);
  const setPickers = pickers.map((picker) => <SetPicker key={picker.axis} {...picker} />);
  const productTable = isEmpty(pairs) ? (
    <RichLine className={pairOrder.note()} text={config.emptyNote} />
  ) : (
    <ProductGridTable
      rows={rows}
      rowSet={rowSet}
      colSet={colSet}
      rowAxis={rowAxis}
      colAxis={colAxis}
      colName={colName}
      corner={config.rowPrefix}
      hit={hit}
      onHit={setHit}
    />
  );
  const hitTex = !hitPair ? "" : `${pairTex(hitPair[0], hitPair[1])} \\in ${productName}`;
  const inspectBadge = hitPair ? (
    <span className={LAB_BADGES.selection}>
      {config.inspectPrefix} <MathTex tex={hitTex} />
    </span>
  ) : null;
  const swappedNote = isSwapped ? <RichLine className={pairOrder.note()} text={config.swappedNote} /> : null;
  const productTex = `${productName} = ${setTex(pairs)}`;
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading tone={LAB_TONES.secondary} eyebrow={config.eyebrow} title={config.title} hint={config.hint} />
        <button type={BUTTON_TYPE} onClick={toggleSwapped} className={pairOrder.swap()}>
          <ArrowLeftRight className={ICON_SIZES.sm} /> {config.swapLabel}
        </button>
      </div>

      <div className={LAB_LOOKS.twoColumns}>{setPickers}</div>

      {productTable}

      {inspectBadge}
      {swappedNote}

      <div className={s.footer()}>
        <div {...PRODUCT_GRID_CARD.listingBox}>
          <FormulaBox className={s.listing()} tex={productTex} />
        </div>
        <LabelledRow className={s.count()} label={config.countLabel} labelClassName={LAB_LOOKS.smallCapsLabel}>
          <MathTex tex={countTex} />
        </LabelledRow>
      </div>
    </section>
  );
}

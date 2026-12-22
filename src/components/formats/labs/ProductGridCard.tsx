"use client";

import { useState } from "react";
import { PiArrowsLeftRightBold } from "react-icons/pi";
import { flatMap, isEmpty } from "lodash-es";
import type { PairsLabProductConfiguration } from "@/data/schema/pairs-lab";
import { MathTex } from "@/components/MathTex";
import { BUTTON_TYPE, ICON_SIZES } from "@/components/ui/attributes";
import { FormulaBox } from "./FormulaBox";
import { LabelledRow } from "./LabelledRow";
import { RichLine } from "./RichLine";
import { pairTex, pickInOrder, productRows, setTex } from "./pairs-math";
import { LAB_BADGES, LAB_LOOKS, LAB_TONES } from "./lab-looks";
import { LabHeading } from "./LabHeading";
import { lab } from "./lab.styles";
import { pairOrder } from "./PairOrderCard.styles";
import { productGrid as productGridStyles } from "./ProductGridCard.styles";
import { ProductGridTable, type Hit } from "./ProductGridTable";
import { createPair, PRODUCT_GRID_CARD, renderPicker, toggleSwappedForToggleSwapped } from "./product-grid-card-parts";

interface ProductGridCardProps {
  readonly configuration: PairsLabProductConfiguration;
}

export function ProductGridCard({ configuration }: ProductGridCardProps) {
  const [firstChosen, setFirstChosen] = useState<string[]>(configuration.firstUniverse.slice(0, 2));
  const [secondChosen, setSecondChosen] = useState<string[]>(configuration.secondUniverse.slice(0, 3));
  const [isSwapped, setSwapped] = useState(false);
  const [hit, setHit] = useState<Hit | null>(null);

  const firstSet = pickInOrder(configuration.firstUniverse, firstChosen);
  const secondSet = pickInOrder(configuration.secondUniverse, secondChosen);
  const [rowSet, columnSet] = isSwapped ? [secondSet, firstSet] : [firstSet, secondSet];
  const [rowAxis, columnAxis] = isSwapped ? (["setB", "setA"] as const) : (["setA", "setB"] as const);
  const [rowName, columnName] = isSwapped ? ["B", "A"] : ["A", "B"];
  const rows = productRows(rowSet, columnSet);
  const pairs = flatMap(rows, createPair);
  const productName = `${rowName} \\times ${columnName}`;
  const countTex = `|${productName}| = ${rowSet.length} \\cdot ${columnSet.length} = ${pairs.length}`;
  const hitPair = hit ? rows[hit.row]?.[hit.column] : null;

  const pickers = [
    {
      label: configuration.firstSetLabel,
      axis: "setA" as const,
      universe: configuration.firstUniverse,
      list: firstChosen,
      set: setFirstChosen,
    },
    {
      label: configuration.secondSetLabel,
      axis: "setB" as const,
      universe: configuration.secondUniverse,
      list: secondChosen,
      set: setSecondChosen,
    },
  ];

  const toggleSwapped = () => setSwapped(toggleSwappedForToggleSwapped);
  const setPickers = pickers.map(renderPicker);
  const productTable = isEmpty(pairs) ? (
    <RichLine className={pairOrder.note()} text={configuration.emptyNote} />
  ) : (
    <ProductGridTable
      rows={rows}
      rowSet={rowSet}
      columnSet={columnSet}
      rowAxis={rowAxis}
      columnAxis={columnAxis}
      columnName={columnName}
      corner={configuration.rowPrefix}
      hit={hit}
      onHit={setHit}
    />
  );
  const hitTex = !hitPair ? "" : `${pairTex(hitPair[0], hitPair[1])} \\in ${productName}`;
  const inspectBadge = hitPair ? (
    <span className={LAB_BADGES.selection}>
      {configuration.inspectPrefix} <MathTex tex={hitTex} />
    </span>
  ) : null;
  const swappedNote = isSwapped ? <RichLine className={pairOrder.note()} text={configuration.swappedNote} /> : null;
  const productTex = `${productName} = ${setTex(pairs)}`;
  return (
    <section className={LAB_LOOKS.card}>
      <div className={lab.headerRow()}>
        <LabHeading
          tone={LAB_TONES.secondary}
          eyebrow={configuration.eyebrow}
          title={configuration.title}
          hint={configuration.hint}
        />
        <button type={BUTTON_TYPE} onClick={toggleSwapped} className={pairOrder.swap()}>
          <PiArrowsLeftRightBold className={ICON_SIZES.sm} /> {configuration.swapLabel}
        </button>
      </div>

      <div className={LAB_LOOKS.twoColumns}>{setPickers}</div>

      {productTable}

      {inspectBadge}
      {swappedNote}

      <div className={productGridStyles.footer()}>
        <div {...PRODUCT_GRID_CARD.listingBox}>
          <FormulaBox className={productGridStyles.listing()} tex={productTex} />
        </div>
        <LabelledRow
          className={productGridStyles.count()}
          label={configuration.countLabel}
          labelClassName={LAB_LOOKS.smallCapsLabel}
        >
          <MathTex tex={countTex} />
        </LabelledRow>
      </div>
    </section>
  );
}

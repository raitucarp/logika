"use client";

import React from "react";
import { PiDiceFiveBold, PiArrowCounterClockwiseBold } from "react-icons/pi";
import { filter, join, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import type { CountHouse, CountTrapConfiguration } from "@/data/schema/cantor-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inverse-math-text";
import { groupTex } from "./count-math";
import { allLists, hasHouse } from "./count-trap-math";
import { lab } from "./lab.styles";
import { count } from "./CantorLabs.styles";
import { type Bench, COUNT_TRAP_PANEL, TrapReasons, ListCard } from "./CountTrapPanel-parts";

const whenDiagonalMask = () => "d" as const;
const whenClash = () => "clash" as const;
const otherwisePlain = () => "plain" as const;

interface CountTrapPanelProps {
  readonly configuration: CountTrapConfiguration;
  readonly bench: Bench;
  readonly houses: CountHouse[];
}

/**
 * Bang Jali's riddle (the problem of the section): give every possible guest list B ⊆ A its own house g(B).
 * D gathers each house that keeps a list it is not on; x = g(D) must be in D, and then a list B ≠ D is kept
 * by x too, so g is never injective.
 */
export function CountTrapPanel({ configuration, bench, houses }: CountTrapPanelProps) {
  const { houseCount, keepers } = bench.state;
  const shorts = map(take(houses, houseCount), "short");
  const listTex = (mask: number) => {
    const isHouseListed = (y: number) => hasHouse(mask, y);
    return groupTex(shorts, map(range(houseCount), isHouseListed));
  };
  const listPlain = (mask: number) => {
    const hasHouseMask = (_: string, y: number) => hasHouse(mask, y);
    return `{${join(filter(shorts, hasHouseMask), ", ")}}`;
  };
  const { diagonalMask, reasons, x, clash } = bench.trap;

  const toneOf = (listMask: number) =>
    match(listMask)
      .with(diagonalMask, whenDiagonalMask)
      .with(clash ?? -1, whenClash)
      .otherwise(otherwisePlain);
  const renderSizeButton = (siz: number) => {
    const chooseSize = () => bench.setSize(siz);
    const sizeButtonClassName = lab.toggle({ active: houseCount === siz, outlined: true });
    return (
      <button key={siz} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {fill(configuration.sizeLabel, { n: siz })}
      </button>
    );
  };

  const sizeButtons = map(configuration.sizes, renderSizeButton);
  const resetSize = () => bench.setSize(houseCount);
  const resetButton = bench.hasExample ? (
    <LabAction icon={PiArrowCounterClockwiseBold} label={configuration.exampleLabel} onClick={resetSize} />
  ) : null;
  const renderListMask = (listMask: number) => (
    <ListCard
      key={listMask}
      toneOf={toneOf}
      listMask={listMask}
      configuration={configuration}
      bench={bench}
      houses={houses}
      houseCount={houseCount}
      listTex={listTex}
      listPlain={listPlain}
      keepers={keepers}
    />
  );
  const listCards = map(allLists(houseCount), renderListMask);

  const countText = fill(configuration.countLine, { lists: 2 ** houseCount, n: houseCount });
  return (
    <div className={count.panel()}>
      <RichLine className={lab.label()} text={configuration.hint} />
      <div className={count.row()}>
        {sizeButtons}
        <LabAction icon={PiDiceFiveBold} label={configuration.randomLabel} onClick={bench.shuffle} />
        {resetButton}
      </div>
      <RichLine className={COUNT_TRAP_PANEL.plainStep.className} text={countText} />
      <div className={count.lists()}>{listCards}</div>
      <TrapReasons
        reasons={reasons}
        configuration={configuration}
        shorts={shorts}
        listTex={listTex}
        clash={clash}
        x={x}
        diagonalList={diagonalMask}
      />
      <RichLine className={COUNT_TRAP_PANEL.okVerdict.className} text={configuration.conclusion} />
    </div>
  );
}

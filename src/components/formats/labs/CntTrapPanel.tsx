"use client";

import React from "react";
import { Dices, RotateCcw } from "lucide-react";
import { filter, join, map, range, take } from "lodash-es";
import { match } from "ts-pattern";
import type { CntHouse, CntTrapConfig } from "@/data/schema/cantor-lab";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LabAction } from "./LabAction";
import { RichLine } from "./RichLine";
import { fill } from "./inv-math";
import { groupTex } from "./cnt-math";
import { allLists, hasHouse } from "./cnt-trap-math";
import { lab } from "./lab.styles";
import { cnt } from "./CantorLabs.styles";
import { type Bench, CNT_TRAP_PANEL, TrapReasons, ListCard } from "./CntTrapPanel-parts";

/**
 * Bang Jali's riddle (the problem of the section): give every possible guest list B ⊆ A its own house g(B).
 * D gathers each house that keeps a list it is not on; x = g(D) must be in D, and then a list B ≠ D is kept
 * by x too, so g is never injective.
 */
export function CntTrapPanel({
  config,
  bench,
  houses,
}: {
  readonly config: CntTrapConfig;
  readonly bench: Bench;
  readonly houses: CntHouse[];
}) {
  const { n, keepers } = bench.state;
  const shorts = map(take(houses, n), "short");
  const listTex = (mask: number) =>
    groupTex(
      shorts,
      map(range(n), (y) => hasHouse(mask, y)),
    );
  const listPlain = (mask: number) =>
    `{${join(
      filter(shorts, (_, y) => hasHouse(mask, y)),
      ", ",
    )}}`;
  const { d, reasons, x, clash } = bench.trap;

  const toneOf = (b: number) =>
    match(b)
      .with(d, () => "d" as const)
      .with(clash ?? -1, () => "clash" as const)
      .otherwise(() => "plain" as const);

  const sizeButtons = map(config.sizes, (k) => {
    const chooseSize = () => bench.setSize(k);
    const sizeButtonClassName = lab.toggle({ active: n === k, outlined: true });
    return (
      <button key={k} type={BUTTON_TYPE} onClick={chooseSize} className={sizeButtonClassName}>
        {fill(config.sizeLabel, { n: k })}
      </button>
    );
  });
  const resetSize = () => bench.setSize(n);
  const resetButton = bench.hasExample ? <LabAction icon={RotateCcw} label={config.exampleLabel} onClick={resetSize} /> : null;
  const listCards = map(allLists(n), (b) => (
    <ListCard
      key={b}
      toneOf={toneOf}
      b={b}
      config={config}
      bench={bench}
      houses={houses}
      n={n}
      listTex={listTex}
      listPlain={listPlain}
      keepers={keepers}
    />
  ));

  const countText = fill(config.countLine, { lists: 2 ** n, n });
  return (
    <div className={cnt.panel()}>
      <RichLine className={lab.label()} text={config.hint} />
      <div className={cnt.row()}>
        {sizeButtons}
        <LabAction icon={Dices} label={config.randomLabel} onClick={bench.shuffle} />
        {resetButton}
      </div>
      <RichLine className={CNT_TRAP_PANEL.plainStep.className} text={countText} />
      <div className={cnt.lists()}>{listCards}</div>
      <TrapReasons reasons={reasons} config={config} shorts={shorts} listTex={listTex} clash={clash} x={x} d={d} />
      <RichLine className={CNT_TRAP_PANEL.okVerdict.className} text={config.conclusion} />
    </div>
  );
}

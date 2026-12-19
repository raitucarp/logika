"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import type { DedupStep } from "./enm-dedup-math";
import { enm } from "./EnumerationLabs.styles";

interface EnmDedupTableProps {
  readonly steps: DedupStep[];
  readonly done: number;
  readonly clean: number[];
  /** How many members g will have once every step is taken (cells reserved for them). */
  readonly total: number;
  readonly isShifted: boolean;
  readonly heads: { position: string; shift: string; raw: string; cleanRow: string };
}

const rawTone = ({ i, kind }: DedupStep, done: number) =>
  match({ isSeen: i <= done, isNow: i === done, kind })
    .with({ isNow: true }, () => "current" as const)
    .with({ isSeen: false }, () => "pending" as const)
    .with({ kind: "new" }, () => "fresh" as const)
    .otherwise(() => "struck" as const);

function Head({ tex }: { readonly tex: string }) {
  return <span className={enm.rowHead()}><MathTex tex={tex} /></span>;
}

/** Tambi Ruhui's two rolls: the redundant list f with repeats struck out, and the clean list g growing under it. */
export function EnmDedupTable({ steps, done, clean, total, isShifted, heads }: EnmDedupTableProps) {
  const from = isShifted ? 0 : 1;
  const indexCells = map(steps, ({ i }) => <span key={i} className={enm.cell({ tone: "index" })}>{i}</span>);
  const rawCells = map(steps, (s) => <span key={s.i} className={enm.cell({ tone: rawTone(s, done) })}>{s.x}</span>);
  const firstHead = isShifted ? heads.shift : heads.position;
  const cleanIndexCells = map(range(total), (j) => <span key={j} className={enm.cell({ tone: "index" })}>{j + from}</span>);
  const cleanCells = map(range(total), (j) => {
    const cleanClassName = enm.cell({ tone: j < clean.length ? "fresh" : "empty" });
    const cleanText = j < clean.length ? clean[j] : "·";
    return (
      <span key={j} className={cleanClassName}>{cleanText}</span>
    );
  });
  return (
    <div className={`${enm.table()} space-y-3`}>
      <div className="space-y-1">
        <div className={enm.tableRow()}>
          <Head tex={heads.position} />
          {indexCells}
        </div>
        <div className={enm.tableRow()}>
          <Head tex={heads.raw} />
          {rawCells}
        </div>
      </div>
      <div className="space-y-1">
        <div className={enm.tableRow()}>
          <Head tex={firstHead} />
          {cleanIndexCells}
        </div>
        <div className={enm.tableRow()}>
          <Head tex={heads.cleanRow} />
          {cleanCells}
        </div>
      </div>
    </div>
  );
}

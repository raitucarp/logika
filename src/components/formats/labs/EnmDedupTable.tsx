"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import type { DedupStep } from "./enm-dedup-math";
import { LAB_STACKS } from "./lab-looks";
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
  return (
    <span className={enm.rowHead()}>
      <MathTex tex={tex} />
    </span>
  );
}

const ENM_DEDUP_TABLE = {
  indexCell: { className: enm.cell({ tone: "index" }) },
  dedupTable: { className: `${enm.table()} space-y-3` },
} as const;

interface CleanListProps {
  readonly isShifted: boolean;
  readonly heads: { position: string; shift: string; raw: string; cleanRow: string };
  readonly total: number;
  readonly clean: number[];
}

/** The list without repeats, numbered again. */
function CleanList({ isShifted, heads, total, clean }: CleanListProps) {
  const from = isShifted ? 0 : 1;
  const firstHead = isShifted ? heads.shift : heads.position;
  const cleanIndexCells = map(range(total), (j) => (
    <span key={j} {...ENM_DEDUP_TABLE.indexCell}>
      {j + from}
    </span>
  ));
  const cleanCells = map(range(total), (j) => {
    const cleanClassName = enm.cell({ tone: j < clean.length ? "fresh" : "empty" });
    const cleanText = j < clean.length ? clean[j] : "·";
    return (
      <span key={j} className={cleanClassName}>
        {cleanText}
      </span>
    );
  });
  return (
    <div className={LAB_STACKS.closest}>
      <div className={enm.tableRow()}>
        <Head tex={firstHead} />
        {cleanIndexCells}
      </div>
      <div className={enm.tableRow()}>
        <Head tex={heads.cleanRow} />
        {cleanCells}
      </div>
    </div>
  );
}

interface RawListProps {
  readonly steps: DedupStep[];
  readonly done: number;
  readonly heads: { position: string; shift: string; raw: string; cleanRow: string };
}

/** The list as it was given, repeats included. */
function RawList({ steps, done, heads }: RawListProps) {
  const indexCells = map(steps, ({ i }) => (
    <span key={i} {...ENM_DEDUP_TABLE.indexCell}>
      {i}
    </span>
  ));
  const rawCells = map(steps, (s) => (
    <span key={s.i} className={enm.cell({ tone: rawTone(s, done) })}>
      {s.x}
    </span>
  ));
  return (
    <div className={LAB_STACKS.closest}>
      <div className={enm.tableRow()}>
        <Head tex={heads.position} />
        {indexCells}
      </div>
      <div className={enm.tableRow()}>
        <Head tex={heads.raw} />
        {rawCells}
      </div>
    </div>
  );
}

/** Tambi Ruhui's two rolls: the redundant list f with repeats struck out, and the clean list g growing under it. */
export function EnmDedupTable({ steps, done, clean, total, isShifted, heads }: EnmDedupTableProps) {
  return (
    <div {...ENM_DEDUP_TABLE.dedupTable}>
      <RawList steps={steps} done={done} heads={heads} />
      <CleanList isShifted={isShifted} heads={heads} total={total} clean={clean} />
    </div>
  );
}

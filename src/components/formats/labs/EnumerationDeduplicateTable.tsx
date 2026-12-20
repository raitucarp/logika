"use client";

import React from "react";
import { map, range } from "lodash-es";
import { match } from "ts-pattern";
import { MathTex } from "@/components/MathTex";
import type { DeduplicateStep } from "./enumeration-deduplicate-math";
import { LAB_STACKS } from "./lab-looks";
import { enumeration } from "./EnumerationLabs.styles";

interface EnumerationDeduplicateTableProps {
  readonly steps: DeduplicateStep[];
  readonly done: number;
  readonly clean: number[];
  /** How many members g will have once every step is taken (cells reserved for them). */
  readonly total: number;
  readonly isShifted: boolean;
  readonly heads: { position: string; shift: string; raw: string; cleanRow: string };
}

const whenNow = () => "current" as const;
const whenNotSeen = () => "pending" as const;
const whenNew = () => "fresh" as const;
const otherwiseStruck = () => "struck" as const;

const rawTone = ({ sourcePosition, kind }: DeduplicateStep, done: number) =>
  match({ isSeen: sourcePosition <= done, isNow: sourcePosition === done, kind })
    .with({ isNow: true }, whenNow)
    .with({ isSeen: false }, whenNotSeen)
    .with({ kind: "new" }, whenNew)
    .otherwise(otherwiseStruck);

interface HeadProps {
  readonly tex: string;
}

function Head({ tex }: HeadProps) {
  return (
    <span className={enumeration.rowHead()}>
      <MathTex tex={tex} />
    </span>
  );
}

const ENUMERATION_DEDUPLICATE_TABLE = {
  indexCell: { className: enumeration.cell({ tone: "index" }) },
  deduplicateTable: { className: `${enumeration.table()} space-y-3` },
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
  const renderCleanIndexCell = (index: number) => (
    <span key={index} {...ENUMERATION_DEDUPLICATE_TABLE.indexCell}>
      {index + from}
    </span>
  );
  const cleanIndexCells = map(range(total), renderCleanIndexCell);
  const renderCleanCell = (index: number) => {
    const cleanClassName = enumeration.cell({ tone: index < clean.length ? "fresh" : "empty" });
    const cleanText = index < clean.length ? clean[index] : "·";
    return (
      <span key={index} className={cleanClassName}>
        {cleanText}
      </span>
    );
  };
  const cleanCells = map(range(total), renderCleanCell);
  return (
    <div className={LAB_STACKS.closest}>
      <div className={enumeration.tableRow()}>
        <Head tex={firstHead} />
        {cleanIndexCells}
      </div>
      <div className={enumeration.tableRow()}>
        <Head tex={heads.cleanRow} />
        {cleanCells}
      </div>
    </div>
  );
}

interface RawListProps {
  readonly steps: DeduplicateStep[];
  readonly done: number;
  readonly heads: { position: string; shift: string; raw: string; cleanRow: string };
}

/** The list as it was given, repeats included. */
function RawList({ steps, done, heads }: RawListProps) {
  const renderIndexCell = ({ sourcePosition }: DeduplicateStep) => (
    <span key={sourcePosition} {...ENUMERATION_DEDUPLICATE_TABLE.indexCell}>
      {sourcePosition}
    </span>
  );
  const indexCells = map(steps, renderIndexCell);
  const renderRawCell = (step: DeduplicateStep) => (
    <span key={step.sourcePosition} className={enumeration.cell({ tone: rawTone(step, done) })}>
      {step.x}
    </span>
  );
  const rawCells = map(steps, renderRawCell);
  return (
    <div className={LAB_STACKS.closest}>
      <div className={enumeration.tableRow()}>
        <Head tex={heads.position} />
        {indexCells}
      </div>
      <div className={enumeration.tableRow()}>
        <Head tex={heads.raw} />
        {rawCells}
      </div>
    </div>
  );
}

/** Tambi Ruhui's two rolls: the redundant list f with repeats struck out, and the clean list g growing under it. */
export function EnumerationDeduplicateTable({
  steps,
  done,
  clean,
  total,
  isShifted,
  heads,
}: EnumerationDeduplicateTableProps) {
  return (
    <div {...ENUMERATION_DEDUPLICATE_TABLE.deduplicateTable}>
      <RawList steps={steps} done={done} heads={heads} />
      <CleanList isShifted={isShifted} heads={heads} total={total} clean={clean} />
    </div>
  );
}

import { cva } from "class-variance-authority";

/** Looks used only by the "renungan-relasi" labs. */
export const reflexive = {
  pickRow: cva("flex flex-wrap items-center gap-2"),
  columns: cva("grid grid-cols-1 gap-4 md:grid-cols-2"),
  column: cva("space-y-3 rounded-2xl border-[1.5px] p-4", {
    variants: {
      code: {
        r: "border-primary surface-tint-primary/8",
        s: "border-secondary surface-tint-secondary/8",
      },
    },
    defaultVariants: { code: "r" },
  }),
  columnTitle: cva("text-xs font-bold uppercase tracking-wider", {
    variants: { code: { r: "text-primary", s: "text-secondary" } },
    defaultVariants: { code: "r" },
  }),
  rule: cva("overflow-x-auto rounded-xl bg-elevated px-3 py-2 text-center text-sm"),
  hint: cva("text-xs leading-relaxed text-ink-muted"),
  memberRow: cva("space-y-1 rounded-xl border border-line bg-canvas px-3 py-2"),
  memberTex: cva("overflow-x-auto text-sm"),
  crossRead: cva("flex flex-wrap items-center gap-1.5 text-xs text-ink-muted"),
  formula: cva("overflow-x-auto rounded-xl bg-elevated px-4 py-3 text-center text-sm"),
  note: cva("rounded-2xl bg-elevated p-4 text-sm leading-relaxed text-ink-soft"),
  verdict: cva(
    "rounded-2xl border border-gold p-4 text-sm font-semibold leading-relaxed text-ink surface-tint-gold/12"
  ),
  choiceRow: cva("flex flex-wrap items-center gap-2"),
  /** Membership grid: one cell per (x, y). */
  grid: cva("grid gap-1.5 overflow-x-auto"),
  gridHead: cva("flex items-center justify-center rounded-lg bg-elevated px-2 py-1.5 text-xs"),
  gridCell: cva("flex h-9 items-center justify-center rounded-lg border text-sm font-bold transition-colors", {
    variants: {
      member: {
        true: "border-secondary bg-secondary text-on-accent",
        false: "border-line bg-canvas text-ink-muted",
      },
    },
    defaultVariants: { member: false },
  }),
  layout: cva("grid grid-cols-1 gap-4 lg:grid-cols-2"),
  ledger: cva("flex flex-wrap gap-2"),
  ledgerChip: cva("rounded-xl border px-3 py-1.5 text-sm", {
    variants: {
      final: {
        true: "border-primary surface-tint-primary/14 font-semibold",
        false: "border-gold surface-tint-gold/10",
      },
    },
    defaultVariants: { final: false },
  }),
  chain: cva("space-y-2"),
  chainStep: cva("flex gap-3 rounded-xl border p-3 text-sm leading-relaxed", {
    variants: {
      final: {
        true: "border-primary surface-tint-primary/12 font-semibold text-ink",
        false: "border-line bg-canvas text-ink-soft",
      },
    },
    defaultVariants: { final: false },
  }),
  chainIndex: cva(
    "flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-elevated font-mono-code text-xs font-bold"
  ),
  /** Sentence builder tiles. */
  tile: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-xl border-[1.5px] px-3 py-1.5 text-sm font-semibold transition-all",
    {
      variants: {
        kind: {
          name: "border-secondary text-ink surface-tint-secondary/10 hover:surface-tint-secondary/20",
          predicate: "border-gold text-ink surface-tint-gold/14 hover:surface-tint-gold/24",
        },
        disabled: { true: "cursor-not-allowed opacity-45", false: "" },
      },
      defaultVariants: { kind: "name", disabled: false },
    }
  ),
  tileTag: cva("rounded-full px-1.5 py-0.5 text-xs font-bold uppercase tracking-wider", {
    variants: { kind: { name: "bg-secondary text-on-accent", predicate: "bg-gold text-slate-950" } },
    defaultVariants: { kind: "name" },
  }),
  row: cva("flex min-h-14 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3", {
    variants: {
      status: {
        empty: "border-line",
        names: "border-line-strong",
        sentence: "border-secondary surface-tint-secondary/10",
        broken: "border-primary surface-tint-primary/10",
      },
    },
    defaultVariants: { status: "empty" },
  }),
  status: cva("rounded-2xl border p-4 text-sm leading-relaxed", {
    variants: {
      status: {
        empty: "border-line bg-canvas text-ink-soft",
        names: "border-line-strong bg-elevated text-ink-soft",
        sentence: "border-secondary font-semibold text-ink surface-tint-secondary/14",
        broken: "border-primary text-ink surface-tint-primary/12",
      },
    },
    defaultVariants: { status: "empty" },
  }),
};

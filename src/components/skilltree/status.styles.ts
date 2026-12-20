import { cva } from "class-variance-authority";

/** One look per chapter status, shared by the list rows, the legend and the inspector chip (the canvas has its medals). */
const STATUS_TONE = {
  "belum-terbit": "border-dashed border-line bg-canvas text-ink-muted",
  "belum-siap": "border-line bg-surface text-ink-soft",
  siap: "border-secondary bg-surface text-ink",
  "jalan-pintas": "border-gold bg-gold/12 text-ink",
  dijejak: "border-secondary bg-secondary/12 text-ink",
  dipahami: "border-primary bg-primary/12 text-ink",
  dikuasai: "border-gold bg-gold/28 text-ink",
} as const;

export const statusChip = cva(
  "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider",
  {
    variants: { status: STATUS_TONE },
    defaultVariants: { status: "belum-siap" },
  }
);

export const statusDot = cva("inline-block h-2.5 w-2.5 shrink-0 rounded-full border-2", {
  variants: { status: STATUS_TONE },
  defaultVariants: { status: "belum-siap" },
});

/** The status colours on a plain card (list rows). */
export const statusCard = cva("border-2", {
  variants: { status: STATUS_TONE },
  defaultVariants: { status: "belum-siap" },
});

/** Three pips: dijejak, dipahami, dikuasai. */
export const masteryPip = cva("h-1.5 w-1.5 rounded-full", {
  variants: { filled: { true: "bg-primary", false: "bg-ink-muted/30" } },
  defaultVariants: { filled: false },
});

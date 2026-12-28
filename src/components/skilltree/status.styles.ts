import { cva } from "class-variance-authority";
import { fillTone, pill } from "@/components/ui/recipes";

/** One look per chapter status, shared by the list rows, the legend and the inspector chip (the canvas has its medals). */
const STATUS_TONE = {
  "belum-terbit": fillTone({ tone: "faint" }),
  "belum-siap": fillTone({ tone: "quiet" }),
  siap: "border-secondary bg-surface text-ink",
  "jalan-pintas": "border-gold bg-gold/12 text-ink",
  dijejak: "border-secondary bg-secondary/12 text-ink",
  dipahami: "border-primary bg-primary/12 text-ink",
  dikuasai: "border-gold bg-gold/28 text-ink",
} as const;

export const statusChip = cva(pill({ tone: "none", size: "xs", weight: "bold", caps: true, className: "border" }), {
  variants: { status: STATUS_TONE },
  defaultVariants: { status: "belum-siap" },
});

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

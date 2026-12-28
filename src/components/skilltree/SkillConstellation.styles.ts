import { cva } from "class-variance-authority";
import { fillTone, flexBox, pill } from "@/components/ui/recipes";

/** One look per skill standing, matching the chapter statuses: gold for owned, teal for the next step. */
const STANDING_TONE = {
  "belum-terbit": fillTone({ tone: "faint" }),
  "belum-siap": "border-line bg-surface text-ink-muted",
  siap: "border-secondary bg-surface text-secondary shadow-[0_0_10px_color-mix(in_oklab,var(--accent-secondary)_45%,transparent)]",
  "jalan-pintas": "border-gold bg-gold/12 text-gold",
  dibangun: "border-secondary bg-secondary/18 text-secondary",
  dimiliki: "border-gold bg-gold text-canvas shadow-[0_0_12px_color-mix(in_oklab,var(--accent-gold)_55%,transparent)]",
} as const;

export const skillConstellation = {
  root: cva("space-y-3"),
  field: cva("relative mx-auto w-full max-w-xl"),
  edges: cva("absolute inset-0 h-full w-full overflow-visible text-ink-muted"),
  node: cva(
    "absolute flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary",
    {
      variants: {
        kind: { kecil: "h-5 w-5", utama: "h-7 w-7", puncak: "h-9 w-9 rotate-45 rounded-md" },
        standing: STANDING_TONE,
        selected: { true: "ring-2 ring-ink ring-offset-2 ring-offset-surface", false: "" },
      },
      defaultVariants: { kind: "kecil", standing: "belum-siap", selected: false },
    }
  ),
  nodeIcon: cva("h-3.5 w-3.5", {
    variants: { kind: { kecil: "hidden", utama: "", puncak: "-rotate-45 h-4.5 w-4.5" } },
    defaultVariants: { kind: "kecil" },
  }),
  gates: cva(flexBox({ wrap: true, align: "none", gap: "1.5" })),
  gate: cva("inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold", {
    variants: { standing: STANDING_TONE },
    defaultVariants: { standing: "belum-siap" },
  }),
  standingChip: cva(pill({ tone: "none", size: "xs", weight: "bold", caps: true, className: "border" }), {
    variants: { standing: STANDING_TONE },
    defaultVariants: { standing: "belum-siap" },
  }),
  summary: cva("text-sm text-ink-soft"),
  count: cva("text-[11px] font-bold uppercase tracking-wider text-gold"),
  className: cva("font-display text-lg font-bold leading-tight text-gold"),
};

import { cva } from "class-variance-authority";
import { eyebrow, flexBox } from "@/components/ui/recipes";

export const socratic = {
  headerRow: cva(flexBox({ wrap: true, align: "start", justify: "between", gap: "4" })),
  reset: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line-strong px-3.5 py-1.5 text-xs font-semibold hover:bg-black/5 dark:hover:bg-white/5"
  ),
  bubble: cva("w-full rounded-3xl border-[1.5px] p-5 sm:p-6", {
    variants: {
      speaker: {
        Sokrates: "border-line bg-surface",
        Murid: "border-primary bg-elevated",
      },
    },
  }),
  avatar: cva("flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold", {
    variants: { speaker: { Sokrates: "bg-gold text-slate-950", Murid: "bg-primary text-on-accent" } },
  }),
  speakerLabel: cva("text-xs font-bold uppercase tracking-wider", {
    variants: { speaker: { Sokrates: "text-gold", Murid: "text-primary" } },
  }),
  insight: cva("mt-3 border-t border-line pt-2.5 text-xs text-secondary"),
  prompt: cva(eyebrow({ layout: "text", tone: "muted", size: "kicker" })),
  choice: cva(
    "w-full cursor-pointer rounded-2xl border border-line-strong bg-surface p-4 text-left text-sm font-medium transition-all hover:-translate-y-0.5"
  ),
  continue: cva("cursor-pointer rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-on-accent"),
  doneHeading: cva("text-xs font-bold uppercase tracking-widest text-secondary"),
};

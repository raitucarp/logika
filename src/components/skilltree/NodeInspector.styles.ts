import { cva } from "class-variance-authority";

export const nodeInspector = {
  /** `.paper-card` is unlayered CSS, so the border override needs `!`. */
  root: cva(
    "paper-card absolute bottom-4 right-4 z-30 w-[290px] rounded-2xl p-4 shadow-xl sm:w-[340px]",
    {
      variants: { completed: { true: "", false: "border-line-strong!" } },
      defaultVariants: { completed: false },
    }
  ),
  header: cva("flex items-center justify-between gap-2 border-b border-line pb-2"),
  tier: cva("text-[10px] font-bold uppercase tracking-[0.16em]", {
    variants: { unlocked: { true: "", false: "text-ink-muted" } },
    defaultVariants: { unlocked: false },
  }),
  status: cva("inline-flex items-center gap-1 text-[11px]", {
    variants: {
      tone: {
        completed: "font-bold text-secondary",
        locked: "text-ink-muted",
        xp: "font-bold text-gold",
      },
    },
    defaultVariants: { tone: "locked" },
  }),
  close: cva("cursor-pointer rounded-full p-1 hover:bg-black/5 dark:hover:bg-white/10"),
  title: cva("mt-2 font-display text-lg font-bold leading-snug"),
  subtitle: cva("mt-0.5 text-[11px] font-medium text-secondary"),
  enter: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-1.5 text-xs font-semibold text-white transition-transform hover:scale-[1.03]"
  ),
};

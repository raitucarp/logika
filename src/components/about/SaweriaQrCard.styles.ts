import { cva } from "class-variance-authority";

export const saweriaQr = {
  root: cva(
    "paper-card flex flex-col items-center justify-between gap-4 rounded-3xl p-6 text-center sm:p-7 lg:col-span-5"
  ),
  badge: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-gold/18 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold"
  ),
  qrFrame: cva("overflow-hidden rounded-2xl border border-line-strong bg-[#fdfaf3] p-2 shadow-inner"),
  hideButton: cva("cursor-pointer text-[11px] font-medium text-ink-muted underline underline-offset-2"),
  fallback: cva(
    "flex min-h-[280px] w-full max-w-[290px] flex-col items-center justify-center gap-3 rounded-2xl border border-line-strong bg-elevated p-6 text-center"
  ),
  actions: cva("mt-1 flex w-full flex-col items-center gap-2"),
  action: cva(
    "inline-flex w-full items-center justify-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold",
    {
      variants: {
        tone: {
          primary: "bg-primary text-white transition-transform hover:scale-[1.03]",
          outline:
            "cursor-pointer border border-line-strong bg-surface transition-colors hover:bg-black/5 dark:hover:bg-white/5",
        },
      },
      defaultVariants: { tone: "primary" },
    }
  ),
  directLink: cva("inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"),
};

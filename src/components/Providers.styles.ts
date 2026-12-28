import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

export const xpToast = {
  /** `.paper-card` is unlayered CSS, so the gold border needs `!` to win. */
  root: cva("paper-card fixed bottom-5 right-5 z-50 max-w-sm rounded-2xl border-gold! px-5 py-4"),
  row: cva(flexBox({ align: "start", gap: "3" })),
  kicker: cva("text-xs font-semibold uppercase tracking-wider text-gold"),
  title: cva("mt-0.5 text-sm font-medium"),
  badge: cva("mt-1 text-xs text-secondary"),
};

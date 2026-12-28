import { cva } from "class-variance-authority";
import { heading } from "@/components/ui/recipes";

export const consentCard = {
  /** Beside the page, never over it: no backdrop, no focus trap, and drawers and toasts (z-50) lie above it. */
  root: cva(
    "paper-card fixed inset-x-3 bottom-3 z-40 rounded-2xl p-4 transition duration-500 starting:translate-y-3 starting:opacity-0 motion-reduce:transition-none sm:inset-x-auto sm:bottom-5 sm:left-5 sm:max-w-xs"
  ),
  actions: cva("mt-3 flex items-center gap-2"),
  detailsLink: cva("ml-auto text-xs text-ink-soft underline underline-offset-4 hover:text-primary"),
};

export const consentChoice = {
  heading: cva(heading({ level: "2xl" })),
  actions: cva("mt-4 flex flex-wrap gap-2"),
};

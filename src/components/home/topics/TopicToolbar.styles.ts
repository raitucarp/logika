import { cva } from "class-variance-authority";
import { fillTone } from "@/components/ui/recipes";

export const topicToolbar = {
  root: cva("mb-6 flex flex-wrap items-center gap-3"),
  /** The whole box shows focus: a solid accent border, since a half-strength one was only 2.2:1 on the paper. */
  search: cva(
    "flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-surface px-4 shadow-sm transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40 sm:max-w-md"
  ),
  input: cva(
    "min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
  ),
  clear: cva(
    "rounded-full p-1 text-ink-muted transition-colors hover:bg-black/5 hover:text-ink-primary dark:hover:bg-white/10"
  ),
  count: cva("text-sm text-ink-muted"),
  // Width modes only matter where there is width to spare.
  layouts: cva(
    "ml-auto hidden items-center gap-0.5 rounded-full border border-line bg-surface p-1 shadow-sm lg:inline-flex"
  ),
  layout: cva("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors", {
    variants: {
      on: {
        true: fillTone({ tone: "secondary" }),
        false: "text-ink-secondary hover:bg-black/5 dark:hover:bg-white/5",
      },
    },
  }),
};

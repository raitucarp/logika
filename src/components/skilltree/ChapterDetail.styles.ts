import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

export const chapterDetail = {
  root: cva("space-y-4"),
  realm: cva("text-[11px] font-bold uppercase tracking-wider text-ink-muted"),
  title: cva("font-display text-xl font-bold leading-tight"),
  original: cva("text-xs italic text-ink-muted"),
  hint: cva("text-sm text-ink-soft"),
  sectionHeading: cva("mb-1.5 text-[11px] font-bold uppercase tracking-wider text-ink-muted"),
  clause: cva("flex items-start gap-2 text-sm"),
  clauseMeta: cva("text-[11px] text-ink-muted"),
  strength: cva("rounded px-1.5 py-px text-[10px] font-bold uppercase tracking-wide", {
    variants: { strength: { wajib: "bg-primary/13 text-primary", saran: "bg-elevated text-ink-soft" } },
    defaultVariants: { strength: "wajib" },
  }),
  link: cva("font-semibold text-secondary underline-offset-2 hover:underline"),
  chips: cva(flexBox({ wrap: true, align: "none", gap: "1.5" })),
  chip: cva(
    "rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-soft hover:border-secondary"
  ),
  topics: cva("space-y-1"),
  topic: cva("flex items-center justify-between gap-2 rounded-lg px-2 py-1 text-sm", {
    variants: { published: { true: "hover:bg-elevated", false: "text-ink-muted" } },
    defaultVariants: { published: false },
  }),
  topicMeta: cva("shrink-0 text-[11px] font-semibold text-ink-muted"),
};

import { cva } from "class-variance-authority";
import { realmAtlas } from "./RealmAtlas.styles";
import { heading } from "@/components/ui/recipes";

export const realmQuest = {
  root: cva(
    "paper-card paper-card-interactive group flex flex-col overflow-hidden rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
  ),
  media: realmAtlas.media,
  image: cva("art-adaptive h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"),
  tag: cva("absolute bottom-2.5 left-3 max-w-[calc(100%-1.5rem)] truncate px-2.5 text-[12px]"),
  body: cva("flex flex-1 flex-col gap-1.5 p-4"),
  title: cva(heading({ level: "sub", className: "group-hover:text-primary" })),
  summary: cva("mb-2 line-clamp-2 text-xs leading-relaxed text-ink-soft"),
  track: cva("mt-auto block h-1 w-full overflow-hidden rounded-full bg-line"),
  fill: cva("block h-full rounded-full bg-linear-to-r from-gold to-primary"),
  meta: cva("flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-ink-muted"),
  check: cva("h-4 w-4", {
    variants: { complete: { true: "text-primary", false: "text-secondary" } },
    defaultVariants: { complete: false },
  }),
};

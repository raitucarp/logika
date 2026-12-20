import { cva } from "class-variance-authority";

export const sectionTableOfContents = {
  crumbs: cva("flex flex-wrap items-center gap-1.5 text-xs text-ink-muted"),
  hero: cva("grid grid-cols-1 items-center gap-8 lg:grid-cols-12"),
};

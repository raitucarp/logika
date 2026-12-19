import { cva } from "class-variance-authority";

export const skillTreeView = {
  backup: cva("flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"),
  importLabel: cva(
    "inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-accent hover:opacity-90"
  ),
};

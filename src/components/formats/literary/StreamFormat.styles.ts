import { cva } from "class-variance-authority";

export const stream = {
  header: cva("mb-8 space-y-5 border-b border-line pb-6"),
  subtitle: cva("mt-2 font-literary text-base italic text-ink-muted"),
  paragraphs: cva("space-y-8 font-literary text-lg leading-[2.0] sm:text-xl"),
  numeral: cva(
    "flex h-8 w-8 items-center justify-center rounded-full bg-secondary/16 font-display text-xs font-bold text-secondary"
  ),
};

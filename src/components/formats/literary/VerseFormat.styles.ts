import { cva } from "class-variance-authority";

export const verse = {
  header: cva("border-b border-line pb-8 text-center"),
  kicker: cva("text-xs font-semibold uppercase tracking-[0.22em] text-gold"),
  invocation: cva("mt-6 font-literary text-lg italic text-primary"),
  toggle: cva(
    "mt-5 cursor-pointer rounded-full border border-line-strong bg-surface px-4 py-1.5 text-xs font-semibold transition-colors hover:bg-black/5 dark:hover:bg-white/5"
  ),
  number: cva(
    "mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/45 bg-gold/18 font-display text-xs font-bold text-gold"
  ),
  footer: cva("mt-10 border-t border-line pt-6 text-center font-literary text-base italic text-ink-soft"),
};

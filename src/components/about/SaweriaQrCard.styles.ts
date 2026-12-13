import { cva } from "class-variance-authority";

export const saweriaQr = {
  root: cva(
    "paper-card flex flex-col items-center justify-between gap-5 rounded-3xl p-6 text-center sm:p-7 lg:col-span-5"
  ),
  badge: cva(
    "inline-flex items-center gap-1.5 rounded-full bg-gold/18 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gold"
  ),
  directLink: cva("inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"),
};

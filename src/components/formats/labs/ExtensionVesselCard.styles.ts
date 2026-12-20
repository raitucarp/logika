import { cva } from "class-variance-authority";

export const extensionVessel = {
  root: cva("space-y-4 rounded-3xl border-[1.5px] bg-canvas p-5", {
    variants: { isEqual: { true: "border-secondary", false: "border-line-strong" } },
    defaultVariants: { isEqual: false },
  }),
  action: cva(
    "inline-flex cursor-pointer items-center gap-1 rounded-full border border-line-strong bg-surface px-2.5 py-1 text-xs font-semibold",
    {
      variants: { danger: { true: "text-rose-600", false: "" } },
      defaultVariants: { danger: false },
    }
  ),
  dropZone: cva(
    "flex min-h-[92px] flex-wrap items-center gap-2 rounded-2xl border border-dashed border-line-strong bg-surface p-3.5"
  ),
  /** Note chip; its background is the item's data colour (inline style). */
  note: cva("inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold text-white shadow-xs", {
    variants: { duplicate: { true: "outline-2 outline-dashed outline-white/75", false: "" } },
    defaultVariants: { duplicate: false },
  }),
};

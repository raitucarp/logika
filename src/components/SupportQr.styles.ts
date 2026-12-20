import { cva } from "class-variance-authority";

export const supportQr = {
  // The code is dark ink on a transparent ground, so it always sits on white to stay scannable in dark mode.
  frame: cva(
    "block shrink-0 rounded-2xl border border-line-strong bg-white shadow-sm transition-transform hover:scale-[1.02]",
    {
      variants: {
        size: { sm: "w-28 p-1.5 sm:w-32", lg: "w-full max-w-[260px] p-3" },
      },
      defaultVariants: { size: "sm" },
    }
  ),
  image: cva("block h-auto w-full rounded-lg"),
};

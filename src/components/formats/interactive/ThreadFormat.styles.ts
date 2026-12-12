import { cva } from "class-variance-authority";

export const thread = {
  avatar: cva("shrink-0 rounded-full border-[1.5px] border-line-strong object-cover", {
    variants: { size: { md: "h-9 w-9", lg: "h-12 w-12" } },
    defaultVariants: { size: "md" },
  }),
  author: cva("flex items-center gap-3.5 border-b border-line pb-5"),
  post: cva("border-b border-line py-5 last:border-b-0"),
  row: cva("flex items-stretch gap-3.5", {
    variants: { reply: { true: "pt-2", false: "" } },
    defaultVariants: { reply: false },
  }),
  connector: cva("mt-1.5 w-0.5 flex-1 bg-line-strong", {
    variants: { size: { post: "min-h-[20px]", reply: "min-h-[16px]" } },
    defaultVariants: { size: "post" },
  }),
  formula: cva("mt-2.5 rounded-xl bg-elevated px-4 py-1.5 text-sm"),
  actions: cva("mt-2.5 flex items-center gap-6 text-xs text-ink-muted"),
  like: cva("inline-flex cursor-pointer items-center gap-1.5 hover:opacity-80", {
    variants: { liked: { true: "text-primary", false: "" } },
    defaultVariants: { liked: false },
  }),
};

import { cva } from "class-variance-authority";

const hoverRow = "hover:bg-black/5 dark:hover:bg-white/5";

export const mobileNavigation = {
  backdrop: cva("fixed inset-0 z-50 bg-black/45 backdrop-blur-xs lg:hidden"),
  panel: cva(
    "fixed bottom-0 left-0 top-0 z-50 w-72 overflow-y-auto border-r border-line bg-surface p-6 shadow-2xl lg:hidden"
  ),
  header: cva("flex items-center justify-between border-b border-line pb-4"),
  close: cva(`cursor-pointer rounded-full p-2 ${hoverRow}`),
  primaryLink: cva("paper-inset flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold"),
  topics: cva("mt-6 space-y-2 border-t border-line pt-5"),
  topicsHeading: cva("px-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"),
  topicLink: cva(`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium ${hoverRow}`),
};

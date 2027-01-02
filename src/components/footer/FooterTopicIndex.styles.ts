import { cva } from "class-variance-authority";

export const footerTopicIndex = {
  heading: cva("mb-5 text-xs font-semibold uppercase tracking-wider text-ink-muted"),
  parts: cva("divide-y divide-line/60 border-b border-line/60"),
  // Each part is a faint band across the whole footer, a gradient through the colours of its own cover (`stage-wash`
  // in globals.css), with the illustration behind it muted almost to nothing: a hint of place, never competing with
  // the list (multiply drops the art's paper; in the dark, screen lifts its ink).
  part: cva("stage-wash relative isolate overflow-hidden py-8 first:pt-10"),
  backdrop: cva(
    "pointer-events-none absolute inset-0 -z-10 size-full object-cover object-[center_75%] opacity-[0.06] mix-blend-multiply grayscale-[0.75] sepia-[0.3] [mask-image:linear-gradient(to_left,#000_15%,rgb(0_0_0/0.3))] dark:opacity-[0.05] dark:mix-blend-screen dark:invert dark:grayscale"
  ),
  partTitle: cva(
    "inline-flex items-center gap-2 font-display text-lg font-bold text-ink hover:text-primary hover:underline"
  ),
  grid: cva("mt-4 grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3"),
  chapterNo: cva("text-[11px] font-semibold uppercase tracking-wider text-secondary"),
  chapterTitle: cva("mt-0.5 font-display text-base font-bold text-ink"),
  list: cva("mt-3 space-y-2"),
  // The numbered topic items, their numbers and links are styled by `.footer-topic-list` in globals.css rather than
  // by classes on each of them: the footer repeats them for every open topic on every page.
  topicList: cva("footer-topic-list mt-3 space-y-2"),
  soonItem: cva("text-ink-muted"),
};

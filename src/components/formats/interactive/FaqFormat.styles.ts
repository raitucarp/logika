import { cva } from "class-variance-authority";
import { flexBox } from "@/components/ui/recipes";

export const faq = {
  layout: cva("grid grid-cols-1 items-start gap-8 lg:grid-cols-12"),
  aside: cva("space-y-5 lg:sticky lg:top-24 lg:col-span-4"),
  searchIcon: cva("absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"),
  counter: cva("border-t border-line pt-3 text-xs text-ink-muted"),
  question: cva(flexBox({ align: "start", gap: "3" })),
  number: cva("mt-0.5 shrink-0"),
  category: cva("mb-0.5 block text-[10px] font-bold uppercase tracking-wider", {
    variants: {
      category: {
        Dasar: "text-secondary",
        Analogi: "text-gold",
        "Notasi & Rumus": "text-[#4f46e5] dark:text-[#818cf8]",
        "Jebakan Umum": "text-primary",
        Lanjutan: "text-[#7e22ce] dark:text-[#c084fc]",
      },
    },
  }),
  formula: cva("mt-3 rounded-xl bg-canvas px-4 py-1.5"),
};

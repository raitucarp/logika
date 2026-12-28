import { cva } from "class-variance-authority";
import { documentPage } from "@/components/document/document.styles";
import { richMath } from "@/components/RichMathText.styles";
import { text } from "@/components/ui/recipes";

/** Reading copy written in Markdown looks like every other reading page of the site. */
export const markdownText = {
  flow: cva("space-y-3"),
  paragraph: cva(text({ className: "sm:text-base" })),
  list: cva(documentPage.list({ className: text({ className: "sm:text-base" }) })),
  strong: cva("font-semibold text-ink"),
  code: cva(richMath.code({ kind: "literal" })),
  link: cva(documentPage.link()),
};

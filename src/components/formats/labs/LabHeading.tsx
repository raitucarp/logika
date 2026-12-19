import React from "react";
import type { VariantProps } from "class-variance-authority";
import { RichMathText } from "@/components/RichMathText";
import { text } from "@/components/ui/recipes";
import { lab } from "./lab.styles";

const HINT_CLASS_NAME = text({ leading: "none", className: "mt-1" });

interface LabHeadingProps extends Pick<VariantProps<typeof lab.eyebrow>, "tone"> {
  readonly eyebrow: string;
  readonly title: string;
  readonly hint: string;
}

/** How every lab card opens: its number, its title and what to try. */
export function LabHeading({ tone, eyebrow, title, hint }: LabHeadingProps) {
  return (
    <div>
      <span className={lab.eyebrow({ tone })}>{eyebrow}</span>
      <h2 className={lab.title()}><RichMathText text={title} /></h2>
      <p className={HINT_CLASS_NAME}><RichMathText text={hint} /></p>
    </div>
  );
}

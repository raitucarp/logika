"use client";

import React from "react";
import { clamp } from "lodash-es";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { joinClassNames } from "@/lib/class-names";
import { button, type ButtonVariants } from "./recipes";

/** @deprecated Use `button` from `@/components/ui/recipes`. Kept as alias. */
export const almanacButtonVariants = button;

export interface AlmanacButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariants {
  readonly asChild?: boolean;
}

export function AlmanacButton({ className, variant, size, asChild = false, ...buttonProps }: AlmanacButtonProps) {
  const ButtonElement = asChild ? Slot : "button";
  const recipeClassName = button({ variant, size });
  const buttonClassName = joinClassNames(recipeClassName, className);
  return <ButtonElement className={buttonClassName} {...buttonProps} />;
}

const progressTrack = cva("relative w-full overflow-hidden rounded-full bg-elevated", {
  variants: { size: { sm: "h-1.5", md: "h-2.5" } },
  defaultVariants: { size: "md" },
});

const progressBar = cva("h-full w-full flex-1 rounded-full transition-transform duration-500 ease-out", {
  variants: {
    tone: { primary: "bg-primary", secondary: "bg-secondary", gold: "bg-gold" },
  },
  defaultVariants: { tone: "primary" },
});

const MIN_PERCENT = 0;
const MAX_PERCENT = 100;

export interface AlmanacProgressProps
  extends VariantProps<typeof progressTrack>,
    VariantProps<typeof progressBar> {
  readonly value?: number;
  readonly className?: string;
}

export function AlmanacProgress({ value = MIN_PERCENT, className, size, tone }: AlmanacProgressProps) {
  const clampedPercent = clamp(value, MIN_PERCENT, MAX_PERCENT);
  const trackClassName = joinClassNames(progressTrack({ size }), className);
  const barClassName = progressBar({ tone });
  const barStyle = { transform: `translateX(-${MAX_PERCENT - clampedPercent}%)` };
  return (
    <ProgressPrimitive.Root className={trackClassName} value={clampedPercent}>
      <ProgressPrimitive.Indicator className={barClassName} style={barStyle} />
    </ProgressPrimitive.Root>
  );
}

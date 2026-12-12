"use client";

import React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { button, type ButtonVariants } from "./recipes";

/** @deprecated Use `button` from `@/components/ui/recipes`. Kept as alias. */
export const almanacButtonVariants = button;

export interface AlmanacButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    ButtonVariants {
  asChild?: boolean;
}

export function AlmanacButton({ className, variant, size, asChild = false, ...props }: AlmanacButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(button({ variant, size }), className)} {...props} />;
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

export interface AlmanacProgressProps
  extends VariantProps<typeof progressTrack>,
    VariantProps<typeof progressBar> {
  value?: number;
  className?: string;
}

export function AlmanacProgress({ value = 0, className, size, tone }: AlmanacProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <ProgressPrimitive.Root className={cn(progressTrack({ size }), className)} value={clamped}>
      <ProgressPrimitive.Indicator
        className={progressBar({ tone })}
        style={{ transform: `translateX(-${100 - clamped}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

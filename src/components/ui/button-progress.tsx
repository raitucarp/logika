"use client";

import React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const almanacButtonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-45 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "text-white shadow-sm hover:scale-[1.02] active:scale-[0.99]",
        outline: "border hover:bg-black/5 dark:hover:bg-white/5",
        ghost: "hover:bg-black/5 dark:hover:bg-white/5",
        subtle: "border border-transparent hover:opacity-90",
      },
      size: {
        sm: "h-8 px-3.5 text-xs",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-base",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface AlmanacButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof almanacButtonVariants> {
  asChild?: boolean;
}

export function AlmanacButton({
  className,
  variant = "primary",
  size = "md",
  asChild = false,
  style,
  ...props
}: AlmanacButtonProps) {
  const Comp = asChild ? Slot : "button";
  const tokenStyle: React.CSSProperties =
    variant === "primary"
      ? { backgroundColor: "var(--accent-primary)", ...style }
      : variant === "outline"
      ? { borderColor: "var(--border-strong)", backgroundColor: "var(--bg-surface)", ...style }
      : variant === "subtle"
      ? { backgroundColor: "var(--bg-elevated)", ...style }
      : { ...style };

  return (
    <Comp
      className={cn(almanacButtonVariants({ variant, size }), className)}
      style={tokenStyle}
      {...props}
    />
  );
}

export function AlmanacProgress({
  value = 0,
  className,
  barColor = "var(--accent-primary)",
}: {
  value?: number;
  className?: string;
  barColor?: string;
}) {
  return (
    <ProgressPrimitive.Root
      className={cn("relative h-2.5 w-full overflow-hidden rounded-full", className)}
      style={{ backgroundColor: "var(--bg-elevated)" }}
      value={value}
    >
      <ProgressPrimitive.Indicator
        className="h-full w-full flex-1 transition-transform duration-500 ease-out rounded-full"
        style={{
          transform: `translateX(-${100 - Math.min(100, Math.max(0, value))}%)`,
          backgroundColor: barColor,
        }}
      />
    </ProgressPrimitive.Root>
  );
}

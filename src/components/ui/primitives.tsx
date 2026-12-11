"use client";

import React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* =========================================================
   Almanac Button (CVA + Radix Slot)
   ========================================================= */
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
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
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
      ? {
          borderColor: "var(--border-strong)",
          backgroundColor: "var(--bg-surface)",
          ...style,
        }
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

/* =========================================================
   Almanac Progress (Radix Progress)
   ========================================================= */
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

/* =========================================================
   Almanac Accordion (Radix Accordion — for FAQ & Notes)
   ========================================================= */
export const AlmanacAccordion = AccordionPrimitive.Root;

export function AlmanacAccordionItem({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn("rounded-2xl overflow-hidden transition-colors", className)}
      style={{
        backgroundColor: "var(--bg-surface)",
        border: "1px solid var(--border-hairline)",
      }}
      {...props}
    />
  );
}

export function AlmanacAccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "flex flex-1 items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold transition-all hover:opacity-85 [&[data-state=open]>svg]:rotate-180 cursor-pointer",
          className
        )}
        {...props}
      >
        <span>{children}</span>
        <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 opacity-70" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AlmanacAccordionContent({
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="overflow-hidden text-sm"
      {...props}
    >
      <div
        className={cn("px-5 pb-5 pt-1 leading-relaxed", className)}
        style={{ color: "var(--ink-secondary)" }}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}

/* =========================================================
   Almanac Tabs (Radix Tabs)
   ========================================================= */
export const AlmanacTabs = TabsPrimitive.Root;

export function AlmanacTabsList({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn(
        "inline-flex flex-wrap items-center gap-1.5 rounded-2xl p-1.5",
        className
      )}
      style={{
        backgroundColor: "var(--bg-elevated)",
        border: "1px solid var(--border-hairline)",
      }}
      {...props}
    />
  );
}

export function AlmanacTabsTrigger({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "inline-flex items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer data-[state=active]:shadow-xs data-[state=active]:bg-[var(--bg-surface)] data-[state=active]:text-[var(--ink-primary)] text-[var(--ink-muted)]",
        className
      )}
      {...props}
    />
  );
}

export const AlmanacTabsContent = TabsPrimitive.Content;

/* =========================================================
   Almanac Dropdown Menu (Radix Dropdown)
   ========================================================= */
export const AlmanacDropdown = DropdownMenuPrimitive.Root;
export const AlmanacDropdownTrigger = DropdownMenuPrimitive.Trigger;

export function AlmanacDropdownContent({
  className,
  sideOffset = 8,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          "z-50 min-w-[16rem] rounded-2xl p-2 paper-card",
          className
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

export function AlmanacDropdownItem({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>) {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        "relative flex cursor-pointer select-none items-center rounded-xl px-3 py-2 text-sm outline-none transition-colors focus:bg-black/5 dark:focus:bg-white/5 data-[disabled]:pointer-events-none data-[disabled]:opacity-45",
        className
      )}
      {...props}
    />
  );
}

/* =========================================================
   Almanac Sheet / Drawer (Radix Dialog)
   ========================================================= */
export const AlmanacSheet = DialogPrimitive.Root;
export const AlmanacSheetTrigger = DialogPrimitive.Trigger;

export function AlmanacSheetContent({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs" />
      <DialogPrimitive.Content
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm overflow-y-auto p-6 shadow-2xl focus:outline-none"
        style={{
          backgroundColor: "var(--bg-surface)",
          borderLeft: "1px solid var(--border-hairline)",
        }}
      >
        <div
          className="flex items-start justify-between pb-4 border-b"
          style={{ borderColor: "var(--border-hairline)" }}
        >
          <div>
            <DialogPrimitive.Title className="font-display text-xl font-bold">
              {title}
            </DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description
                className="text-xs mt-0.5"
                style={{ color: "var(--ink-muted)" }}
              >
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          <DialogPrimitive.Close className="rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer">
            <X className="h-5 w-5" />
          </DialogPrimitive.Close>
        </div>
        <div className="mt-6">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

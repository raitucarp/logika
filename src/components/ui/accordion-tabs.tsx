"use client";

import React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export const AlmanacAccordion = AccordionPrimitive.Root;

export function AlmanacAccordionItem({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn("rounded-2xl overflow-hidden transition-colors", className)}
      style={{ backgroundColor: "var(--bg-surface)", border: "1px solid var(--border-hairline)" }}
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
    <AccordionPrimitive.Content className="overflow-hidden text-sm" {...props}>
      <div className={cn("px-5 pb-5 pt-1 leading-relaxed", className)} style={{ color: "var(--ink-secondary)" }}>
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
}

export const AlmanacTabs = TabsPrimitive.Root;

export function AlmanacTabsList({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn("inline-flex flex-wrap items-center gap-1.5 rounded-2xl p-1.5", className)}
      style={{ backgroundColor: "var(--bg-elevated)", border: "1px solid var(--border-hairline)" }}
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

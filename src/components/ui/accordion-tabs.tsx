"use client";

import React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { ChevronDown } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const accordion = {
  item: cva("overflow-hidden rounded-2xl border border-line bg-surface transition-colors"),
  trigger: cva(
    "flex flex-1 cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-base font-semibold transition-all hover:opacity-85 [&[data-state=open]>svg]:rotate-180"
  ),
  chevron: cva("h-4 w-4 shrink-0 opacity-70 transition-transform duration-200"),
  body: cva("px-5 pb-5 pt-1 leading-relaxed text-ink-soft"),
};

const tabs = {
  list: cva("inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-line bg-elevated p-1.5"),
  trigger: cva(
    "inline-flex cursor-pointer items-center justify-center rounded-xl px-3.5 py-1.5 text-xs font-semibold text-ink-muted transition-all data-[state=active]:bg-surface data-[state=active]:text-ink data-[state=active]:shadow-xs"
  ),
};

export const AlmanacAccordion = AccordionPrimitive.Root;

export function AlmanacAccordionItem({
  className,
  ...props
}: React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn(accordion.item(), className)}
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
        className={cn(accordion.trigger(), className)}
        {...props}
      >
        <span>{children}</span>
        <ChevronDown className={accordion.chevron()} />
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
      <div className={cn(accordion.body(), className)}>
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
      className={cn(tabs.list(), className)}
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
      className={cn(tabs.trigger(), className)}
      {...props}
    />
  );
}

export const AlmanacTabsContent = TabsPrimitive.Content;

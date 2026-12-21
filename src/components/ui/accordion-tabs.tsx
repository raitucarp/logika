"use client";

import React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { PiCaretDownBold } from "react-icons/pi";
import { cva } from "class-variance-authority";
import { joinClassNames } from "@/lib/class-names";

const accordion = {
  header: cva("flex"),
  content: cva("overflow-hidden text-sm"),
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

type AccordionItemProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>;
type AccordionTriggerProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>;
type AccordionContentProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>;
type TabsListProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>;
type TabsTriggerProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>;

export function AlmanacAccordionItem({ className, ...itemProps }: AccordionItemProps) {
  const itemClassName = joinClassNames(accordion.item(), className);
  return <AccordionPrimitive.Item className={itemClassName} {...itemProps} />;
}

export function AlmanacAccordionTrigger({ className, children, ...triggerProps }: AccordionTriggerProps) {
  const triggerClassName = joinClassNames(accordion.trigger(), className);
  const chevronClassName = accordion.chevron();
  return (
    <AccordionPrimitive.Header className={accordion.header()}>
      <AccordionPrimitive.Trigger className={triggerClassName} {...triggerProps}>
        <span>{children}</span>
        <PiCaretDownBold className={chevronClassName} />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AlmanacAccordionContent({ className, children, ...contentProps }: AccordionContentProps) {
  const bodyClassName = joinClassNames(accordion.body(), className);
  return (
    <AccordionPrimitive.Content className={accordion.content()} {...contentProps}>
      <div className={bodyClassName}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

export const AlmanacTabs = TabsPrimitive.Root;

export function AlmanacTabsList({ className, ...listProps }: TabsListProps) {
  const listClassName = joinClassNames(tabs.list(), className);
  return <TabsPrimitive.List className={listClassName} {...listProps} />;
}

export function AlmanacTabsTrigger({ className, ...triggerProps }: TabsTriggerProps) {
  const triggerClassName = joinClassNames(tabs.trigger(), className);
  return <TabsPrimitive.Trigger className={triggerClassName} {...triggerProps} />;
}

export const AlmanacTabsContent = TabsPrimitive.Content;

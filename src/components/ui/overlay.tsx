"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { PiXBold } from "react-icons/pi";
import { isEmpty } from "lodash-es";
import { cva } from "class-variance-authority";
import { joinClassNames } from "@/lib/class-names";
import { ICON_SIZES } from "./attributes";
import navigationCopy from "@/data/copy/navigation.json";
import { heading, text } from "@/components/ui/recipes";

/** The highlighted item gets an accent wash and a solid inset ring: a 5% grey wash alone was 1.1:1 against the menu. */
const dropdownItem = cva(
  "relative flex cursor-pointer select-none items-center rounded-xl px-3 py-2 text-sm outline-none transition-colors focus:bg-primary/14 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary data-[disabled]:pointer-events-none data-[disabled]:opacity-45"
);
const sheet = {
  overlay: cva("fixed inset-0 z-50 bg-black/40 backdrop-blur-xs"),
  panel: cva(
    "fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto border-l border-line bg-surface p-6 shadow-2xl focus:outline-none"
  ),
  header: cva("flex items-start justify-between border-b border-line pb-4"),
  title: cva(heading({ level: "xl" })),
  description: cva(text({ tone: "muted", size: "sm", leading: "none", className: "mt-0.5" })),
  body: cva("mt-6"),
  close: cva("cursor-pointer rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/5"),
};

const DEFAULT_DROPDOWN_OFFSET = 8;

type DropdownContentProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>;
type DropdownItemProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>;

export const AlmanacDropdown = DropdownMenuPrimitive.Root;
export const AlmanacDropdownTrigger = DropdownMenuPrimitive.Trigger;

export function AlmanacDropdownContent({
  className,
  sideOffset = DEFAULT_DROPDOWN_OFFSET,
  ...contentProps
}: DropdownContentProps) {
  const contentClassName = joinClassNames("z-50 min-w-[16rem] rounded-2xl p-2 paper-card", className);
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content sideOffset={sideOffset} className={contentClassName} {...contentProps} />
    </DropdownMenuPrimitive.Portal>
  );
}

export function AlmanacDropdownItem({ className, ...itemProps }: DropdownItemProps) {
  const itemClassName = joinClassNames(dropdownItem(), className);
  return <DropdownMenuPrimitive.Item className={itemClassName} {...itemProps} />;
}

export const AlmanacSheet = DialogPrimitive.Root;
export const AlmanacSheetTrigger = DialogPrimitive.Trigger;

interface SheetContentProps {
  readonly title: string;
  readonly description?: string;
  readonly closeAriaLabel?: string;
  readonly children: React.ReactNode;
}

interface SheetDescriptionProps {
  readonly description?: string;
}

/** The sheet's subtitle, or nothing when the sheet has none. */
function SheetDescription({ description }: SheetDescriptionProps) {
  const hasDescription = !isEmpty(description);
  if (!hasDescription) return null;
  return <DialogPrimitive.Description className={sheet.description()}>{description}</DialogPrimitive.Description>;
}

type SheetHeaderProps = Omit<SheetContentProps, "children">;

/** The sheet's title and subtitle beside its close button. */
const SheetHeader = ({ title, description, closeAriaLabel }: SheetHeaderProps) => (
  <div className={sheet.header()}>
    <div>
      <DialogPrimitive.Title className={sheet.title()}>{title}</DialogPrimitive.Title>
      <SheetDescription description={description} />
    </div>
    <DialogPrimitive.Close aria-label={closeAriaLabel} className={sheet.close()}>
      <PiXBold className={ICON_SIZES.lg} />
    </DialogPrimitive.Close>
  </div>
);

export function AlmanacSheetContent({
  title,
  description,
  closeAriaLabel = navigationCopy.common.closeAria,
  children,
}: SheetContentProps) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={sheet.overlay()} />
      <DialogPrimitive.Content className={sheet.panel()}>
        <SheetHeader title={title} description={description} closeAriaLabel={closeAriaLabel} />
        <div className={sheet.body()}>{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

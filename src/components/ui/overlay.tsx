"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { X } from "lucide-react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";
import navCopy from "@/data/copy/navigation.json";

const dropdownItem = cva(
  "relative flex cursor-pointer select-none items-center rounded-xl px-3 py-2 text-sm outline-none transition-colors focus:bg-black/5 dark:focus:bg-white/5 data-[disabled]:pointer-events-none data-[disabled]:opacity-45"
);
const sheet = {
  overlay: cva("fixed inset-0 z-50 bg-black/40 backdrop-blur-xs"),
  panel: cva("fixed inset-y-0 right-0 z-50 w-full max-w-sm overflow-y-auto border-l border-line bg-surface p-6 shadow-2xl focus:outline-none"),
  header: cva("flex items-start justify-between border-b border-line pb-4"),
  close: cva("cursor-pointer rounded-full p-2 hover:bg-black/5 dark:hover:bg-white/5"),
};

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
        className={cn("z-50 min-w-[16rem] rounded-2xl p-2 paper-card", className)}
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
      className={cn(dropdownItem(), className)}
      {...props}
    />
  );
}

export const AlmanacSheet = DialogPrimitive.Root;
export const AlmanacSheetTrigger = DialogPrimitive.Trigger;

export function AlmanacSheetContent({
  title,
  description,
  closeAriaLabel = navCopy.common.closeAria,
  children,
}: {
  title: string;
  description?: string;
  closeAriaLabel?: string;
  children: React.ReactNode;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={sheet.overlay()} />
      <DialogPrimitive.Content className={sheet.panel()}>
        <div className={sheet.header()}>
          <div>
            <DialogPrimitive.Title className="font-display text-xl font-bold">{title}</DialogPrimitive.Title>
            {description && (
              <DialogPrimitive.Description className="mt-0.5 text-xs text-ink-muted">
                {description}
              </DialogPrimitive.Description>
            )}
          </div>
          <DialogPrimitive.Close
            aria-label={closeAriaLabel}
            className={sheet.close()}
          >
            <X className="h-5 w-5" />
          </DialogPrimitive.Close>
        </div>
        <div className="mt-6">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

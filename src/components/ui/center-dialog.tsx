"use client";

import React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cva } from "class-variance-authority";
import { dialogBackdrop, heading, text } from "@/components/ui/recipes";

const centerDialog = {
  panel: cva(
    "paper-card fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl p-6 focus:outline-none sm:p-7"
  ),
  title: cva(heading({ level: "xl" })),
  description: cva(text({ size: "sm", className: "mt-2" })),
  body: cva("mt-5"),
};

interface DialogBodyProps {
  readonly children: React.ReactNode;
}

/** The dialog's controls under its sentence. */
const DialogBody = ({ children }: DialogBodyProps) => <div className={centerDialog.body()}>{children}</div>;

interface CenterDialogProps {
  readonly isOpen: boolean;
  /** Called however the reader closes it: a button inside, Escape, or a press outside. */
  readonly onClose: VoidFunction;
  readonly title: string;
  readonly description: string;
  readonly children: React.ReactNode;
}

/** A dialog in the middle of the screen over the dimmed page, with its title, a sentence, and what follows. */
export function CenterDialog({ isOpen, onClose, title, description, children }: CenterDialogProps) {
  const closeWhenShut = (isStillOpen: boolean) => {
    if (!isStillOpen) onClose();
  };
  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={closeWhenShut}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={dialogBackdrop()} />
        <DialogPrimitive.Content className={centerDialog.panel()}>
          <DialogPrimitive.Title className={centerDialog.title()}>{title}</DialogPrimitive.Title>
          <DialogPrimitive.Description className={centerDialog.description()}>
            {description}
          </DialogPrimitive.Description>
          <DialogBody>{children}</DialogBody>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

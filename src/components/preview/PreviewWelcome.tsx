"use client";

import React from "react";
import { cva } from "class-variance-authority";
import { CenterDialog } from "@/components/ui/center-dialog";
import { PlainButton } from "@/components/ui/Blocks";
import { button, text } from "@/components/ui/recipes";
import previewCopy from "@/data/copy/preview.json";
import { usePreviewWelcome } from "./use-preview-welcome";

const { title, body, start, neverAgain } = previewCopy.welcome;
const CHECKBOX_TYPE = "checkbox";

const welcomeStyles = {
  actions: cva("flex flex-col-reverse items-stretch gap-4 sm:flex-row sm:items-center sm:justify-between"),
  neverAgain: cva(text({ size: "sm", className: "inline-flex min-h-11 cursor-pointer items-center gap-2" })),
  tick: cva("size-4 cursor-pointer accent-primary"),
  start: cva(button({ variant: "primary", size: "md" })),
};

interface NeverAgainTickProps {
  readonly isNeverAgain: boolean;
  readonly onToggle: VoidFunction;
}

/** "Jangan tampilkan lagi": once ticked, no part greets the reader with this dialog again. */
const NeverAgainTick = ({ isNeverAgain, onToggle }: NeverAgainTickProps) => (
  <label className={welcomeStyles.neverAgain()}>
    <input type={CHECKBOX_TYPE} checked={isNeverAgain} onChange={onToggle} className={welcomeStyles.tick()} />
    {neverAgain}
  </label>
);

interface WelcomeActionsProps extends NeverAgainTickProps {
  readonly onStart: VoidFunction;
}

/** The tick and the "Mulai membaca" button, side by side on wide screens. */
const WelcomeActions = ({ isNeverAgain, onToggle, onStart }: WelcomeActionsProps) => (
  <div className={welcomeStyles.actions()}>
    <NeverAgainTick isNeverAgain={isNeverAgain} onToggle={onToggle} />
    <PlainButton onPress={onStart} className={welcomeStyles.start()}>
      {start}
    </PlainButton>
  </div>
);

interface PreviewWelcomeProps {
  /** The part (Tahap) being read: the dialog shows once per part. */
  readonly partSlug: string;
}

/** Tells the reader, once per part, that its text is complete while pictures and games are still coming. */
export function PreviewWelcome({ partSlug }: PreviewWelcomeProps) {
  const { isOpen, isNeverAgain, toggleNeverAgain, close } = usePreviewWelcome(partSlug);
  return (
    <CenterDialog isOpen={isOpen} onClose={close} title={title} description={body}>
      <WelcomeActions isNeverAgain={isNeverAgain} onToggle={toggleNeverAgain} onStart={close} />
    </CenterDialog>
  );
}

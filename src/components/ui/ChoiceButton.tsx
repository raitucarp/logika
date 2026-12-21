import React, { type ReactNode } from "react";
import { BUTTON_TYPE } from "./attributes";

interface ChoiceButtonProps {
  readonly className?: string;
  readonly onChoose: () => void;
  readonly children: ReactNode;
}

/** A button that picks one option of a setting; it never submits a form. */
export const ChoiceButton = ({ className, onChoose, children }: ChoiceButtonProps) => (
  <button type={BUTTON_TYPE} onClick={onChoose} className={className}>
    {children}
  </button>
);

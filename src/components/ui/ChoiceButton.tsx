import React, { type ReactNode } from "react";
import { BUTTON_TYPE } from "./attributes";

interface ChoiceButtonProps {
  readonly className?: string;
  readonly onChoose: () => void;
  /** Whether this option is the chosen one; read out as "pressed", since colour alone does not say so. */
  readonly isPressed?: boolean;
  readonly children: ReactNode;
}

/** A button that picks one option of a setting; it never submits a form. */
export const ChoiceButton = ({ className, onChoose, isPressed, children }: ChoiceButtonProps) => (
  <button type={BUTTON_TYPE} onClick={onChoose} className={className} aria-pressed={isPressed}>
    {children}
  </button>
);

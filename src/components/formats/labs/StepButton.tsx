import React from "react";
import type { LucideIcon } from "lucide-react";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_BUTTONS, LAB_LOOKS } from "./lab-looks";

interface StepButtonProps extends Pick<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "disabled"> {
  readonly icon: LucideIcon;
  /** What the button does, for readers who cannot see the icon. */
  readonly label: string;
}

/** A round button that moves a value one step up or down. */
export function StepButton({ icon: Icon, label, ...native }: StepButtonProps) {
  return (
    <button type={BUTTON_TYPE} aria-label={label} className={LAB_BUTTONS.step} {...native}>
      <Icon className={LAB_LOOKS.stepIcon} />
    </button>
  );
}

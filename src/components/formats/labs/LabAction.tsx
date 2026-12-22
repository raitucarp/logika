import React from "react";
import type { IconType } from "react-icons";
import { BUTTON_TYPE } from "@/components/ui/attributes";
import { LAB_BUTTONS, LAB_LOOKS } from "./lab-looks";

type NativeProps = Pick<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "disabled" | "className" | "aria-pressed"
>;

interface LabActionProps extends NativeProps {
  readonly icon: IconType;
  readonly label: React.ReactNode;
}

/** A button of a lab that does one thing: its icon, then its name. */
export function LabAction({ icon: Icon, label, className = LAB_BUTTONS.outlined, ...native }: LabActionProps) {
  return (
    <button type={BUTTON_TYPE} className={className} {...native}>
      <Icon className={LAB_LOOKS.leadingIcon} />
      {label}
    </button>
  );
}

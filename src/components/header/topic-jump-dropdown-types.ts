import React from "react";
import { getAllSectionsForDropdown } from "@/data/catalog";

type DropdownItem = ReturnType<typeof getAllSectionsForDropdown>[number];

export interface StatusBadgeProps {
  readonly isLive: boolean;
  /** Published with its pictures still being painted. */
  readonly isPreview: boolean;
}

export interface TopicRowProps {
  readonly item: DropdownItem;
  readonly currentSectionId?: string;
  readonly close: () => void;
}

export interface DropdownTriggerProps {
  readonly isOpen: boolean;
  readonly activeTopicLabel: string;
  readonly onToggle: () => void;
}

export interface TopicMenuProps {
  readonly dropdownItems: readonly DropdownItem[];
  readonly currentSectionId?: string;
  readonly close: () => void;
}

export interface TopicJumpDropdownProps {
  readonly open: boolean;
  readonly setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  readonly currentSectionId?: string;
}

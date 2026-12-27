import React from "react";
import { BUTTON_TYPE, GROUP_ROLE } from "@/components/ui/attributes";
import pagesCopy from "@/data/copy/pages.json";
import { glossaryDeck as deckStyles } from "./GlossaryDeck.styles";

const { openAll, closeAll, deckControlsLabel } = pagesCopy.kamus;

interface DeckControlButtonProps {
  readonly label: string;
  readonly onPress: VoidFunction;
}

const DeckControlButton = ({ label, onPress }: DeckControlButtonProps) => (
  <button type={BUTTON_TYPE} onClick={onPress} className={deckStyles.control()}>
    {label}
  </button>
);

interface ControlGroupProps {
  readonly children: React.ReactNode;
}

const ControlGroup = ({ children }: ControlGroupProps) => (
  <div role={GROUP_ROLE} aria-label={deckControlsLabel} className={deckStyles.controls()}>
    {children}
  </div>
);

interface GlossaryDeckControlsProps {
  readonly onOpenAll: VoidFunction;
  readonly onCloseAll: VoidFunction;
}

/** Deals every shown deck at once, or gathers them all back. */
export function GlossaryDeckControls({ onOpenAll, onCloseAll }: GlossaryDeckControlsProps) {
  return (
    <ControlGroup>
      <DeckControlButton label={openAll} onPress={onOpenAll} />
      <DeckControlButton label={closeAll} onPress={onCloseAll} />
    </ControlGroup>
  );
}

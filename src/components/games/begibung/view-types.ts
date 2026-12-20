import type { ButtonId } from "./panel-plan";
import type { KeyId } from "./panel-plan-rows";
import type { Look } from "./panel";

export interface WhenOkInput {
  partner: number;
}

export interface WhenGandaInput {
  partners: number[];
}

export interface SetHotButtonInput {
  setHot: (isOn: boolean) => boolean;
  id: ButtonId;
}

export interface SetHotKeyInput {
  setHot: (isOn: boolean) => boolean;
  id: KeyId;
}

export interface SetHotCardInput {
  setHot: (isOn: boolean) => boolean;
}

export interface SynchronizeSlotInput {
  setRing: (color: string | null) => void;
  id: string;
  setMark: (text: string | null) => void;
}

export interface SynchronizeCardInput {
  setLook: (look: Look) => void;
}

export interface SetTextKeyInput {
  setText: (text: string) => void;
  id: KeyId;
}

export interface PoseSlotInput {
  pose: (isHot: boolean, deltaSeconds: number) => void;
  id: string;
}

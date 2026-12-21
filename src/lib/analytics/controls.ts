/** Names the thing a visitor pressed or changed. What they type is never read. */
import { includes, replace, toLower, trim } from "lodash-es";
import type { EventParams } from "./track";

const PRESSABLE =
  "button, a, summary, canvas, [role='button'], [role='tab'], [role='switch'], [role='radio'], [tabindex], .cursor-pointer";
const CHOSEN_VALUE_TYPES = ["range", "radio"];
/** Ids a library makes up start like this and say nothing about the control. */
const LIBRARY_ID = /^radix-/;
const WHITESPACE = /\s+/g;

const ownIdOf = ({ id }: Element) => (LIBRARY_ID.test(id) ? "" : id);

const labelOf = (control: Element) => {
  const { title = "" } = control as HTMLElement;
  const spokenName = control.getAttribute("aria-label") ?? title;
  const label = spokenName || control.textContent || ownIdOf(control) || control.tagName;
  return trim(replace(label, WHITESPACE, " "));
};

const kindOf = (control: Element) => control.getAttribute("role") ?? toLower(control.tagName);

/** The pressable thing at or around what was clicked, if there is one. */
export const pressedControlOf = (target: EventTarget | null) =>
  target instanceof Element ? target.closest(PRESSABLE) : null;

/** The heading of the part of the page a control stands in, such as the name of one simulation among several. */
const panelOf = (control: Element): EventParams => {
  const panelHeading = control.closest("section")?.querySelector("h2, h3");
  return panelHeading ? { panel: labelOf(panelHeading) } : {};
};

/** Whether the pointer is on a 3D scene: its canvas, or the frame that holds the pointer for it. */
export const isScene = (target: EventTarget | null) =>
  target instanceof Element &&
  (target instanceof HTMLCanvasElement || target.querySelector(":scope > canvas") !== null);

/** What was pressed, where on the page, and for a link where it leads. */
export const describePress = (control: Element): EventParams => {
  const description = {
    control: labelOf(control),
    control_type: kindOf(control),
    ...panelOf(control),
  };
  return control instanceof HTMLAnchorElement ? { ...description, destination: control.href } : description;
};

/** A menu's choice, a tick or a slider's position; for a text field only that it was used. */
const settingOf = (field: HTMLInputElement | HTMLSelectElement): string => {
  if (field instanceof HTMLSelectElement) return field.value;
  if (field.type === "checkbox") return String(field.checked);
  return includes(CHOSEN_VALUE_TYPES, field.type) ? field.value : "";
};

export const describeChange = (target: EventTarget | null): EventParams | null => {
  const isField = target instanceof HTMLInputElement || target instanceof HTMLSelectElement;
  if (!isField) return null;
  const [fieldLabel] = target.labels ?? [];
  const control = labelOf(target.getAttribute("aria-label") || !fieldLabel ? target : fieldLabel);
  return {
    control,
    control_type: target.type,
    setting: settingOf(target),
    ...panelOf(target),
  };
};

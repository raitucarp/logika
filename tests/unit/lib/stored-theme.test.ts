// @vitest-environment jsdom
import { StrictMode, act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { Provider, useAtom } from "jotai";
import { every, map } from "lodash-es";
import { afterEach, describe, expect, it } from "vitest";
import { useStoredTheme, useThemeOnDocument } from "@/components/runtime-hooks";
import { DEFAULT_THEME_SETTINGS, themeSettingsAtom, type ThemeSettings } from "@/store/atoms";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const THEME_STORAGE_KEY = "logika-theme-settings-v1";
const DARK_THEME: ThemeSettings = { ...DEFAULT_THEME_SETTINGS, mode: "dark" };
const { documentElement: root } = document;

function ThemeHydrator() {
  const [theme, setTheme] = useAtom(themeSettingsAtom);
  useStoredTheme(setTheme);
  useThemeOnDocument(theme);
  return null;
}

const readSavedTheme = (): ThemeSettings => JSON.parse(localStorage.getItem(THEME_STORAGE_KEY) ?? "{}");
const hasDarkClass = (classNames: string | null) => (classNames ?? "").split(" ").includes("dark");
const classBeforeChange = (record: MutationRecord) => record.oldValue;

/** Loads the page the way a returning dark reader does: the early script already put the class on the document. */
async function loadWithSavedDarkChoice() {
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(DARK_THEME));
  root.className = "dark";
  const observer = new MutationObserver(Object);
  observer.observe(root, { attributes: true, attributeFilter: ["class"], attributeOldValue: true });
  const page = createRoot(document.createElement("div"));
  const hydrator = createElement(StrictMode, null, createElement(Provider, null, createElement(ThemeHydrator)));
  const renderHydrator = () => page.render(hydrator);
  await act(renderHydrator);
  const classesOnTheWay = [...map(observer.takeRecords(), classBeforeChange), root.className];
  observer.disconnect();
  const unmountPage = () => page.unmount();
  act(unmountPage);
  return classesOnTheWay;
}

afterEach(() => localStorage.clear());

describe("the saved appearance", () => {
  it("keeps a dark choice through a reload, also when effects run twice", async () => {
    await loadWithSavedDarkChoice();
    expect(readSavedTheme().mode).toBe("dark");
    expect(hasDarkClass(root.className)).toBe(true);
  });

  it("never takes the dark class away while the page starts", async () => {
    const classesOnTheWay = await loadWithSavedDarkChoice();
    expect(every(classesOnTheWay, hasDarkClass)).toBe(true);
  });
});

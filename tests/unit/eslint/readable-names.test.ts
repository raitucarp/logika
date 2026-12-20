import { readableCode } from "../../../eslint/readable-code/index.mjs";
import { ruleTester } from "./rule-tester";

const { rules } = readableCode;
const writeInFull = [{ messageId: "writeInFull" }];
const nameType = [{ messageId: "nameType" }];
const nameFunction = [{ messageId: "nameFunction" }];

ruleTester.run("unabbreviated-names", rules["unabbreviated-names"], {
  valid: [
    "const { position: { x, y, z } } = mesh;",
    "const daftarBagian = [], jumlahBintang = 0;",
    "interface CardProps<Item> { readonly id: string; readonly svgPath: string; readonly item: Item }",
    'import fs from "node:fs"; import React from "react";',
    'import { cn } from "./class-names";',
    "const { idx: index } = entry;",
    "const { CI, E2E_BASE_URL } = process.env;",
    "const webGl = WebGL2RenderingContext.prototype;",
    { code: "export const total = 0;", filename: "src/components/Assembly3DStage.tsx" },
    { code: "export const total = 0;", filename: "src/components/topic-card.styles.ts" },
  ],
  invalid: [
    { code: "const idx = 0;", errors: [{ message: /for example "index"/ }] },
    { code: "const cardBtn = null;", errors: writeInFull },
    { code: "const jmlBintang = 0;", errors: writeInFull },
    { code: "const { idx } = entry;", errors: writeInFull },
    { code: "const [a] = entries;", errors: writeInFull },
    { code: "const { CI } = settings.env;", errors: writeInFull },
    { code: "const gl = canvas.getContext();", errors: writeInFull },
    { code: "function open(cfg) {}", errors: writeInFull },
    { code: "const open = (n = 1) => n;", errors: writeInFull },
    { code: "interface Bounds { w: number }", errors: writeInFull },
    { code: "interface Scene { mat(): void }", errors: writeInFull },
    { code: "type CardCfg = string;", errors: writeInFull },
    { code: "type Box<T> = T[];", errors: writeInFull },
    { code: "class Scene { geo = null }", errors: writeInFull },
    { code: "try { open(); } catch (err) {}", errors: writeInFull },
    { code: 'import { card as c } from "./card";', errors: writeInFull },
    { code: 'import s from "./card";', errors: writeInFull },
    { code: "export const total = 0;", filename: "src/FngBenchCard.tsx", errors: writeInFull },
  ],
});

ruleTester.run("named-parameter-types", rules["named-parameter-types"], {
  valid: [
    "function Card({ id }: CardProps) {}",
    "const open = (id: string, names: readonly string[], size?: number | null) => id;",
    "const Card: React.FC<CardProps> = ({ id }) => id;",
    "const size: { width: number } = measure();",
  ],
  invalid: [
    { code: "function Card({ id }: { id: string }) {}", errors: nameType },
    { code: "const Card = ({ id }: Readonly<{ id: string }>) => id;", errors: nameType },
    { code: "const open = (onOpen: (id: string) => void) => onOpen;", errors: nameType },
    { code: 'const open = (size: "small" | "large") => size;', errors: nameType },
    { code: "const open = ({ id }: { id: string } = card) => id;", errors: nameType },
    { code: "const Card: React.FC<{ id: string }> = ({ id }) => id;", errors: nameType },
    { code: "const Card = React.forwardRef<Element, { id: string }>(CardBody);", errors: nameType },
    { code: "interface Card { open(options: { id: string }): void }", errors: nameType },
  ],
});

ruleTester.run("named-callbacks", rules["named-callbacks"], {
  valid: [
    "const cards = map(sections, renderSection);",
    "const open = () => close;",
    "const handlers = { open: () => close };",
    "useEffect(startPulse, [startPulse]);",
    "const total = useMemo(() => sum(points), [points]);",
    'describe("cards", () => { it("opens", () => {}); });',
    'it.each(map(cards, createCase))("opens %s", (name) => {});',
    "(function start() {})();",
  ],
  invalid: [
    { code: "map(sections, (section) => section.id);", errors: nameFunction },
    { code: "sections.map(function (section) { return section.id; });", errors: nameFunction },
    { code: "match(kind).with(OPEN, () => null);", errors: nameFunction },
    { code: "useEffect(() => { start(); }, []);", errors: nameFunction },
    { code: "new Observer(() => update());", errors: nameFunction },
    { code: "connect({ onOpen: () => update() });", errors: nameFunction },
    { code: "connect([() => update()]);", errors: nameFunction },
    { code: "<Button onClick={() => update()} />", errors: nameFunction },
    { code: "useMemo(() => map(rows, (row) => row.id), [rows]);", errors: nameFunction },
  ],
});

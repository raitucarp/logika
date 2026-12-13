#!/usr/bin/env node
/**
 * Draws the world map of the Benua Nalar from src/data/catalog/world.json.
 * Writes public/images/site/benua-nalar.svg (the printed terrain), its raster twin benua-nalar.webp, and
 * src/data/catalog/world-map.json (a tiny placeholder, realm outlines and routes for the interactive layer).
 * Same seed, same world. Run `node scripts/map/build-world.mjs [--preview=<file.png>]`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { ringsToPath, traceRings } from "./contours.mjs";
import { makeWorld } from "./field.mjs";
import { planRoutes } from "./routes.mjs";
import { renderTerrain } from "./terrain.mjs";

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const spec = read("src/data/catalog/world.json");
const routes = read("src/data/catalog/map-routes.json");
const STEP = 4;

const grid = makeWorld(spec, STEP);
if (grid.strays.length) console.warn(`[world] realms sitting in the sea: ${grid.strays.join(", ")}`);

const provinces = spec.realms.map((realm) => ({
  id: realm.id,
  x: realm.x,
  y: realm.y,
  icon: realm.icon,
  d: ringsToPath(traceRings(grid, grid.provinceField(realm.id), 0), { minArea: 40, eps: 0.8 }),
}));

const elevationAt = (x, y) => grid.e[Math.round(y / STEP) * grid.nx + Math.round(x / STEP)];
const drySeas = (spec.seas ?? []).filter((sea) => elevationAt(sea.x, sea.y) > 0).map((sea) => sea.name);
if (drySeas.length) console.warn(`[world] sea names over land: ${drySeas.join(", ")}`);

const svg = renderTerrain(grid, spec.realms, provinces, spec);
writeFileSync("public/images/site/benua-nalar.svg", svg);
console.log(`[world] terrain ${(svg.length / 1024).toFixed(0)} KB, peak relief ${grid.peakHeight.toFixed(2)}`);

// A raster twin at twice the size: cheap to scale while the map moves; the SVG takes over at rest.
await sharp(Buffer.from(svg), { density: 144 }).webp({ quality: 80 }).toFile("public/images/site/benua-nalar.webp");

// A tiny copy carried inside the page's own data, shown blurred until the real terrain arrives.
const tiny = await sharp(Buffer.from(svg)).resize(120).webp({ quality: 50 }).toBuffer();
const placeholder = `data:image/webp;base64,${tiny.toString("base64")}`;

writeFileSync(
  "src/data/catalog/world-map.json",
  `${JSON.stringify({
    width: spec.width,
    height: spec.height,
    placeholder,
    provinces,
    routes: planRoutes(grid, spec.realms, routes),
  })}\n`
);
console.log(`[world] placeholder ${(placeholder.length / 1024).toFixed(1)} KB`);

const preview = process.argv.find((a) => a.startsWith("--preview="))?.slice(10);
if (preview) await sharp(Buffer.from(svg)).resize(1600).png().toFile(preview);

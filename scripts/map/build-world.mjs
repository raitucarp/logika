#!/usr/bin/env node
/**
 * Draws the world map of the Benua Nalar from src/data/catalog/world.json.
 * Writes public/images/site/benua-nalar.svg (the printed terrain), its raster twin benua-nalar.webp, and
 * src/data/catalog/world-map.json (a tiny placeholder, realm outlines and routes for the interactive layer).
 * Same seed, same world. Run `node scripts/map/build-world.mjs [--preview=<file.png>]`.
 */
import { readFileSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import { traceRings } from "./contours.mjs";
import { makeWorld } from "./field.mjs";
import { ringsToPath } from "./ring-paths.mjs";
import { planRoutes } from "./routes.mjs";
import { renderTerrain } from "./terrain.mjs";

const read = (filePath) => JSON.parse(readFileSync(filePath, "utf8"));
const specification = read("src/data/catalog/world.json");
const routes = read("src/data/catalog/map-routes.json");
const STEP = 4;

const grid = makeWorld(specification, STEP);
if (grid.strays.length) console.warn(`[world] realms sitting in the sea: ${grid.strays.join(", ")}`);

const createProvince = (realm) => ({
  id: realm.id,
  x: realm.x,
  y: realm.y,
  icon: realm.icon,
  pathData: ringsToPath(traceRings(grid, grid.provinceField(realm.id), 0), { minArea: 40, epsilon: 0.8 }),
});

const provinces = specification.realms.map(createProvince);

const elevationAt = (x, y) => grid.elevations[Math.round(y / STEP) * grid.columnCount + Math.round(x / STEP)];

const isSeaOnLand = (sea) => elevationAt(sea.x, sea.y) > 0;
const readSeaName = (sea) => sea.name;
const drySeas = (specification.seas ?? []).filter(isSeaOnLand).map(readSeaName);
if (drySeas.length) console.warn(`[world] sea names over land: ${drySeas.join(", ")}`);

const svg = renderTerrain(grid, specification.realms, provinces, specification);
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
    width: specification.width,
    height: specification.height,
    placeholder,
    provinces,
    routes: planRoutes(grid, specification.realms, routes),
  })}\n`
);
console.log(`[world] placeholder ${(placeholder.length / 1024).toFixed(1)} KB`);

const isPreviewArgument = (argument) => argument.startsWith("--preview=");

const preview = process.argv.find(isPreviewArgument)?.slice(10);
if (preview) await sharp(Buffer.from(svg)).resize(1600).png().toFile(preview);

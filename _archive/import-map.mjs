import { readFile, writeFile } from "node:fs/promises";

const input = process.argv[2];
if (!input) throw new Error("Pass the path to the OpenStreetMap Overpass JSON export.");
const data = JSON.parse(await readFile(input, "utf8"));
const precision = 100_000;
const bound = [36.25, 33.46, 36.56, 33.64];
const features = [];

for (const way of data.elements) {
  const kind = way.tags.waterway === "river" ? "river" : way.tags.highway;
  if (!["motorway", "trunk", "primary", "secondary", "river"].includes(kind)) continue;
  let part = [];
  for (const point of [...way.geometry, null]) {
    if (point) {
      part.push(Math.round(point.lon * precision), Math.round(point.lat * precision));
    } else {
      if (part.length >= 4) features.push([way.id, kind, part]);
      part = [];
    }
  }
}
if (!features.length || !data.osm3s.timestamp_osm_base) throw new Error("Map export is empty or undated.");
const map = { date: data.osm3s.timestamp_osm_base, bound, precision, features };
await writeFile(new URL("../assets/map-data.js", import.meta.url),
  `/* Derived from OpenStreetMap under ODbL 1.0. https://www.openstreetmap.org/copyright */\nwindow.doumaBasemap = ${JSON.stringify(map)};\n`,
  "utf8");

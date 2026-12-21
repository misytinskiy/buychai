// Convert Natural Earth's public-domain ne_50m_land.geojson to a 1-bit equirectangular mask.
// https://www.naturalearthdata.com/downloads/50m-physical-vectors/50m-land/
// node scripts/tea-land-mask.mjs /path/to/ne_50m_land.geojson
import { readFileSync, writeFileSync } from "node:fs";

const { features } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const width = 1440;
const height = width / 2;
const mask = new Uint8Array(width * height / 8);
for (const { geometry } of features) {
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) {
    const rows = new Map();
    for (const ring of polygon) {
      for (let i = 1; i < ring.length; i++) {
        const [x, y] = ring[i - 1];
        const [u, v] = ring[i];
        const first = Math.ceil((90 + Math.min(y,v)) * 4 - .5);
        const stop = Math.ceil((90 + Math.max(y,v)) * 4 - .5);
        for (let row = first; row < stop; row++) {
          const lon = x + (u-x) * ((row+.5)/4 - 90 - y)/(v-y);
          if (!rows.has(row)) rows.set(row, []);
          rows.get(row).push(Math.ceil((180+lon)*4 - .5));
        }
      }
    }
    for (const [row, edges] of rows) {
      edges.sort((a,b) => a-b);
      for (let j = 0; j < edges.length; j += 2) {
        for (let col = edges[j]; col < edges[j+1]; col++) {
          const bit = row * width + col;
          mask[bit >> 3] |= 1 << (bit & 7);
        }
      }
    }
  }
}
writeFileSync("public/b2b/land.bin", mask);

// MapLibre loads its web worker from a file next to its own module. Bundled by
// Turbopack, that file isn't emitted, so serve a copy from public/ and point
// setWorkerUrl() at it (see src/components/explorer/VenueMap.tsx).
import { copyFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const from = fileURLToPath(
  import.meta.resolve("maplibre-gl/dist/maplibre-gl-worker.mjs"),
);
const to = new URL("../public/vendor/maplibre-gl-worker.mjs", import.meta.url);
mkdirSync(new URL(".", to), { recursive: true });
copyFileSync(from, to);

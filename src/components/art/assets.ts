export const ART = {
  "map-texture": { width: 1920, height: 1080, fallback: "jpg" },
  "map-texture-light": { width: 1920, height: 1080, fallback: "jpg" },
  "scoutmaster-hiker": { width: 512, height: 800, fallback: "png" },
  "scoutmaster-compass": { width: 1600, height: 900, fallback: "jpg" },
  "scoutmaster-campfire": { width: 1200, height: 900, fallback: "jpg" },
  "compass-brass": { width: 652, height: 800, fallback: "png" },
  "scroll-banner": { width: 800, height: 375, fallback: "png" },
  spyglass: { width: 800, height: 700, fallback: "png" },
  "rolled-map": { width: 800, height: 616, fallback: "png" },
  lantern: { width: 389, height: 800, fallback: "png" },
} as const;

export type ArtName = keyof typeof ART;

export function artSrc(name: ArtName, ext: "webp" | "png" | "jpg" = "webp") {
  return `/art/${name}.${ext}`;
}

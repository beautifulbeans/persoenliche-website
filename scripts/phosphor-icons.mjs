import { globSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const sheet = require.resolve("@phosphor-icons/web/regular");
const { icons } = require("@phosphor-icons/web/regular/selection.json");
const paths = new Map(icons.map(({ properties, icon }) => [properties.name, icon.paths]));
const license = readFileSync(join(dirname(sheet), "../../LICENSE"), "utf8");

// The Phosphor package ships a full font, plus matching SVG path data.
// Keep the familiar class names and build the small set of masks we use.
// No font download, third-party URLs or empty icon glyphs during loading.
export function phosphorIcons() {
  return {
    name: "local-phosphor-icons",
    enforce: "pre",
    transform(_source, id) {
      if (id.split("?")[0] !== sheet) return;
      const names = new Set();
      for (const file of globSync("src/**/*.{astro,ts}")) {
        const source = readFileSync(file, "utf8");
        for (const match of source.matchAll(/\bph-([a-z0-9-]+)\b/g)) names.add(match[1]);
      }

      const css = [`/*! ${license} */
        .ph {
          display:inline-flex; flex-shrink:0; justify-content:center;
          align-items:center; font-style:normal; line-height:1;
          vertical-align:middle;
        }
        .ph::before {
          content:""; display:block; width:1em; height:1em;
          background-color:currentColor; flex-shrink:0;
          -webkit-mask:var(--ph-icon) center / contain no-repeat;
          mask:var(--ph-icon) center / contain no-repeat;
          forced-color-adjust:none;
        }`];
      for (const name of [...names].sort()) {
        const glyph = paths.get(name);
        if (!glyph) this.error(`Unbekanntes Symbol ph-${name}`);
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${glyph.map(d => `<path d="${d}"/>`).join("")}</svg>`;
        css.push(`.ph-${name} { --ph-icon:url("data:image/svg+xml,${encodeURIComponent(svg)}") }`);
      }
      return {code: css.join("\n"), map:null};
    },
  };
}

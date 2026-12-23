import { defineConfig } from "astro/config";
import { phosphorIcons } from "./scripts/phosphor-icons.mjs";

export default defineConfig({
  vite: { plugins: [phosphorIcons()] },
  site: "https://fabianderagisch.com",
  base: "/",
  output: "static",
  trailingSlash: "always",
});

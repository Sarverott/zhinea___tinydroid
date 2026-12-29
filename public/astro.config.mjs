// The website of the project. What is on it stands in setup-page.yaml. The workflow pages.yml publishes it, and says there
// at which address (SITE, BASE), so that a fork shows it at its own.
import vue from "@astrojs/vue";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [vue()],
  site: process.env.SITE || "https://zhinea.github.io",
  base: process.env.BASE || "/tinydroid",
  // Astro's own folder for files that are only copied is called public as well
  publicDir: "static",
  // pictures come from ../assets, where the README has them from, too
  vite: { server: { fs: { allow: [".."] } }, css: { preprocessorOptions: { scss: { quietDeps: true } } } },
});

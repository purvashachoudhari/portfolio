import { defineConfig } from "vite";
import { copyFileSync } from "node:fs";
import { resolve } from "node:path";

/* GitHub Pages has no SPA fallback: it serves 404.html for any unknown path. A copy of index.html there lets deep
   links like /work/meramonitor load the app, which then reads the address and shows the right page. */
const spaFallback = {
  name: "spa-404-fallback",
  apply: "build",
  closeBundle() { copyFileSync(resolve("dist/index.html"), resolve("dist/404.html")); }
};

/* served from the custom domain's root on GitHub Pages */
export default defineConfig({
  base: "/",
  plugins: [spaFallback],
  build: { chunkSizeWarningLimit: 1000 }
});

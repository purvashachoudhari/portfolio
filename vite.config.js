import { defineConfig } from "vite";

/* served from the custom domain's root on GitHub Pages */
export default defineConfig({
  base: "/",
  build: { chunkSizeWarningLimit: 1000 }
});

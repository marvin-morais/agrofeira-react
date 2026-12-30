import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  // no Pages (e no npm run preview) o site mora em /agrofeira-react/; no npm run dev, na raiz
  base: command === "build" || isPreview ? "/agrofeira-react/" : "/",
  build: { outDir: "docs" },
}));

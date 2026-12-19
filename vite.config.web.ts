import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";
import { readFileSync } from "node:fs";

const packageVersion = JSON.parse(
  readFileSync(path.resolve(__dirname, "package.json"), "utf8"),
) as { version: string };

/**
 * Build exclusivo do app web (SPA) publicado em `app.eliasnote.nattohen.dev`.
 *
 * Diferente do `vite.config.ts`, gera somente o app (`index.html`): a landing
 * (`landing.html`) e o assistente de instalação (`setup.html`) ficam de fora.
 * O site de divulgação continua usando `vite.config.site.ts`.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  clearScreen: false,
  envPrefix: ["VITE_", "TAURI_"],
  define: {
    "process.env.IS_PREACT": JSON.stringify("false"),
    __APP_VERSION__: JSON.stringify(packageVersion.version),
  },
  build: {
    target: "chrome110",
    outDir: "dist-web",
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 6000,
    rollupOptions: {
      input: { main: path.resolve(__dirname, "index.html") },
      output: {
        manualChunks(id) {
          if (id.includes("@excalidraw")) return "excalidraw";
          if (id.includes("@codemirror") || id.includes("@lezer")) return "editor";
          if (id.includes("node_modules/react") || id.includes("node_modules/scheduler")) return "react";
          if (id.includes("@radix-ui") || id.includes("cmdk") || id.includes("sonner")) return "ui-kit";
          return undefined;
        },
      },
    },
  },
});

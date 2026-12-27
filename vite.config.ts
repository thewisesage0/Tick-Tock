import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import viteTsConfigPaths from "vite-tsconfig-paths";
import tailwindcss from "@tailwindcss/vite";

// Plain Vite + TanStack Start + Nitro setup (no Lovable build wrapper).
//
// The previous config delegated to `@lovable.dev/vite-tanstack-config`, which
// builds against Nitro's `cloudflare` preset by default. That output isn't
// what Vercel expects, which is what caused every route except `/` to 404
// after deploying. Nitro's `vercel` preset below produces the Vercel Build
// Output API v3 format directly, so `vercel deploy` / a Git-connected Vercel
// project can build and route this app correctly out of the box.
export default defineConfig({
  // Keep small renders as files: inlined, they would bloat the JavaScript.
  build: { assetsInlineLimit: 0 },
  plugins: [
    viteTsConfigPaths({ projects: ["./tsconfig.json"] }),
    tailwindcss(),
    tanstackStart({
      // Route TanStack Start's SSR entry through our error-wrapping handler.
      server: { entry: "./src/server.ts" },
    }),
    // react's Vite plugin must come after tanstackStart's
    viteReact(),
    nitro({ preset: "vercel" }),
  ],
});

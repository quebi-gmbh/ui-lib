import { fileURLToPath } from "node:url"
import { reactRouter } from "@react-router/dev/vite"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [tailwindcss(), reactRouter()],
  server: {
    // Vite's default host is `localhost`, which Node 17+ resolves verbatim —
    // in a container whose /etc/hosts maps localhost to both 127.0.0.1 and ::1,
    // that binds the dev server to IPv6 loopback *only*. Anything dialling
    // 127.0.0.1:5173 (the preview proxy does) then gets ECONNREFUSED against a
    // server that is up and serving. Naming the IPv4 address removes the
    // ambiguity without exposing the port beyond loopback, which `host: true`
    // would do.
    host: "127.0.0.1",
  },
  optimizeDeps: {
    // Every module that can import a dependency, scanned when the dev server
    // starts rather than when a page first asks for it.
    //
    // The React Router plugin hands Vite no entries of its own (only behind
    // `future.unstable_optimizeDeps`), so the scan found nothing up front and
    // every dependency was discovered on the first request that reached it —
    // and the galleries reach most of them lazily, through `React.lazy` example
    // modules: recharts, motion, embla, input-otp, @tanstack/react-table,
    // react-aria/react-stately subpaths, conform. Each discovery re-optimises
    // the dependency bundle and invalidates the chunks already served, so a page
    // loaded mid-discovery held React from two different optimised bundles and
    // rendered "Application Error!" with "Invalid hook call" until reloaded
    // (task #242). With the whole source tree as entries, one scan at startup
    // finds every bare import and the bundle never changes under a page.
    //
    // Dev-only: `optimizeDeps` has no effect on `react-router build`.
    entries: [
      "src/entry.client.tsx",
      "src/root.tsx",
      "src/routes/**/*.tsx",
      "src/site/**/*.{ts,tsx}",
      "src/components/**/*.tsx",
      "src/lib/**/*.{ts,tsx}",
      "src/registry/**/*.tsx",
    ],
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
})

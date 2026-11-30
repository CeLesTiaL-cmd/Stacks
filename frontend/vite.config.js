import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Split heavy vendors into their own cached chunks, and start connecting to the API server
// while the page is still loading (a TLS handshake to a far-away server costs ~1 s).
export default defineConfig(({ mode }) => {
  const api = loadEnv(mode, process.cwd(), "").VITE_API_URL;
  let origin = "";
  try { origin = api ? new URL(api).origin : ""; } catch { /* ignore */ }
  return {
    plugins: [
      react(),
      { name: "preconnect-api", transformIndexHtml: (html) => (origin ? html.replace("</head>", `    <link rel="preconnect" href="${origin}" crossorigin />\n  </head>`) : html) },
    ],
    server: { port: 5173 },
    build: {
      target: "es2020",
      chunkSizeWarningLimit: 600,
      rollupOptions: { output: { manualChunks(id) {
        if (!id.includes("node_modules")) return;
        if (/node_modules\/(@firebase|firebase)\//.test(id)) return "vendor-firebase";
        if (/node_modules\/(motion|motion-dom|motion-utils|framer-motion)\//.test(id)) return "vendor-motion";
        if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler|@remix-run)\//.test(id)) return "vendor-react";
      } } },
    },
  };
});

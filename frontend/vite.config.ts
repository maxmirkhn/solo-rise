// Vite config: tells Vite to use React (JSX + fast refresh) and Tailwind CSS.
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173, // open http://localhost:5173 in the browser
    // Any request to /api/... is forwarded to the backend on port 4000.
    // To the browser it all looks like one site, so login cookies just work.
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
});

// Vite config: React + Tailwind + PWA (makes the website installable like an app).
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";

// mode = "app" when building the Android app (npm run build:app)
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),

    // PWA (P8): adds a web manifest + service worker so phones/desktops can "Install" Solo Rise.
    VitePWA({
      disable: mode === "app", // the Android app ships its own files — no service worker needed
      registerType: "autoUpdate", // new versions install themselves on the next visit
      includeAssets: ["favicon.ico", "apple-touch-icon-180x180.png", "icon.svg"],
      manifest: {
        name: "Solo Rise",
        short_name: "Solo Rise",
        description: "Real-life RPG habit app. Complete daily quests, earn XP, level up. Rise every day.",
        theme_color: "#05060f",
        background_color: "#05060f", // splash screen color while the app opens
        display: "standalone", // no browser bar — looks like a real app
        start_url: "/dashboard",
        icons: [
          { src: "pwa-64x64.png", sizes: "64x64", type: "image/png" },
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          { src: "maskable-icon-512x512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      workbox: {
        // Cache the app files (HTML/JS/CSS/icons) so it opens fast, even on bad connections.
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"],
        // NEVER cache API calls — quests/XP must always be fresh from the server
        navigateFallbackDenylist: [/^\/api\//],
      },
    }),
  ],
  server: {
    port: 5173, // open http://localhost:5173 in the browser
    // Any request to /api/... is forwarded to the backend on port 4000.
    // To the browser it all looks like one site, so login cookies just work.
    proxy: {
      "/api": "http://localhost:4000",
    },
  },
}));

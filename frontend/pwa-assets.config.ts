// Generates the website/PWA icons (favicon, 64/192/512 px, maskable, Apple touch icon)
// from public/icon.svg.  Run: npm run icons
import { defineConfig, minimal2023Preset } from "@vite-pwa/assets-generator/config";

export default defineConfig({
  headLinkOptions: { preset: "2023" },
  preset: {
    ...minimal2023Preset,
    // Our icon already has its own dark background, so no extra padding/colour needed
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: "#05060f" } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: "#05060f" } },
  },
  images: ["public/icon.svg"],
});

// Capacitor: wraps our website (the built `dist/` folder) into a real Android app.
// After changing this file or the web code, run: npm run android
import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.solorise.app", // unique id on the Play Store — can't be changed after publishing
  appName: "Solo Rise",
  webDir: "dist",
  plugins: {
    SystemBars: { style: "LIGHT" }, // dark clock/battery icons: the app is always light, even when the phone is in dark mode
  },
  android: {
    backgroundColor: "#f6f3ea", // shown while the app loads (no white flash)
  },
};

export default config;

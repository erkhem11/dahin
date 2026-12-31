import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  base: "/dahin/", // the folder on GitHub Pages
  plugins: [react()],
  test: {
    // A fixed zone that is not UTC, so mixing up local and UTC dates fails a test.
    env: { TZ: "America/New_York" },
  },
});

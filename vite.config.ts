import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  base: process.env["BASE_PATH"] ?? "/",
  build: {
    chunkSizeWarningLimit: 4000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          minSize: 20000,
          groups: [
            {
              name: "vendor",
              test: /node_modules/,
            },
          ],
        },
      },
    },
  },
});

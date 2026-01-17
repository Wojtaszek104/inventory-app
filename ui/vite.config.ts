import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import { nodePolyfills } from "vite-plugin-node-polyfills";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), nodePolyfills()],
  // define: {
  //   "process.env": loadEnv("", process.cwd()),
  // },
  server: {
    host: true,
    port: 5173,
    // Alternative: NGINX reverse proxy
    watch: {
      usePolling: true,
    },
    proxy: {
      "/api": {
        // TODO: Don't hardcode this. Should read from env.
        target: "http://localhost:3000/",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  optimizeDeps: {
    exclude: ["js-big-decimal"],
  },
});

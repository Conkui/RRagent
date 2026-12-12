import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig(({ mode }) => {
  const { RAGENT_BACKEND_URL } = loadEnv(mode, __dirname, "RAGENT_");

  return {
    plugins: [react()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src")
      }
    },
    server: {
      host: "127.0.0.1",
      port: 5174,
      proxy: {
        "/api": {
          target: RAGENT_BACKEND_URL || "http://localhost:9090",
          changeOrigin: true,
          secure: false
        }
      }
    }
  };
});

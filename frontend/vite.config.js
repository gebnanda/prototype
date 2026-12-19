import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const LOCAL_SERVER = process.env.API_SERVER ?? "http://localhost";
const LOCAL_FOLDER = "/otw";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      "/api": {
        target: LOCAL_SERVER,
        rewrite: (path) => LOCAL_FOLDER + path
      },
      "/uploads": {
        target: LOCAL_SERVER,
        rewrite: (path) => LOCAL_FOLDER + path
      }
    }
  }
});

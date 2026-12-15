import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import market from "./api/market.js";
import coach from "./api/coach.js";

// Runs the same /api handlers Vercel runs, so `npm run dev` works with the keys in .env.
function localApi() {
  const routes = { "/api/market": market, "/api/coach": coach };
  return {
    name: "local-api",
    configureServer(server) {
      Object.assign(process.env, loadEnv("development", process.cwd(), ""));
      server.middlewares.use((req, res, next) => {
        const handler = routes[req.url.split("?")[0]];
        handler ? handler(req, res) : next();
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), localApi()],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
  },
});

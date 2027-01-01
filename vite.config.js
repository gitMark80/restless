import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { renderSite } from "./scripts/site-pages.mjs";

// Emits the static, crawlable pages (/, /books, /books/*, /questions/*,
// /privacy, 404, sitemap.xml) on every build. See scripts/site-pages.mjs.
// The Ask a Question app is the one page Vite builds itself: ask.html, served
// at /ask (vercel.json has cleanUrls on).
function staticPages() {
  return {
    name: "restless-static-pages",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, "http://localhost");
        const pathname = url.pathname.replace(/\/$/, "");
        if (pathname === "/ask") {
          req.url = `/ask.html${url.search}`;
          return next();
        }
        const file = pathname === "" ? "index.html" : pathname.slice(1) + (/\.(xml|html|js|csv)$/.test(pathname) ? "" : ".html");
        const html = renderSite()[file];
        if (!html) return next();
        res.setHeader("Content-Type", file.endsWith(".xml") ? "application/xml" : file.endsWith(".html") ? "text/html; charset=utf-8" : "text/plain; charset=utf-8");
        res.end(html);
      });
    },
    generateBundle() {
      for (const [fileName, source] of Object.entries(renderSite())) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}

export default defineConfig({
  server: { allowedHosts: ["terminal.local"] },
  build: { rollupOptions: { input: "ask.html" } },
  plugins: [react(), staticPages()],
});

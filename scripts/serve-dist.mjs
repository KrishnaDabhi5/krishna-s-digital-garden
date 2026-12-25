// Serves dist/ the way Vercel does with vercel.json: redirects, the /posts/* fallback and real 404s.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const port = Number(process.env.PORT) || 4173;
const REDIRECTS = { "/projects": "/work", "/posts": "/writing" };
const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".avif": "image/avif", ".webp": "image/webp",
  ".ico": "image/x-icon", ".woff": "font/woff", ".woff2": "font/woff2", ".ttf": "font/ttf",
  ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8",
};

const isFile = (file) => file.startsWith(dist) && fs.existsSync(file) && fs.statSync(file).isFile();
const send = (res, status, file) => {
  res.writeHead(status, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
};

http
  .createServer((req, res) => {
    let pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname);
    if (pathname.length > 1 && pathname.endsWith("/")) pathname = pathname.slice(0, -1);
    if (REDIRECTS[pathname]) {
      res.writeHead(301, { Location: REDIRECTS[pathname] });
      return res.end();
    }
    if (pathname.startsWith("/posts/")) return send(res, 200, path.join(dist, "spa.html"));
    const direct = path.join(dist, pathname);
    if (isFile(direct)) return send(res, 200, direct);
    const index = path.join(dist, pathname, "index.html");
    if (isFile(index)) return send(res, 200, index);
    send(res, 404, path.join(dist, "404.html"));
  })
  .listen(port, () => console.log(`Serving dist/ at http://localhost:${port}`));

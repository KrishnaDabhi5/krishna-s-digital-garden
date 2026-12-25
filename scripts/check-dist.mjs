// Fails the build when a prerendered page lacks what crawlers need.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const server = await import(pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href);

const fail = (file, why) => {
  console.error(`FAIL ${file}: ${why}`);
  process.exit(1);
};
const read = (relative) => {
  const file = path.join(dist, relative);
  if (!fs.existsSync(file)) fail(relative, "missing");
  return fs.readFileSync(file, "utf8");
};

const pages = [...server.getPrerenderRoutes().map((r) => (r === "/" ? "index.html" : `${r.slice(1)}/index.html`)), "404.html"];
for (const page of pages) {
  const html = read(page);
  const titles = html.match(/<title[\s>]/g) ?? [];
  if (titles.length !== 1) fail(page, `expected one <title>, found ${titles.length}`);
  if (!/<meta[^>]+name="description"[^>]+content="[^"]+"/.test(html)) fail(page, "no meta description");
  if (!/<link[^>]+rel="canonical"[^>]+href="https:\/\/krishnadabhi\.vercel\.app[^"]*"/.test(html)) fail(page, "no canonical URL");
  if (!/<h1[\s>]/.test(html)) fail(page, "no <h1>");
  if (!/<div id="root">\s*<[a-z]/.test(html)) fail(page, "empty #root");
  console.log("ok", page);
}

if (!/<div id="root"><\/div>/.test(read("spa.html"))) fail("spa.html", "#root should be empty");
console.log("ok spa.html");

const routes = server.getPrerenderRoutes();
const sitemap = read("sitemap.xml");
if ((sitemap.match(/<loc>/g) ?? []).length !== routes.length) fail("sitemap.xml", `expected ${routes.length} URLs`);
console.log("ok sitemap.xml");
if (!/^Sitemap: https:\/\/krishnadabhi\.vercel\.app\/sitemap\.xml$/m.test(read("robots.txt"))) fail("robots.txt", "no Sitemap line");
console.log("ok robots.txt");
if (!read("llms.txt").startsWith("# ")) fail("llms.txt", "no title line");
console.log("ok llms.txt");
if (!/<rss version="2.0"[\s\S]*<item>/.test(read("rss.xml"))) fail("rss.xml", "no items");
console.log("ok rss.xml");

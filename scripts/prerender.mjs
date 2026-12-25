// Writes one HTML file per route into dist/, from the SSR bundle in dist-ssr/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
if (!template.includes("<!--app-head-->") || !template.includes("<!--app-html-->")) {
  throw new Error("dist/index.html is missing the <!--app-head--> or <!--app-html--> marker");
}
const server = await import(pathToFileURL(path.join(root, "dist-ssr", "entry-server.js")).href);

// Replacer functions, so "$" in page text is never read as a replacement pattern.
const fill = (head, html) => template.replace("<!--app-head-->", () => head).replace("<!--app-html-->", () => html);
const fileFor = (route) => (route === "/" ? "index.html" : path.join(route.slice(1), "index.html"));
const write = (relative, content) => {
  const file = path.join(dist, relative);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  console.log("wrote", relative.replaceAll("\\", "/"));
};

for (const route of server.getPrerenderRoutes()) {
  const { html, head } = server.render(route);
  write(fileFor(route), fill(head, html));
}

const missing = server.render("/__missing__");
write("404.html", fill(missing.head, missing.html));

// Legacy /posts/:id links land here; the browser renders the redirect.
const home = server.render("/");
write("spa.html", fill(`${home.head}<meta name="robots" content="noindex">`, ""));

// Crawler files. lastmod is the build date.
const today = new Date().toISOString().slice(0, 10);
write("sitemap.xml", server.buildSitemap(server.getPrerenderRoutes(), today));
write("robots.txt", server.buildRobots());
write("llms.txt", server.buildLlmsTxt());
write("rss.xml", server.buildRss());

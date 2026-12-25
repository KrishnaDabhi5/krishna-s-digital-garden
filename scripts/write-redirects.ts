// Rewrites the redirects in vercel.json from the post list. Run: npm run redirects
import fs from "node:fs";
import path from "node:path";
import { legacyRedirects, STATIC_REDIRECTS } from "../src/prerender/redirects";

const file = path.resolve("vercel.json");
const config = JSON.parse(fs.readFileSync(file, "utf8"));
config.redirects = [...STATIC_REDIRECTS, ...legacyRedirects()];
fs.writeFileSync(file, JSON.stringify(config, null, 2) + "\n");
console.log(`vercel.json: ${config.redirects.length} redirects`);
